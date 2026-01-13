# 🔄 Cập Nhật Recording Flow - Summary

## ✨ Những Thay Đổi Chính

### 1. **Không Auto-Download Khi Dừng**

**Trước:**
- Khi dừng recording → file tự động download về máy local

**Bây giờ:**
- Khi dừng recording → file được **upload lên server** (`uploads/recordings/`)
- **Hiển thị nút Download** sau khi upload thành công
- User click nút để download nếu muốn

### 2. **Nút Download Xuất Hiện Sau Khi Dừng**

**UI Flow:**
```
Start Recording
    ↓
Recording... (timer đếm, có thể navigate)
    ↓
Stop Recording
    ↓
Upload to server (automatic)
    ↓
✅ Nút "Download Recording" xuất hiện
    ↓
User click → Download file từ server
```

**Screenshot UI:**
```
┌─────────────────────────────────┐
│  Recording Sidebar              │
│                                 │
│  [🔴 Stop Button]               │
│                                 │
│  ┌───────────────────────────┐  │
│  │ ⬇️  Download Recording   │  │
│  │  recording_20260112...  │  │
│  └───────────────────────────┘  │
│                                 │
│  Status: Idle                   │
│  Buffers: 703                   │
│                                 │
│  💡 How it works                │
│  • Saves to server when stopped │
│  • Download button appears...   │
│                                 │
└─────────────────────────────────┘
```

### 3. **Biến Môi Trường Cho Max Duration**

**File:** `.env.local`
```bash
NEXT_PUBLIC_MAX_RECORDING_DURATION=600
```

**Config:** `src/lib/recording-config.ts`
```typescript
MAX_DURATION_SECONDS: 
  process.env.NEXT_PUBLIC_MAX_RECORDING_DURATION || 600
```

**UI hiển thị:**
```
Auto-stops after 10 minutes  # From config
```

---

## 📁 Files Mới/Sửa

### ✨ Files Mới:

1. **`src/lib/recording-config.ts`**
   - Configuration với env variable support
   - Helper functions: `getMaxDurationMs()`

2. **`src/app/api/download-recording/[filename]/route.ts`**
   - API để download file từ server
   - Security: Validate filename, prevent directory traversal

3. **`ENV_SETUP.md`**
   - Hướng dẫn setup environment variables

### 🔧 Files Sửa:

1. **`src/hooks/use-audio-recorder.ts`**
   - ✅ Add `LastRecording` interface
   - ✅ Add `lastRecording` to state
   - ✅ Change `handleRecordingDownload` → `handleRecordingUpload`
   - ✅ Upload to server thay vì download local
   - ✅ Save recording info to state sau upload
   - ✅ Add `downloadRecording()` function
   - ✅ Pass `maxDurationMs` to Shared Worker

2. **`src/components/recording-sidebar.tsx`**
   - ✅ Import `Download` icon và config
   - ✅ Use `getMaxDurationMs()` for progress bar
   - ✅ **Add Download Button** section
   - ✅ Update info box text
   - ✅ Dynamic duration display từ config

3. **`public/recording.worker.js`**
   - ✅ Make `maxDuration` configurable
   - ✅ Receive `maxDurationMs` từ client
   - ✅ Log max duration khi start

4. **`src/app/api/upload-recording/route.ts`**
   - (Không thay đổi - đã có sẵn)

---

## 🎯 New Flow Chi Tiết

### **Khi Dừng Recording:**

```typescript
// 1. User clicks Stop
stopRecording()

// 2. Shared Worker processes
case 'recording-data':
  handleRecordingUpload(data.data)

// 3. Upload to server
async handleRecordingUpload(recordingData) {
  // Create WAV blob
  const wavBlob = createWAVBlob(...)
  
  // Upload via Fetch API
  const response = await fetch('/api/upload-recording', {
    method: 'POST',
    body: formData
  })
  
  // Save to state
  setState({
    lastRecording: {
      filename: result.filename,
      duration: ...,
      timestamp: ...,
      url: `/api/download-recording/${result.filename}`
    }
  })
}

// 4. UI updates
{state.lastRecording && (
  <button onClick={downloadRecording}>
    Download Recording
  </button>
)}

// 5. User clicks Download
downloadRecording() {
  // Download from server
  window.location.href = state.lastRecording.url
}
```

### **Khi Navigate Sau Khi Dừng:**

```
Stop on Page A
    ↓
Recording saved to server
    ↓
Download button appears
    ↓
Navigate to Page B
    ↓
Download button STILL visible (state persistent)
    ↓
Can download from Page B
```

---

## 📊 Data Flow Comparison

### **Trước (Auto Download):**

```
Stop
 ↓
Shared Worker → recording-data
 ↓
Main Thread → handleRecordingDownload()
 ↓
Create WAV blob
 ↓
downloadBlob() → Browser Downloads folder
 ↓
(Also) Service Worker → Upload to server
```

### **Bây Giờ (Manual Download):**

```
Stop
 ↓
Shared Worker → recording-data
 ↓
Main Thread → handleRecordingUpload()
 ↓
Create WAV blob
 ↓
POST /api/upload-recording
 ↓
Save to uploads/recordings/
 ↓
Return filename to client
 ↓
setState({ lastRecording: {...} })
 ↓
UI shows Download button
 ↓
User clicks → GET /api/download-recording/[filename]
 ↓
Browser Downloads folder
```

---

## 🧪 Testing

### **Test Flow:**

```bash
# 1. Start dev server
npm run dev

# 2. Open http://localhost:3000
# 3. Click Record button
# 4. Wait a few seconds
# 5. Click Stop button
# 6. ✅ Check: Nút "Download Recording" xuất hiện
# 7. ✅ Check: File tồn tại trong uploads/recordings/
# 8. Click "Download Recording"
# 9. ✅ Check: File download về Downloads folder
```

### **Test Environment Variable:**

```bash
# 1. Create .env.local
echo "NEXT_PUBLIC_MAX_RECORDING_DURATION=300" > .env.local

# 2. Restart server
npm run dev

# 3. Check UI: Should show "Auto-stops after 5 minutes"

# 4. Record for 5 minutes → Should auto-stop
```

---

## ✅ Benefits

### **1. Better User Control:**
- ❌ **Before:** File auto-downloads (có thể không mong muốn)
- ✅ **After:** User quyết định khi nào download

### **2. Centralized Storage:**
- ✅ File luôn có trên server
- ✅ Có thể access từ anywhere
- ✅ Không mất nếu user không download

### **3. Flexibility:**
- ✅ Download multiple times nếu muốn
- ✅ Share URL với others (nếu implement auth)
- ✅ Server có thể xử lý thêm (compress, convert format, etc.)

### **4. Configurable Duration:**
- ✅ Easy to change via env variable
- ✅ Different for dev/staging/production
- ✅ No code changes needed

---

## 📝 Migration Notes

### **For Users:**

**Trước:**
- Recording stops → File tự động download

**Bây giờ:**
- Recording stops → Wait for upload
- Click nút "Download Recording"
- File downloads

### **For Developers:**

1. **Environment Variable:**
   - Tạo `.env.local` nếu muốn custom duration
   - Default vẫn là 10 phút

2. **Upload Directory:**
   - Đảm bảo `uploads/recordings/` exists
   - Có write permissions

3. **API Routes:**
   - `/api/upload-recording` - Upload file
   - `/api/download-recording/[filename]` - Download file

---

## 🚀 Next Steps

Có thể extend thêm:

1. **Recording List:**
   - Show tất cả recordings từ server
   - Delete old recordings

2. **Authentication:**
   - Protect download route
   - User-specific recordings

3. **File Management:**
   - Auto-delete old files (>7 days)
   - Compress recordings

4. **Sharing:**
   - Generate shareable links
   - Expiring URLs

5. **Format Options:**
   - Convert to MP3
   - Different quality settings

---

**Updated:** 2026-01-12  
**Version:** 2.0  
**Status:** ✅ Completed
