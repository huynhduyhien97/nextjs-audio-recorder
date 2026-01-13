# 🎙️ Next.js Audio Recorder

> Advanced audio recording application with multi-tab support, background sync, and professional quality profiles

A production-ready web audio recorder built with Next.js 15, featuring cross-tab persistence, automatic cloud upload, retry mechanisms, and configurable quality profiles. Perfect for podcasts, interviews, meetings, and professional audio recording.

[![Next.js](https://img.shields.io/badge/Next.js-15-black)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org/)
[![License](https://img.shields.io/badge/license-MIT-green)](LICENSE)

---

## ✨ Features

### 🎯 Core Recording
- **Cross-Tab Persistence** - Recording continues even when navigating between pages
- **Multi-Tab Sync** - State synchronized across all browser tabs in real-time
- **Background Recording** - Uses Shared Worker for persistent recording
- **Auto-Stop** - Configurable maximum duration with automatic stop
- **Auto-Save** - Automatically saves recording when all tabs are closed

### 💎 Quality & Performance
- **3 Quality Profiles** - Standard (48kHz), High (96kHz), Studio (192kHz)
- **Configurable Bit Depth** - 16-bit, 24-bit, or 32-bit float
- **Real-time Processing** - AudioWorklet for zero-latency capture
- **Efficient Transfers** - Transferable buffers for minimal memory usage
- **Progress Tracking** - Real-time duration display with millisecond precision

### 📁 Smart Upload System
- **Server Upload** - Automatic upload to server when recording stops
- **Background Sync** - Service Worker handles uploads even when tabs close
- **Retry Mechanism** - Exponential backoff retry on network failures
- **Manual Download** - Download button appears after successful upload
- **Deduplication** - Only active tab uploads (prevents duplicate uploads)

### 🎨 Beautiful UI
- **Collapsible Sidebar** - Elegant sidebar with smooth animations
- **Toast Notifications** - Real-time feedback with Sonner
- **Progress Bar** - Visual progress with gradient effects
- **Responsive Design** - Works on desktop and mobile
- **Dark Theme** - Modern glassmorphism design

### 🔒 Safety & Reliability
- **Browser Warning** - Warns user before closing tab during recording
- **IndexedDB Persistence** - Failed uploads stored and retried
- **Error Handling** - Comprehensive error handling throughout
- **Fallback Mechanisms** - Graceful degradation when features unavailable

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn or pnpm or bun

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/your-username/nextjs-audio-recorder.git
cd nextjs-audio-recorder
```

2. **Install dependencies**
```bash
npm install
# or
yarn install
# or
pnpm install
# or
bun install
```

3. **Create environment file (optional)**
```bash
cp .env.example .env.local
```

Edit `.env.local` to configure:
```env
# Recording quality: standard | high | studio
NEXT_PUBLIC_RECORDING_QUALITY=standard

# Max recording duration in seconds (default: 600 = 10 minutes)
NEXT_PUBLIC_MAX_RECORDING_DURATION=600
```

4. **Run development server**
```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

5. **Open in browser**
```
http://localhost:3000
```

---

## 📖 Usage

### Basic Recording

1. **Start Recording**
   - Click the blue microphone button
   - Grant microphone permissions when prompted
   - Recording starts immediately

2. **Navigate Pages**
   - Recording continues across page navigation
   - Duration and state sync across all tabs

3. **Stop Recording**
   - Click the red stop button
   - Recording automatically uploads to server
   - Download button appears when upload completes

4. **Download Recording**
   - Click "Download Recording" button
   - File downloads from server

### Advanced Features

#### Quality Profiles

Configure recording quality in `.env.local`:

**Standard Quality (Default)**
```env
NEXT_PUBLIC_RECORDING_QUALITY=standard
```
- 48 kHz, 16-bit, Mono
- ~5.8 MB per minute
- Best for: Voice, meetings, podcasts

**High Quality**
```env
NEXT_PUBLIC_RECORDING_QUALITY=high
```
- 96 kHz, 24-bit, Mono
- ~17.3 MB per minute
- Best for: Professional interviews, music

**Studio Quality**
```env
NEXT_PUBLIC_RECORDING_QUALITY=studio
```
- 192 kHz, 32-bit float, Mono
- ~46 MB per minute
- Best for: Studio recording, mastering

#### Max Duration

Set maximum recording duration (in seconds):
```env
NEXT_PUBLIC_MAX_RECORDING_DURATION=3600  # 1 hour
```

#### Multi-Tab Recording

1. Open multiple tabs of the app
2. Start recording in any tab
3. All tabs show synchronized state
4. Only the active tab handles upload (prevents duplicates)
5. Closing non-active tabs doesn't affect recording

---

## 🏗️ Architecture

### Technology Stack

- **Framework:** Next.js 15 (App Router)
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **UI Components:** Radix UI, Lucide Icons
- **Notifications:** Sonner
- **Audio:** Web Audio API, AudioWorklet
- **Workers:** Shared Worker, Service Worker

### Architecture Layers

```
┌─────────────────────────────────────────┐
│           UI Layer (React)              │
│  ┌────────────────────────────────┐     │
│  │   RecordingSidebar Component   │     │
│  └────────────────────────────────┘     │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│      Hook Layer (useAudioRecorder)      │
│  - State Management                     │
│  - Event Handling                       │
│  - Toast Notifications                  │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│    Shared Worker (recording.worker.js)  │
│  - Cross-tab state synchronization      │
│  - Buffer management                    │
│  - Auto-stop logic                      │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│  AudioWorklet (audio-processor.worklet) │
│  - Real-time audio capture              │
│  - Efficient buffer transfers           │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│      Service Worker (sw.js)             │
│  - Background upload                    │
│  - Retry mechanism                      │
│  - IndexedDB persistence                │
└──────────────┬──────────────────────────┘
               │
┌──────────────▼──────────────────────────┐
│         API Routes (Next.js)            │
│  - /api/upload-recording                │
│  - /api/download-recording/[filename]   │
└─────────────────────────────────────────┘
```

### Key Features Implementation

**Cross-Tab Sync**
- Shared Worker maintains single source of truth
- All tabs connect to same worker instance
- State broadcasted to all connected ports

**Auto-Save on Tab Close**
- `beforeunload` event sends disconnect message
- Worker detects when all ports disconnected
- Automatically stops recording and uploads via Service Worker

**Upload Deduplication**
- Tracks "active" port (currently focused tab)
- Fallback to "master" port (first connected)
- Only one tab handles upload

**Quality Profiles**
- Configurable sample rate, bit depth, channels
- WAV encoding supports 16/24/32-bit
- Environment variable override

---

## 📂 Project Structure

```
nextjs-audio-recorder/
├── public/
│   ├── audio-processor.worklet.js  # AudioWorklet processor
│   ├── recording.worker.js         # Shared Worker
│   └── sw.js                        # Service Worker
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── upload-recording/route.ts
│   │   │   └── download-recording/[filename]/route.ts
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   └── globals.css
│   ├── components/
│   │   └── recording-sidebar.tsx   # Main UI component
│   ├── hooks/
│   │   └── use-audio-recorder.ts   # Recording logic hook
│   └── lib/
│       ├── audio-utils.ts          # WAV conversion utilities
│       └── recording-config.ts     # Configuration
├── uploads/
│   └── recordings/                 # Uploaded recordings
├── .env.local                      # Environment variables
├── .env.example                    # Example environment
└── README.md
```

---

## ⚙️ Configuration

### Environment Variables

Create `.env.local` file:

```env
# Recording Quality
# Options: standard | high | studio
NEXT_PUBLIC_RECORDING_QUALITY=standard

# Max Recording Duration (seconds)
NEXT_PUBLIC_MAX_RECORDING_DURATION=600

# Add more as needed...
```

### Quality Settings

Edit `src/lib/recording-config.ts` to customize quality profiles:

```typescript
export const QUALITY_PROFILES = {
  standard: {
    sampleRate: 48000,
    bitDepth: 16,
    numChannels: 1,
    description: 'Standard quality'
  },
  // Add custom profiles...
}
```

---

## 🧪 Testing

### Manual Testing

1. **Start dev server**
```bash
npm run dev
```

2. **Test single tab recording**
   - Open http://localhost:3000
   - Click Record → Wait → Stop
   - Verify upload and download

3. **Test multi-tab sync**
   - Open 3 tabs
   - Start recording in tab 1
   - Verify all tabs show recording state
   - Navigate in tab 2, close tab 3
   - Stop in tab 1
   - Verify only 1 upload

4. **Test auto-save**
   - Start recording
   - Close all tabs
   - Reopen app
   - Verify file in `uploads/recordings/`

5. **Test beforeunload warning**
   - Start recording
   - Try to close tab
   - Verify browser warning appears

### Automated Testing

```bash
# Run test script
./test-recording.sh
```

---

## 🐛 Troubleshooting

### Recording doesn't start
- **Check microphone permissions** - Ensure browser has mic access
- **Check browser support** - Requires AudioWorklet support (Chrome 64+, Firefox 76+)
- **Check console** - Look for error messages

### Upload fails
- **Check network** - Ensure network connection available
- **Check uploads folder** - Ensure `uploads/recordings/` exists and writable
- **Check Service Worker** - Open DevTools → Application → Service Workers

### Cross-tab sync not working
- **Check Shared Worker** - Open DevTools → Application → Shared Workers
- **Try hard refresh** - Cmd+Shift+R (Mac) or Ctrl+Shift+R (Windows)
- **Clear cache** - Clear browser cache and reload

### beforeunload warning not showing
- **Must be recording** - Warning only shows when actively recording
- **Browser differences** - Some browsers may show generic warning
- **Check console** - Look for `isRecordingRef.current` value

---

## 📚 Documentation

Additional documentation:
- [Architecture Deep Dive](./ARCHITECTURE_EXPLAINED_VI.md) (Vietnamese)
- [Quality Profiles Guide](./QUALITY_PROFILES.md)
- [Environment Setup](./ENV_SETUP.md)
- [Quick Start Guide](./QUICKSTART.md)
- [Complete Feature Summary](./COMPLETE_SUMMARY.md)

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React framework
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API) - Audio processing
- [Sonner](https://sonner.emilkowal.ski/) - Toast notifications
- [Tailwind CSS](https://tailwindcss.com/) - Styling
- [Lucide Icons](https://lucide.dev/) - Icons

---

## 📧 Contact

For questions or support, please open an issue on GitHub.

---

**Built with ❤️ using Next.js and Web Audio API**
