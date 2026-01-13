'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { createWAVBlob, downloadBlob, generateRecordingFilename } from '@/lib/audio-utils';
import { getMaxDurationMs, RECORDING_CONFIG } from '@/lib/recording-config';
import { toast } from 'sonner';

export interface LastRecording {
  filename: string;
  duration: number;
  timestamp: number;
  url?: string;
}

export interface RecordingState {
  isRecording: boolean;
  duration: number;
  bufferCount: number;
  error: string | null;
  lastRecording: LastRecording | null;
}

export interface UseAudioRecorderReturn {
  state: RecordingState;
  startRecording: () => Promise<void>;
  stopRecording: () => void;
  downloadRecording: () => void;
  isSupported: boolean;
}

export function useAudioRecorder(): UseAudioRecorderReturn {
  const [state, setState] = useState<RecordingState>({
    isRecording: false,
    duration: 0,
    bufferCount: 0,
    error: null,
    lastRecording: null
  });

  const [isSupported, setIsSupported] = useState(false);

  const audioContextRef = useRef<AudioContext | null>(null);
  const workletNodeRef = useRef<AudioWorkletNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const sharedWorkerRef = useRef<SharedWorker | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const sampleRateRef = useRef<number>(48000); // Store sample rate for WAV conversion
  const isRecordingRef = useRef<boolean>(false); // Track recording state for beforeunload

  // Check browser support
  useEffect(() => {
    const checkSupport = () => {
      const hasAudioContext = !!(window.AudioContext || (window as any).webkitAudioContext);
      const hasMediaDevices = !!navigator.mediaDevices?.getUserMedia;
      const hasSharedWorker = !!window.SharedWorker;
      
      setIsSupported(hasAudioContext && hasMediaDevices && hasSharedWorker);
    };

    checkSupport();
  }, []);

  // Register Service Worker
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker
        .register('/sw.js')
        .then((registration) => {
          console.log('Service Worker registered:', registration);
        })
        .catch((error) => {
          console.error('Service Worker registration failed:', error);
        });

      // Listen for messages from Service Worker
      navigator.serviceWorker.addEventListener('message', (event) => {
        const { type, message } = event.data;
        
        switch (type) {
          case 'upload-success':
            console.log('Upload successful');
            break;
          case 'upload-failed':
            console.error('Upload failed:', message);
            setState(prev => ({ ...prev, error: `Upload failed: ${message}` }));
            break;
          case 'upload-queued':
            console.log('Upload queued for retry');
            break;
        }
      });
    }
  }, []);

  // Initialize Shared Worker
  useEffect(() => {
    if (isSupported && typeof window !== 'undefined' && window.SharedWorker) {
      const worker = new SharedWorker('/recording.worker.js');
      sharedWorkerRef.current = worker;

      worker.port.onmessage = (event) => {
        const { type, ...data } = event.data;

        switch (type) {
          case 'recording-started':
            isRecordingRef.current = true; // Update ref for beforeunload
            setState(prev => ({ 
              ...prev, 
              isRecording: true, 
              duration: 0,
              error: null 
            }));
            startTimer();
            
            // Show toast notification
            toast.info('🎙️ Recording started', {
              description: 'Recording will auto-save when you close all tabs',
              duration: 3000
            });
            break;

          case 'recording-stopped':
            isRecordingRef.current = false; // Update ref for beforeunload
            // Update state with exact duration from worker before stopping timer
            setState(prev => ({ 
              ...prev, 
              isRecording: false,
              duration: data.duration || prev.duration // Use exact duration from worker
            }));
            stopTimer();
            
            // Show success toast
            const durationMs = data.duration || 0;
            const minutes = Math.floor(durationMs / 60000);
            const seconds = Math.floor((durationMs % 60000) / 1000);
            toast.success('✅ Recording stopped', {
              description: `Duration: ${minutes}:${seconds.toString().padStart(2, '0')} - Uploading to server...`,
              duration: 4000
            });
            break;

          case 'recording-data':
            // Upload recording to server
            handleRecordingUpload(data.data);
            break;

          case 'recording-progress':
            setState(prev => ({ 
              ...prev, 
              bufferCount: data.bufferCount,
              duration: data.duration 
            }));
            break;

          case 'status':
            setState(prev => ({
              ...prev,
              isRecording: data.isRecording,
              duration: data.duration,
              bufferCount: data.bufferCount
            }));
            break;

          case 'error':
            setState(prev => ({ 
              ...prev, 
              error: data.message,
              isRecording: false 
            }));
            stopTimer();
            break;
        }
      };

      worker.port.start();

      // Get initial status
      worker.port.postMessage({ type: 'get-status' });

      // Notify worker when this tab becomes active/focused
      const handleFocus = () => {
        if (sharedWorkerRef.current) {
          sharedWorkerRef.current.port.postMessage({ type: 'set-active' });
        }
      };

      // Listen for window focus
      window.addEventListener('focus', handleFocus);
      
      // Also notify immediately if window is already focused
      if (document.hasFocus()) {
        handleFocus();
      }

      // Notify worker when tab is about to close
      const handleBeforeUnload = (e: BeforeUnloadEvent) => {
        // Use ref to get current recording state (avoids closure issue)
        if (isRecordingRef.current) {
          e.preventDefault();
          // Modern browsers require returnValue to be set
          e.returnValue = 'Recording in progress! Closing will auto-save the recording.';
          
          // Send disconnect message
          if (sharedWorkerRef.current) {
            sharedWorkerRef.current.port.postMessage({ type: 'disconnect' });
          }
          
          return 'Recording in progress! Closing will auto-save the recording.';
        }
        
        // Not recording, just send disconnect
        if (sharedWorkerRef.current) {
          sharedWorkerRef.current.port.postMessage({ type: 'disconnect' });
        }
      };

      window.addEventListener('beforeunload', handleBeforeUnload);

      return () => {
        window.removeEventListener('focus', handleFocus);
        window.removeEventListener('beforeunload', handleBeforeUnload);
        
        // Also send disconnect when component unmounts
        if (sharedWorkerRef.current) {
          sharedWorkerRef.current.port.postMessage({ type: 'disconnect' });
        }
        
        worker.port.close();
      };
    }
  }, [isSupported]);

  // Handle recording upload to server
  const handleRecordingUpload = useCallback(async (recordingData: any) => {
    try {
      console.log('Uploading recording:', recordingData);
      
      // Create WAV blob from buffers
      const wavBlob = createWAVBlob({
        buffers: recordingData.buffers,
        sampleRate: sampleRateRef.current,
        numChannels: RECORDING_CONFIG.NUM_CHANNELS,
        bitDepth: RECORDING_CONFIG.BIT_DEPTH
      });

      // Generate filename
      const filename = generateRecordingFilename(recordingData.startTime);

      // Upload to server
      const formData = new FormData();
      formData.append('audio', wavBlob, filename);
      formData.append('metadata', JSON.stringify({
        duration: recordingData.duration,
        startTime: recordingData.startTime,
        endTime: recordingData.endTime,
        totalBuffers: recordingData.totalBuffers
      }));

      const response = await fetch('/api/upload-recording', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        throw new Error(`Upload failed: ${response.status}`);
      }

      const result = await response.json();
      console.log('Recording uploaded successfully:', result);

      // Show success toast
      toast.success('📁 Upload complete!', {
        description: `File saved: ${result.filename}`,
        duration: 3000
      });

      // Save recording info to state for download button
      setState(prev => ({
        ...prev,
        lastRecording: {
          filename: result.filename,
          duration: recordingData.duration,
          timestamp: recordingData.startTime,
          url: `/api/download-recording/${result.filename}`
        }
      }));

    } catch (error) {
      console.error('Failed to upload recording:', error);
      
      toast.error('❌ Upload failed', {
        description: 'Recording will be retried in background',
        duration: 4000
      });
      
      setState(prev => ({ 
        ...prev, 
        error: 'Failed to upload recording' 
      }));
    }
  }, []);

  // Timer for UI updates
  // Note: Duration is updated from Shared Worker progress events, not from this timer
  // This timer just ensures UI stays responsive
  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    // We don't increment duration here anymore - worker does that
    // This just triggers re-render for any other UI updates
    timerRef.current = setInterval(() => {
      // Force update to keep UI responsive
      // Duration comes from worker via 'recording-progress' events
    }, 1000);
  }, []);

  const stopTimer = useCallback(() => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  // Start recording
  const startRecording = useCallback(async () => {
    if (!isSupported) {
      setState(prev => ({ 
        ...prev, 
        error: 'Recording is not supported in this browser' 
      }));
      return;
    }

    try {
      // Get microphone access
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        } 
      });
      streamRef.current = stream;

      // Create AudioContext
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      const audioContext = new AudioContextClass({ sampleRate: 48000 });
      audioContextRef.current = audioContext;
      
      // Store sample rate for WAV conversion
      sampleRateRef.current = audioContext.sampleRate;

      // Load AudioWorklet
      await audioContext.audioWorklet.addModule('/audio-processor.worklet.js');

      // Create AudioWorkletNode
      const workletNode = new AudioWorkletNode(audioContext, 'audio-recorder-processor');
      workletNodeRef.current = workletNode;

      // Connect audio stream
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(workletNode);
      workletNode.connect(audioContext.destination);

      // Handle audio data from worklet
      workletNode.port.onmessage = (event) => {
        if (event.data.type === 'audio-data') {
          // Send to Shared Worker
          if (sharedWorkerRef.current) {
            sharedWorkerRef.current.port.postMessage({
              type: 'audio-buffer',
              data: event.data.buffer
            });
          }
        }
      };

      // Notify Shared Worker to start recording
      if (sharedWorkerRef.current) {
        sharedWorkerRef.current.port.postMessage({
          type: 'start-recording',
          data: {
            sampleRate: audioContext.sampleRate,
            maxDurationMs: getMaxDurationMs()
          }
        });
      }

    } catch (error) {
      console.error('Failed to start recording:', error);
      setState(prev => ({ 
        ...prev, 
        error: error instanceof Error ? error.message : 'Failed to start recording' 
      }));
      cleanup();
    }
  }, [isSupported]);

  // Stop recording
  const stopRecording = useCallback(() => {
    // Notify Shared Worker
    if (sharedWorkerRef.current) {
      sharedWorkerRef.current.port.postMessage({ type: 'stop-recording' });
    }

    cleanup();
  }, []);

  // Cleanup audio resources
  const cleanup = useCallback(() => {
    if (workletNodeRef.current) {
      workletNodeRef.current.disconnect();
      workletNodeRef.current = null;
    }

    if (audioContextRef.current) {
      audioContextRef.current.close();
      audioContextRef.current = null;
    }

    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      cleanup();
      stopTimer();
    };
  }, [cleanup, stopTimer]);

  // Download recording from server
  const downloadRecording = useCallback(() => {
    if (!state.lastRecording) {
      console.warn('No recording available to download');
      return;
    }

    // Trigger download from server
    const a = document.createElement('a');
    a.href = state.lastRecording.url || `/api/download-recording/${state.lastRecording.filename}`;
    a.download = state.lastRecording.filename;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    
    setTimeout(() => {
      document.body.removeChild(a);
    }, 100);
  }, [state.lastRecording]);

  return {
    state,
    startRecording,
    stopRecording,
    downloadRecording,
    isSupported
  };
}
