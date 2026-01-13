'use client';

import { useState } from 'react';
import { Mic, MicOff, ChevronLeft, ChevronRight, Download } from 'lucide-react';
import { useAudioRecorder } from '@/hooks/use-audio-recorder';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { RECORDING_CONFIG, getMaxDurationMs } from '@/lib/recording-config';

export function RecordingSidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);
  const { state, startRecording, stopRecording, downloadRecording, isSupported } = useAudioRecorder();

  const formatDuration = (ms: number): string => {
    const totalSeconds = Math.floor(ms / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const milliseconds = Math.floor((ms % 1000) / 10); // Show 2 digits (centiseconds)
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}.${milliseconds.toString().padStart(2, '0')}`;
  };

  const maxDuration = getMaxDurationMs();
  const progress = (state.duration / maxDuration) * 100;

  return (
    <div
      className={cn(
        'fixed left-0 top-0 h-screen bg-gradient-to-b from-slate-900 to-slate-800 border-r border-slate-700 shadow-2xl transition-all duration-300 ease-in-out z-50',
        isCollapsed ? 'w-16' : 'w-80'
      )}
    >
      {/* Collapse Button */}
      <button
        onClick={() => setIsCollapsed(!isCollapsed)}
        className="absolute -right-3 top-8 w-6 h-6 bg-slate-700 hover:bg-slate-600 rounded-full flex items-center justify-center shadow-lg transition-colors"
        aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {isCollapsed ? (
          <ChevronRight className="w-4 h-4 text-white" />
        ) : (
          <ChevronLeft className="w-4 h-4 text-white" />
        )}
      </button>

      <div className="flex flex-col h-full p-6">
        {/* Header */}
        {!isCollapsed && (
          <div className="mb-8">
            <h2 className="text-xl font-bold text-white mb-2">Recording</h2>
            <p className="text-sm text-slate-400">
              Record audio up to 10 minutes
            </p>
          </div>
        )}

        {/* Record Button */}
        <div className={cn('flex justify-center', isCollapsed ? 'mt-6' : 'mb-8')}>
          <button
            onClick={state.isRecording ? stopRecording : startRecording}
            disabled={!isSupported}
            className={cn(
              'w-16 h-16 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg relative',
              state.isRecording
                ? `bg-red-500 hover:bg-red-600 ${!isCollapsed ? 'animate-pulse' : ''}`
                : 'bg-blue-500 hover:bg-blue-600',
              !isSupported && 'opacity-50 cursor-not-allowed'
            )}
            aria-label={state.isRecording ? 'Stop recording' : 'Start recording'}
          >
            {state.isRecording ? (
              <MicOff className="w-8 h-8 text-white" />
            ) : (
              <Mic className="w-8 h-8 text-white" />
            )}

            {/* Ripple effect when recording - only when NOT collapsed */}
            {state.isRecording && !isCollapsed && (
              <>
                <span className="absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75 animate-ping"></span>
                <span className="absolute inline-flex h-20 w-20 rounded-full bg-red-400 opacity-50 animate-ping animation-delay-150"></span>
              </>
            )}
          </button>
        </div>

        {!isCollapsed && (
          <>
            {/* Duration Display */}
            <div className="mb-6">
              <div className="bg-slate-800/50 rounded-lg p-4 border border-slate-700">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm text-slate-400">Duration</span>
                  <span className="text-sm text-slate-400">
                    {formatDuration(state.duration)} / {formatDuration(maxDuration)}
                  </span>
                </div>
                
                {/* Progress Bar */}
                <div className="w-full bg-slate-700 rounded-full h-2 overflow-hidden">
                  <div
                    className={cn(
                      'h-full transition-all duration-300 rounded-full',
                      state.isRecording
                        ? 'bg-gradient-to-r from-blue-500 to-purple-500'
                        : 'bg-slate-600'
                    )}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                {/* Time Display */}
                <div className="mt-4 text-center">
                  <div className="text-4xl font-bold font-mono text-white tabular-nums">
                    {formatDuration(state.duration)}
                  </div>
                  {state.isRecording && (
                    <div className="text-xs text-red-400 mt-1 flex items-center justify-center gap-1">
                      <span className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                      Recording...
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Status Information */}
            <div className="space-y-3 mb-6">
              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400">Status</span>
                <span className={cn(
                  'px-2 py-1 rounded text-xs font-medium',
                  state.isRecording
                    ? 'bg-red-500/20 text-red-400'
                    : 'bg-slate-700 text-slate-300'
                )}>
                  {state.isRecording ? 'Recording' : 'Idle'}
                </span>
              </div>

              <div className="flex justify-between items-center text-sm">
                <span className="text-slate-400">Buffers</span>
                <span className="text-white font-mono">{state.bufferCount}</span>
              </div>

              {!isSupported && (
                <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-lg p-3">
                  <p className="text-xs text-yellow-400">
                    Recording is not supported in this browser
                  </p>
                </div>
              )}

              {state.error && (
                <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3">
                  <p className="text-xs text-red-400">{state.error}</p>
                </div>
              )}
            </div>

            {/* Download Button */}
            {state.lastRecording && !state.isRecording && (
              <div className="mb-6">
                <button
                  onClick={downloadRecording}
                  className="w-full bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white px-6 py-3 rounded-xl font-semibold transition-all shadow-lg hover:shadow-green-500/50 flex items-center justify-center gap-2"
                >
                  <Download className="w-5 h-5" />
                  Download Recording
                </button>
                <p className="text-xs text-slate-400 mt-2 text-center">
                  {state.lastRecording.filename}
                </p>
              </div>
            )}

            {/* Info Box */}
            <div className="mt-auto bg-blue-500/10 border border-blue-500/20 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-blue-400 mb-2">
                💡 How it works
              </h3>
              <ul className="text-xs text-slate-400 space-y-1">
                <li>• Recording continues across pages</li>
                <li>• Auto-stops after {RECORDING_CONFIG.MAX_DURATION_SECONDS / 60} minutes</li>
                <li>• Saves to server when stopped</li>
                <li>• Download button appears after save</li>
                <li>• Retries if connection fails</li>
              </ul>
            </div>
          </>
        )}
      </div>

      {/* Collapsed State Indicator */}
      {isCollapsed && state.isRecording && (
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2">
          <div className="w-12 h-12 rounded-full bg-red-500/20 border-2 border-red-500 flex items-center justify-center">
            <span className="text-xs text-red-400 font-bold">
              {formatDuration(state.duration).split(':')[0]}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
