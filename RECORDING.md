# Audio Recording Feature

## Architecture

This project implements a sophisticated audio recording system using:

- **Page UI (Next.js + React)**: User interface and state management
- **AudioContext + AudioWorklet**: Real-time audio recording in dedicated audio thread
- **Shared Worker**: Cross-tab/window state and buffer management
- **Service Worker**: Background sync, upload retry with exponential backoff

## Features

✅ **Continuous Recording**: Recording continues across page navigation
✅ **Auto-Stop**: Automatically stops after 10 minutes
✅ **Manual Control**: Start/stop recording via sidebar
✅ **Background Upload**: Automatic upload via Service Worker
✅ **Retry Mechanism**: Exponential backoff retry for failed uploads
✅ **Offline Support**: Queue uploads when offline, sync when online
✅ **Cross-Tab Sync**: Recording state shared across multiple tabs

## File Structure

```
/public
  ├── audio-processor.worklet.js  # AudioWorklet processor
  ├── recording.worker.js          # Shared Worker for state management
  └── sw.js                        # Service Worker for upload/retry

/src
  ├── app
  │   ├── api/upload-recording     # Upload API endpoint
  │   ├── page.tsx                 # Main demo page
  │   ├── page-1/page.tsx          # Test page 1
  │   └── page-2/page.tsx          # Test page 2
  ├── components
  │   └── recording-sidebar.tsx    # Recording UI sidebar
  └── hooks
      └── use-audio-recorder.ts    # Recording logic hook

/uploads
  └── recordings                   # Uploaded audio files
```

## How It Works

### 1. Recording Flow

```
User clicks Record
    ↓
AudioContext initialized
    ↓
AudioWorklet starts processing
    ↓
Audio buffers sent to Shared Worker
    ↓
Shared Worker accumulates buffers
    ↓
On stop: Buffers sent to Service Worker
    ↓
Service Worker converts to WAV
    ↓
Upload to server with retry
```

### 2. Cross-Tab Communication

- **Shared Worker** maintains recording state
- All tabs connect to the same Shared Worker instance
- State updates broadcast to all connected tabs
- Recording continues even if original tab is closed

### 3. Upload Reliability

- Primary upload attempt on recording stop
- Failed uploads saved to IndexedDB
- Service Worker retries with exponential backoff
- Background Sync triggers retry when online

## Usage

### Starting the Development Server

```bash
npm run dev
```

### Testing the Feature

1. Open http://localhost:3000
2. Click the Record button in sidebar
3. Navigate between pages (/, /page-1, /page-2)
4. Observe recording continues across navigation
5. Recording auto-stops after 10 minutes or manual stop

### Browser Requirements

- Modern browser with:
  - AudioContext/AudioWorklet support
  - SharedWorker support
  - ServiceWorker support
  - MediaDevices API

## Technical Details

### AudioWorklet

- Runs in separate audio thread
- Processes 4096-sample buffers
- Uses transferable arrays for performance
- Zero main thread blocking

### Shared Worker

- Single instance shared across tabs
- Manages recording state and buffers
- 10-minute timeout enforcement
- Broadcasts state updates to all tabs

### Service Worker

- WAV file conversion
- Exponential backoff retry (2s, 4s, 8s)
- IndexedDB for failed upload persistence
- Background Sync API integration

## API Endpoint

### POST `/api/upload-recording`

Upload recorded audio file.

**Request:**
- `audio`: File (WAV format)
- `metadata`: JSON string with:
  - `duration`: Recording duration in ms
  - `startTime`: Recording start timestamp
  - `endTime`: Recording end timestamp
  - `totalBuffers`: Number of audio buffers

**Response:**
```json
{
  "success": true,
  "filename": "recording-2026-01-12T16-55-01-000Z.wav",
  "metadata": {
    "duration": 120000,
    "size": 11520000,
    "timestamp": 1736688901000
  }
}
```

## Customization

### Change Max Duration

In `public/recording.worker.js`:
```javascript
let maxDuration = 10 * 60 * 1000; // Change from 10 minutes
```

### Change Sample Rate

In `src/hooks/use-audio-recorder.ts`:
```javascript
const audioContext = new AudioContextClass({ sampleRate: 48000 }); // Change from 48kHz
```

### Change Upload Endpoint

In `public/sw.js`:
```javascript
const API_ENDPOINT = '/api/upload-recording'; // Change endpoint
```

## Troubleshooting

### Recording doesn't start
- Check browser console for errors
- Ensure microphone permissions granted
- Verify browser supports required APIs

### Upload fails
- Check network connection
- Verify API endpoint is running
- Check browser console for Service Worker errors

### State not syncing across tabs
- Ensure Shared Worker is supported
- Check browser console in all tabs
- Verify `/recording.worker.js` loads correctly

## Production Considerations

- Add authentication to upload endpoint
- Implement file size limits
- Add audio compression
- Configure CORS if needed
- Monitor IndexedDB storage usage
- Add upload progress feedback
- Implement audio quality settings
