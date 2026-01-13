/**
 * Audio utility functions for WAV conversion and download
 */

export interface AudioBufferData {
  buffers: ArrayBuffer[];
  sampleRate: number;
  numChannels?: number;
  bitDepth?: 16 | 24 | 32;
}

/**
 * Convert Float32 audio buffers to WAV file blob
 */
export function createWAVBlob(data: AudioBufferData): Blob {
  const { buffers, sampleRate, numChannels = 1, bitDepth = 16 } = data;

  // Calculate total length
  let totalLength = 0;
  buffers.forEach(buffer => {
    totalLength += buffer.byteLength / 4; // Float32Array = 4 bytes per sample
  });

  // Merge all buffers
  const mergedBuffer = new Float32Array(totalLength);
  let offset = 0;
  buffers.forEach(buffer => {
    const float32 = new Float32Array(buffer);
    mergedBuffer.set(float32, offset);
    offset += float32.length;
  });

  // Convert based on bit depth
  let samples: Int16Array | Int32Array | Float32Array;
  let bytesPerSample: number;

  if (bitDepth === 16) {
    // 16-bit PCM
    samples = new Int16Array(mergedBuffer.length);
    for (let i = 0; i < mergedBuffer.length; i++) {
      const s = Math.max(-1, Math.min(1, mergedBuffer[i]));
      samples[i] = s < 0 ? s * 0x8000 : s * 0x7FFF;
    }
    bytesPerSample = 2;
  } else if (bitDepth === 24) {
    // 24-bit PCM (stored as Int32)
    samples = new Int32Array(mergedBuffer.length);
    for (let i = 0; i < mergedBuffer.length; i++) {
      const s = Math.max(-1, Math.min(1, mergedBuffer[i]));
      samples[i] = Math.floor(s < 0 ? s * 0x800000 : s * 0x7FFFFF);
    }
    bytesPerSample = 3;
  } else {
    // 32-bit float
    samples = mergedBuffer;
    bytesPerSample = 4;
  }

  // Create WAV file
  const wavBuffer = createWAVBuffer(samples, sampleRate, numChannels, bitDepth);
  return new Blob([wavBuffer], { type: 'audio/wav' });
}


/**
 * Create WAV buffer with header
 */
function createWAVBuffer(
  samples: Int16Array | Int32Array | Float32Array, 
  sampleRate: number, 
  numChannels: number,
  bitDepth: 16 | 24 | 32
): ArrayBuffer {
  const bytesPerSample = bitDepth === 24 ? 3 : bitDepth / 8;
  const dataSize = samples.length * bytesPerSample;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  // WAV header RIFF chunk
  writeString(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeString(view, 8, 'WAVE');
  
  // fmt sub-chunk
  writeString(view, 12, 'fmt ');
  view.setUint32(16, 16, true); // fmt chunk size
  
  // Audio format: 1 = PCM (for 16/24-bit), 3 = IEEE float (for 32-bit)
  const audioFormat = bitDepth === 32 ? 3 : 1;
  view.setUint16(20, audioFormat, true);
  
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * bytesPerSample, true); // byte rate
  view.setUint16(32, numChannels * bytesPerSample, true); // block align
  view.setUint16(34, bitDepth, true); // bits per sample
  
  // data sub-chunk
  writeString(view, 36, 'data');
  view.setUint32(40, dataSize, true);

  // Write sample data
  if (bitDepth === 16) {
    const dataView = new Int16Array(buffer, 44);
    dataView.set(samples as Int16Array);
  } else if (bitDepth === 24) {
    // 24-bit requires special handling (no native 24-bit type)
    let offset = 44;
    const int32Samples = samples as Int32Array;
    for (let i = 0; i < int32Samples.length; i++) {
      const value = int32Samples[i];
      view.setUint8(offset++, value & 0xFF);
      view.setUint8(offset++, (value >> 8) & 0xFF);
      view.setUint8(offset++, (value >> 16) & 0xFF);
    }
  } else {
    // 32-bit float
    const dataView = new Float32Array(buffer, 44);
    dataView.set(samples as Float32Array);
  }

  return buffer;
}

function writeString(view: DataView, offset: number, string: string): void {
  for (let i = 0; i < string.length; i++) {
    view.setUint8(offset + i, string.charCodeAt(i));
  }
}

/**
 * Download blob as file
 */
export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  
  // Cleanup
  setTimeout(() => {
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, 100);
}

/**
 * Format timestamp for filename
 */
export function formatTimestamp(timestamp: number): string {
  const date = new Date(timestamp);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  
  return `${year}${month}${day}_${hours}${minutes}${seconds}`;
}

/**
 * Generate recording filename
 */
export function generateRecordingFilename(startTime: number): string {
  const timestamp = formatTimestamp(startTime);
  return `recording_${timestamp}.wav`;
}
