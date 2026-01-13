/**
 * Recording Configuration
 * Có thể override bằng environment variables
 */

// Quality profiles
export type QualityProfile = 'standard' | 'high' | 'studio';

interface QualitySettings {
  sampleRate: number;
  bitDepth: 16 | 24 | 32;
  numChannels: 1 | 2;
  description: string;
}

export const QUALITY_PROFILES: Record<QualityProfile, QualitySettings> = {
  standard: {
    sampleRate: 48000,   // 48 kHz
    bitDepth: 16,        // 16-bit
    numChannels: 1,      // Mono
    description: 'Standard quality - good for most use cases (smallest file size)'
  },
  high: {
    sampleRate: 96000,   // 96 kHz
    bitDepth: 24,        // 24-bit
    numChannels: 1,      // Stereo
    description: 'High quality - professional recordings'
  },
  studio: {
    sampleRate: 192000,  // 192 kHz
    bitDepth: 32,        // 32-bit float
    numChannels: 1,      // Stereo
    description: 'Studio quality - maximum fidelity (largest file size)'
  }
};

// Get quality from env or default to 'standard'
const getQualityProfile = (): QualityProfile => {
  const envQuality = process.env.NEXT_PUBLIC_RECORDING_QUALITY as QualityProfile;
  if (envQuality && QUALITY_PROFILES[envQuality]) {
    return envQuality;
  }
  return 'standard';
};

const currentQuality = getQualityProfile();
const qualitySettings = QUALITY_PROFILES[currentQuality];

export const RECORDING_CONFIG = {
  /**
   * Maximum recording duration in seconds
   * Default: 60 seconds
   * Override with: NEXT_PUBLIC_MAX_RECORDING_DURATION
   */
  MAX_DURATION_SECONDS: 
    process.env.NEXT_PUBLIC_MAX_RECORDING_DURATION
      ? parseInt(process.env.NEXT_PUBLIC_MAX_RECORDING_DURATION)
      : 60,

  /**
   * Current quality profile
   * Override with: NEXT_PUBLIC_RECORDING_QUALITY (standard|high|studio)
   */
  QUALITY_PROFILE: currentQuality,

  /**
   * Sample rate for audio recording
   * Determined by quality profile
   */
  SAMPLE_RATE: qualitySettings.sampleRate,

  /**
   * Bit depth for WAV encoding
   * Determined by quality profile
   */
  BIT_DEPTH: qualitySettings.bitDepth,

  /**
   * Number of channels
   * 1 = Mono, 2 = Stereo
   * Determined by quality profile
   */
  NUM_CHANNELS: qualitySettings.numChannels,

  /**
   * Buffer size for audio worklet
   * Default: 4096 samples
   */
  BUFFER_SIZE: 4096,

  /**
   * Retry configuration for uploads
   */
  UPLOAD_RETRY: {
    MAX_ATTEMPTS: 3,
    INITIAL_DELAY_MS: 2000, // 2 seconds
    BACKOFF_MULTIPLIER: 2, // Exponential: 2s, 4s, 8s
  },
} as const;

// Helper to get max duration in milliseconds
export const getMaxDurationMs = () => {
  return RECORDING_CONFIG.MAX_DURATION_SECONDS * 1000;
};

// Helper to get quality description
export const getQualityDescription = () => {
  return qualitySettings.description;
};
