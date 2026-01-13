/**
 * AudioWorklet Processor for recording audio
 * Runs in separate audio processing thread
 */
class AudioRecorderProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.bufferSize = 4096;
    this.buffer = new Float32Array(this.bufferSize);
    this.bufferIndex = 0;
  }

  process(inputs, outputs, parameters) {
    const input = inputs[0];
    
    if (input && input.length > 0) {
      const inputChannel = input[0]; // Mono recording

      for (let i = 0; i < inputChannel.length; i++) {
        this.buffer[this.bufferIndex++] = inputChannel[i];

        // When buffer is full, send to main thread
        if (this.bufferIndex >= this.bufferSize) {
          // Copy buffer to avoid mutation
          const bufferCopy = new Float32Array(this.buffer);
          
          this.port.postMessage({
            type: 'audio-data',
            buffer: bufferCopy.buffer
          }, [bufferCopy.buffer]); // Transfer ownership for performance

          // Reset buffer
          this.buffer = new Float32Array(this.bufferSize);
          this.bufferIndex = 0;
        }
      }
    }

    // Keep processor alive
    return true;
  }
}

registerProcessor('audio-recorder-processor', AudioRecorderProcessor);
