# Quick Start Guide - Audio Recording Feature

## 🚀 Chạy Project

```bash
# Install dependencies (nếu chưa install)
npm install

# Chạy development server
npm run dev
```

Server sẽ chạy ở: http://localhost:3000

## 📝 Các File Đã Tạo

### 1. Core Recording Logic

- **`public/audio-processor.worklet.js`** - AudioWorklet processor xử lý audio realtime
- **`public/recording.worker.js`** - Shared Worker quản lý state giữa các tabs
- **`public/sw.js`** - Service Worker xử lý upload và retry

### 2. React Components & Hooks

- **`src/hooks/use-audio-recorder.ts`** - Custom hook quản lý recording
- **`src/components/recording-sidebar.tsx`** - Sidebar UI component

### 3. Pages

- **`src/app/page.tsx`** - Trang chủ với demo và hướng dẫn
- **`src/app/page-1/page.tsx`** - Test page 1
- **`src/app/page-2/page.tsx`** - Test page 2
- **`src/app/layout.tsx`** - Root layout với RecordingSidebar

### 4. API

- **`src/app/api/upload-recording/route.ts`** - API endpoint nhận file upload

### 5. Storage

- **`uploads/recordings/`** - Thư mục lưu recordings

## ✨ Tính Năng

### ✅ Recording Liên Tục
- Recording không bị dừng khi chuyển trang
- Shared Worker duy trì state giữa các tabs
- AudioWorklet tiếp tục ghi âm trong background

### ✅ Auto-Stop sau 10 phút
- Tự động dừng và upload sau 10 phút
- Có thể dừng thủ công bất cứ lúc nào

### ✅ Download Local
- Tự động download file WAV khi dừng recording
- File format: `recording_YYYYMMDD_HHMMSS.wav`
- Không cần server để lưu file

### ✅ Sidebar Collapse
- Sidebar có thể thu gọn/mở rộng
- Vẫn hiển thị status khi collapsed
- Smooth animations

### ✅ Upload & Retry Mechanism
- Tự động upload qua Service Worker (song song với download local)
- Retry với exponential backoff (2s, 4s, 8s)
- Lưu failed uploads vào IndexedDB
- Background Sync khi online lại

## 🧪 Test Flow

1. **Mở http://localhost:3000**
   - Xem trang demo với hướng dẫn
   - Click nút Record ở sidebar

2. **Bắt đầu recording**
   - Allow microphone permission
   - Timer bắt đầu đếm
   - Indicator hiển thị trạng thái recording

3. **Navigate giữa các pages**
   - Click "Go to Page 1" hoặc "Go to Page 2"
   - Recording vẫn tiếp tục
   - Timer vẫn đếm chính xác

4. **Kiểm tra buffer accumulation**
   - Xem "Buffers" count tăng dần
   - Progress bar hiển thị tiến độ

5. **Stop recording**
   - Click nút Stop
   - File tự động download vào máy (browser Downloads folder)
   - File cũng được upload lên server
   - Check folder `uploads/recordings/` trên server

## 🏗️ Kiến Trúc

```
┌─────────────────────────────────────────────┐
│         Page UI (Next.js + React)           │
│  - RecordingSidebar                         │
│  - useAudioRecorder Hook                    │
└────────────┬────────────────────────────────┘
             │
             ↓
┌─────────────────────────────────────────────┐
│    AudioContext + AudioWorklet              │
│  - Real-time audio processing               │
│  - 48kHz sample rate                        │
│  - 4096 sample buffers                      │
└────────────┬────────────────────────────────┘
             │
             ↓
┌─────────────────────────────────────────────┐
│         Shared Worker                       │
│  - State management across tabs             │
│  - Buffer accumulation                      │
│  - 10-minute timeout                        │
└────────────┬────────────────────────────────┘
             │
             ↓
┌─────────────────────────────────────────────┐
│       Service Worker                        │
│  - WAV conversion                           │
│  - Upload với retry                         │
│  - Background Sync                          │
│  - IndexedDB persistence                    │
└─────────────────────────────────────────────┘
```

## 🎨 UI Features

### Sidebar States
- **Expanded**: Hiển thị đầy đủ thông tin
  - Timer với format MM:SS
  - Progress bar
  - Buffer count
  - Status indicators
  - Instructions

- **Collapsed**: Chỉ hiển thị nút record
  - Compact view
  - Recording indicator nếu đang record

### Animations
- Pulse effect khi recording
- Ripple animation xung quanh nút record
- Smooth transitions khi collapse/expand
- Progress bar gradient animation

### Color Scheme
- Dark theme với gradient backgrounds
- Blue/Purple accents
- Status colors (red = recording, blue = idle)
- Glassmorphism effects

## 🔧 Customization

### Thay đổi thời gian max recording
```javascript
// File: public/recording.worker.js
let maxDuration = 15 * 60 * 1000; // 15 phút
```

### Thay đổi sample rate
```javascript
// File: src/hooks/use-audio-recorder.ts
const audioContext = new AudioContextClass({ 
  sampleRate: 44100 // 44.1kHz
});
```

### Thay đổi vị trí sidebar
```javascript
// File: src/components/recording-sidebar.tsx
// Đổi từ left sang right:
className="fixed right-0 top-0..." // thay vì left-0
```

## 📱 Browser Support

### Required APIs:
- ✅ AudioContext / AudioWorklet
- ✅ MediaDevices (getUserMedia)
- ✅ SharedWorker
- ✅ ServiceWorker
- ✅ IndexedDB

### Tested on:
- Chrome/Edge 90+
- Firefox 90+
- Safari 15+ (limited SharedWorker support)

## 🐛 Troubleshooting

### Microphone không hoạt động
- Check quyền microphone trong browser
- Đảm bảo HTTPS hoặc localhost
- Kiểm tra Device Settings

### Recording không sync giữa tabs
- Check console có error từ Shared Worker
- Verify file `recording.worker.js` load được
- Kiểm tra browser support SharedWorker

### Upload thất bại
- Check API endpoint đang chạy
- Verify folder `uploads/recordings` tồn tại
- Check browser console Service Worker logs

### Build errors
- Xóa folder `.next` và rebuild
- Clear node_modules và reinstall
- Check TypeScript errors

## 📚 Documentation

Xem `RECORDING.md` để biết thêm chi tiết về:
- Kiến trúc kỹ thuật
- API documentation
- Advanced customization
- Production deployment

## 🎯 Next Steps

Sau khi test thành công, có thể:
1. Thêm authentication cho upload endpoint
2. Implement file compression
3. Add upload progress indicator
4. Implement audio visualization
5. Add playback feature
6. Export multiple formats (MP3, etc.)
7. Add cloud storage integration
