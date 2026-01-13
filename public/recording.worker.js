/**
 * Shared Worker for handling audio buffer across multiple tabs/windows
 */

// Store active recording sessions
const sessions = new Map();
let sessionIdCounter = 0;

// Store audio buffers
let audioBuffers = [];
let isRecording = false;
let recordingStartTime = null;
let maxDuration = 600000; // Default: 10 minutes in milliseconds (will be updated from client)

// Connected ports (tabs/windows)
const ports = new Set();
let masterPort = null; // First connected port - fallback
let activePort = null; // Currently focused/active tab - preferred for uploads

self.onconnect = (e) => {
  const port = e.ports[0];
  ports.add(port);
  
  // Set master port if not set (first tab)
  if (!masterPort) {
    masterPort = port;
    console.log('[Shared Worker] Master port set');
  }

  console.log('[Shared Worker] New connection established');

  port.onmessage = (event) => {
    const { type, data } = event.data;

    switch (type) {
      case 'start-recording':
        startRecording(port, data);
        break;

      case 'stop-recording':
        stopRecording(port);
        break;

      case 'audio-buffer':
        handleAudioBuffer(data);
        break;

      case 'get-status':
        sendStatus(port);
        break;

      case 'set-active':
        // Tab notifies it's now active/focused
        activePort = port;
        console.log('[Shared Worker] Active port updated');
        break;

      case 'disconnect':
        // Tab is about to close - explicit notification
        console.log('[Shared Worker] Tab disconnecting explicitly');
        handlePortDisconnect(port);
        break;

      case 'ping':
        port.postMessage({ type: 'pong' });
        break;

      default:
        console.warn('[Shared Worker] Unknown message type:', type);
    }
  };

  port.start();

  // Send current status to newly connected port
  sendStatus(port);
};

// Handle port disconnect
function handlePortDisconnect(port) {
  ports.delete(port);
  
  // Clean up references
  if (port === activePort) {
    activePort = null;
  }
  if (port === masterPort) {
    masterPort = null;
    // Set new master from remaining ports
    for (const p of ports) {
      masterPort = p;
      break;
    }
  }
  
  console.log(`[Shared Worker] Port disconnected. Remaining ports: ${ports.size}`);
  
  // If all tabs are closed and recording is active, stop and save
  if (ports.size === 0 && isRecording) {
    console.log('[Shared Worker] All tabs closed while recording. Auto-stopping and saving...');
    stopRecording(null, 'all-tabs-closed');
  }
}

function startRecording(port, data) {
  if (isRecording) {
    port.postMessage({
      type: 'error',
      message: 'Recording already in progress'
    });
    return;
  }

  isRecording = true;
  recordingStartTime = Date.now();
  audioBuffers = [];

  // Update maxDuration if provided
  if (data && data.maxDurationMs) {
    maxDuration = data.maxDurationMs;
  }

  console.log('[Shared Worker] Recording started, max duration:', maxDuration, 'ms');

  // Broadcast to all connected ports
  broadcastToAll({
    type: 'recording-started',
    startTime: recordingStartTime
  });

  // Set up auto-stop timer for max duration
  setTimeout(() => {
    if (isRecording) {
      console.log('[Shared Worker] Max duration reached, stopping recording');
      stopRecording(port, 'max-duration');
    }
  }, maxDuration);
}

function stopRecording(port, reason = 'manual') {
  if (!isRecording) {
    return;
  }

  isRecording = false;
  const duration = Date.now() - recordingStartTime;
  const totalBuffers = audioBuffers.length;

  console.log(`[Shared Worker] Recording stopped. Reason: ${reason}, Duration: ${duration}ms, Buffers: ${totalBuffers}`);

  // Prepare audio data
  const recordingData = {
    buffers: audioBuffers.slice(), // Clone array
    duration,
    startTime: recordingStartTime,
    endTime: Date.now(),
    totalBuffers,
    reason
  };

  // Send to active/focused tab first (preferred), fallback to master port
  // This prevents duplicate uploads from multiple tabs
  let targetPort = null;
  
  // Priority: active tab > master tab > any available tab
  if (activePort && ports.has(activePort)) {
    targetPort = activePort;
    console.log('[Shared Worker] Using active port for upload');
  } else if (masterPort && ports.has(masterPort)) {
    targetPort = masterPort;
    console.log('[Shared Worker] Using master port for upload (no active tab)');
  } else {
    // Fallback to first available port
    for (const port of ports) {
      targetPort = port;
      masterPort = port; // Update master
      break;
    }
    console.log('[Shared Worker] Using fallback port for upload');
  }
  
  if (targetPort) {
    try {
      targetPort.postMessage({
        type: 'recording-data',
        data: recordingData
      });
    } catch (error) {
      console.error('[Shared Worker] Failed to send recording-data:', error);
      // Clean up if failed
      if (targetPort === activePort) activePort = null;
      if (targetPort === masterPort) masterPort = null;
      ports.delete(targetPort);
    }
  } else {
    console.log('[Shared Worker] No active ports - will rely on Service Worker for upload');
  }

  // Send to service worker for upload (CRITICAL: this runs even if no tabs)
  if (navigator.serviceWorker && navigator.serviceWorker.controller) {
    navigator.serviceWorker.controller.postMessage({
      type: 'upload-recording',
      data: recordingData
    });
    console.log('[Shared Worker] Sent to Service Worker for background upload');
  } else {
    console.error('[Shared Worker] No Service Worker available - recording may be lost!');
  }

  // Send final progress update to ensure all tabs show exact duration
  broadcastToAll({
    type: 'recording-progress',
    bufferCount: totalBuffers,
    duration: duration
  });

  // Broadcast stop event to all connected ports
  broadcastToAll({
    type: 'recording-stopped',
    duration,
    totalBuffers,
    reason
  });

  // Clear buffers after processing
  audioBuffers = [];
  recordingStartTime = null;
}

function handleAudioBuffer(buffer) {
  if (!isRecording) {
    return;
  }

  // Store buffer
  audioBuffers.push(buffer);

  // Check if max duration exceeded
  const currentDuration = Date.now() - recordingStartTime;
  if (currentDuration >= maxDuration) {
    stopRecording(null, 'max-duration');
  }

  // Broadcast progress to all ports
  broadcastToAll({
    type: 'recording-progress',
    bufferCount: audioBuffers.length,
    duration: currentDuration
  });
}

function sendStatus(port) {
  port.postMessage({
    type: 'status',
    isRecording,
    recordingStartTime,
    bufferCount: audioBuffers.length,
    duration: isRecording ? Date.now() - recordingStartTime : 0
  });
}

function broadcastToAll(message) {
  ports.forEach(port => {
    try {
      port.postMessage(message);
    } catch (error) {
      console.error('[Shared Worker] Error broadcasting message:', error);
      ports.delete(port);
      
      // If deleted port was master, reset master
      if (port === masterPort) {
        masterPort = null;
        // Set new master from remaining ports
        for (const p of ports) {
          masterPort = p;
          console.log('[Shared Worker] New master port set after cleanup');
          break;
        }
      }
    }
  });
}

console.log('[Shared Worker] Initialized');
