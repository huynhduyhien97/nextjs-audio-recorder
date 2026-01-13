/**
 * Service Worker for background sync and retry upload
 */

const CACHE_NAME = 'recording-cache-v1';
const API_ENDPOINT = '/api/upload-recording'; // Adjust based on your API

// Install event
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installing...');
  self.skipWaiting();
});

// Activate event
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activating...');
  event.waitUntil(self.clients.claim());
});

// Listen for messages from the page
self.addEventListener('message', (event) => {
  const { type, data } = event.data;

  switch (type) {
    case 'upload-recording':
      handleRecordingUpload(data);
      break;

    default:
      console.log('[Service Worker] Unknown message type:', type);
  }
});

// Background sync event
self.addEventListener('sync', (event) => {
  console.log('[Service Worker] Background sync triggered:', event.tag);
  
  if (event.tag === 'upload-recordings') {
    event.waitUntil(retryFailedUploads());
  }
});

// Handle recording upload
async function handleRecordingUpload(recordingData) {
  console.log('[Service Worker] Handling recording upload');

  try {
    // Convert buffers to WAV format
    const audioBlob = await createWAVBlob(recordingData.buffers);

    // Attempt upload
    const success = await uploadRecording(audioBlob, {
      duration: recordingData.duration,
      startTime: recordingData.startTime,
      endTime: recordingData.endTime,
      totalBuffers: recordingData.totalBuffers
    });

    if (success) {
      console.log('[Service Worker] Upload successful');
      notifyClients('upload-success');
    } else {
      // Save to IndexedDB for retry
      await saveFailedUpload(audioBlob, recordingData);
      
      // Register background sync
      if ('sync' in self.registration) {
        await self.registration.sync.register('upload-recordings');
      }
      
      notifyClients('upload-queued');
    }
  } catch (error) {
    console.error('[Service Worker] Error handling upload:', error);
    
    // Save to IndexedDB for retry
    try {
      const audioBlob = await createWAVBlob(recordingData.buffers);
      await saveFailedUpload(audioBlob, recordingData);
      
      if ('sync' in self.registration) {
        await self.registration.sync.register('upload-recordings');
      }
      
      notifyClients('upload-failed', error.message);
    } catch (saveError) {
      console.error('[Service Worker] Failed to save for retry:', saveError);
      notifyClients('upload-error', saveError.message);
    }
  }
}

// Upload recording to server
async function uploadRecording(audioBlob, metadata, retryCount = 0) {
  const maxRetries = 3;
  const retryDelay = 2000 * Math.pow(2, retryCount); // Exponential backoff

  try {
    const formData = new FormData();
    formData.append('audio', audioBlob, `recording-${metadata.startTime}.wav`);
    formData.append('metadata', JSON.stringify(metadata));

    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      body: formData,
      headers: {
        // Add authentication headers if needed
      }
    });

    if (!response.ok) {
      throw new Error(`Upload failed with status: ${response.status}`);
    }

    return true;
  } catch (error) {
    console.error(`[Service Worker] Upload attempt ${retryCount + 1} failed:`, error);

    if (retryCount < maxRetries) {
      // Wait and retry
      await new Promise(resolve => setTimeout(resolve, retryDelay));
      return uploadRecording(audioBlob, metadata, retryCount + 1);
    }

    return false;
  }
}

// Create WAV blob from audio buffers
async function createWAVBlob(buffers) {
  const sampleRate = 48000; // Adjust based on your AudioContext
  const numChannels = 1; // Mono

  // Calculate total length
  let totalLength = 0;
  buffers.forEach(buffer => {
    totalLength += buffer.length;
  });

  // Merge all buffers
  const mergedBuffer = new Float32Array(totalLength);
  let offset = 0;
  buffers.forEach(buffer => {
    mergedBuffer.set(new Float32Array(buffer), offset);
    offset += buffer.length;
  });

  // Convert Float32 to Int16
  const int16Buffer = new Int16Array(mergedBuffer.length);
  for (let i = 0; i < mergedBuffer.length; i++) {
    const s = Math.max(-1, Math.min(1, mergedBuffer[i]));
    int16Buffer[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
  }

  // Create WAV file
  const wavBuffer = createWAVBuffer(int16Buffer, sampleRate, numChannels);
  return new Blob([wavBuffer], { type: 'audio/wav' });
}

// Create WAV buffer with header
function createWAVBuffer(samples, sampleRate, numChannels) {
  const buffer = new ArrayBuffer(44 + samples.length * 2);
  const view = new DataView(buffer);

  // WAV header
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + samples.length * 2, true);
  writeString(view, 8, 'WAVE');
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // fmt chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true); // byte rate
  view.setUint16(32, numChannels * 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeString(view, 36, 'data');
  view.setUint32(40, samples.length * 2, true);

  // Write samples
  const dataView = new Int16Array(buffer, 44);
  dataView.set(samples);

  return buffer;
}

function writeString(view, offset, string) {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

// Save failed upload to IndexedDB
async function saveFailedUpload(audioBlob, metadata) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('RecordingUploads', 1);

    request.onerror = () => reject(request.error);

    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('failed_uploads')) {
        db.createObjectStore('failed_uploads', { keyPath: 'id', autoIncrement: true });
      }
    };

    request.onsuccess = (event) => {
      const db = event.target.result;
      const transaction = db.transaction(['failed_uploads'], 'readwrite');
      const store = transaction.objectStore('failed_uploads');

      store.add({
        audioBlob,
        metadata,
        timestamp: Date.now()
      });

      transaction.oncomplete = () => resolve();
      transaction.onerror = () => reject(transaction.error);
    };
  });
}

// Retry failed uploads
async function retryFailedUploads() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('RecordingUploads', 1);

    request.onsuccess = async (event) => {
      const db = event.target.result;
      const transaction = db.transaction(['failed_uploads'], 'readwrite');
      const store = transaction.objectStore('failed_uploads');
      const getAllRequest = store.getAll();

      getAllRequest.onsuccess = async () => {
        const failedUploads = getAllRequest.result;

        for (const upload of failedUploads) {
          const success = await uploadRecording(upload.audioBlob, upload.metadata);

          if (success) {
            // Remove from IndexedDB
            store.delete(upload.id);
          }
        }

        resolve();
      };

      getAllRequest.onerror = () => reject(getAllRequest.error);
    };

    request.onerror = () => reject(request.error);
  });
}

// Notify all clients
function notifyClients(type, message = null) {
  self.clients.matchAll().then(clients => {
    clients.forEach(client => {
      client.postMessage({
        type,
        message
      });
    });
  });
}

console.log('[Service Worker] Loaded');
