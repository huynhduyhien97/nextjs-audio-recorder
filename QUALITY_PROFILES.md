# 🎵 Quality Profiles - Hướng Dẫn Tăng Chất Lượng Recording

## 📊 Quality Profiles Available

### 1. **Standard** (Mặc định)
```
Sample Rate: 48 kHz
Bit Depth: 16-bit
Channels: Mono (1)
File Size: ~5.8 MB/phút
Use Case: Voice memos, meetings, podcasts
```

### 2. **High**  
```
Sample Rate: 96 kHz
Bit Depth: 24-bit
Channels: Stereo (2)
File Size: ~34.5 MB/phút
Use Case: Music, professional interviews, high-quality audio
```

### 3. **Studio**
```
Sample Rate: 192 kHz
Bit Depth: 32-bit float
Channels: Stereo (2)
File Size: ~92 MB/phút
Use Case: Studio recording, mastering, highest fidelity
```

---

## ⚙️ Cách Thiết Lập

### **Option 1: Environment Variable (Recommended)**

Tạo file `.env.local`:

```bash
# Standard quality (default)
NEXT_PUBLIC_RECORDING_QUALITY=standard

# Hoặc High quality
NEXT_PUBLIC_RECORDING_QUALITY=high

# Hoặc Studio quality
NEXT_PUBLIC_RECORDING_QUALITY=studio
```

### **Option 2: Sửa Trực Tiếp Code**

Edit file `src/lib/recording-config.ts`:

```typescript
const getQualityProfile = (): QualityProfile => {
  return 'high'; // Change this: 'standard' | 'high' | 'studio'
};
```

---

## 📈 So Sánh Chi Tiết

| Feature | Standard | High | Studio |
|---------|----------|------|--------|
| **Sample Rate** | 48 kHz | 96 kHz | 192 kHz |
| **Bit Depth** | 16-bit | 24-bit | 32-bit float |
| **Channels** | Mono | Stereo | Stereo |
| **Dynamic Range** | 96 dB | 144 dB | Unlimited |
| **Frequency Response** | 0-24 kHz | 0-48 kHz | 0-96 kHz |
| **File Size (1 min)** | ~5.8 MB | ~34.5 MB | ~92 MB |
| **File Size (10 min)** | ~58 MB | ~345 MB | ~920 MB |
| **CPU Usage** | Low | Medium | High |
| **Browser Support** | ✅ All | ✅ Most | ⚠️ Modern only |

---

## 🎯 Khi Nào Dùng Profile Nào?

### **Standard** - Dùng Khi:
- ✅ Recording voice (meetings, calls, podcasts)
- ✅ Cần file size nhỏ
- ✅ Không cần stereo
- ✅ Bandwidth limited
- ✅ Maximum compatibility

### **High** - Dùng Khi:
- ✅ Recording music
- ✅ Professional interviews  
- ✅ Need stereo imaging
- ✅ Better frequency response needed
- ✅ Có đủ storage space

### **Studio** - Dùng Khi:
- ✅ Studio music recording
- ✅ Audio mastering
- ✅ Need maximum fidelity
- ✅ Pre-production work
- ✅ Có nhiều storage + bandwidth

---

## 💾 File Size Examples

### **1 Minute Recording:**
```
Standard: 5.8 MB  (48kHz × 16bit × 1ch)
High:    34.5 MB  (96kHz × 24bit × 2ch)
Studio:  92.0 MB  (192kHz × 32bit × 2ch)
```

### **10 Minutes Recording:**
```
Standard: 58 MB
High:     345 MB
Studio:   920 MB
```

### **1 Hour Recording:**
```
Standard: 346 MB
High:     2.1 GB
Studio:   5.5 GB
```

---

## 🔧 Technical Details

### **Sample Rate Explained:**
- **48 kHz**: Good for voice, captures up to 24 kHz frequencies
- **96 kHz**: High quality, captures up to 48 kHz frequencies
- **192 kHz**: Ultra-high quality, captures up to 96 kHz frequencies

Human hearing range: ~20 Hz - 20 kHz, so 48 kHz already exceeds it!

### **Bit Depth Explained:**
- **16-bit**: 96 dB dynamic range, CD quality
- **24-bit**: 144 dB dynamic range, professional studio
- **32-bit float**: Unlimited headroom, mastering quality

### **Channels Explained:**
- **Mono (1)**: Single channel, smaller file, good for voice
- **Stereo (2)**: Two channels, spatial audio, music

---

## 🚀 Quick Start

### **Test Different Qualities:**

```bash
# 1. Standard (default)
npm run dev

# 2. High quality
echo "NEXT_PUBLIC_RECORDING_QUALITY=high" > .env.local
npm run dev

# 3. Studio quality  
echo "NEXT_PUBLIC_RECORDING_QUALITY=studio" > .env.local
npm run dev
```

### **Verify Current Quality:**

Check browser console hoặc sidebar UI sẽ hiển thị current quality.

---

## ⚠️ Lưu Ý Quan Trọng

### **1. Browser Support:**
- Standard: ✅ All modern browsers
- High: ✅ Most browsers (check 96kHz support)
- Studio: ⚠️ May not work on all browsers

### **2. Storage:**
- High/Studio requires МНОГО storage
- Check available disk space
- Consider auto-cleanup old recordings

### **3. Network:**
- Larger files = longer upload time
- Consider compression for upload
- May timeout on slow connections

### **4. Performance:**
- Higher quality = more CPU usage
- May affect other browser tasks
- Test on target hardware first

---

## 📱 Recommended Settings by Use Case

### **Voice Calls/Meetings:**
```
Quality: standard
Duration: Any
Upload: Fast
```

### **Podcast:**
```
Quality: standard or high
Duration: 30-60 minutes
Upload: Medium
```

### **Music Recording:**
```
Quality: high or studio
Duration: 3-5 minutes per track
Upload: Slow (large files)
```

### **Field Recording:**
```
Quality: high
Duration: Varies
Upload: When on WiFi
```

---

## 🎓 Next Steps

1. **Try Different Profiles**: Test với nội dung của bạn
2. **Compare File Sizes**: Xem size vs quality tradeoff
3. **Listen Test**: A/B test để nghe sự khác biệt
4. **Choose Default**: Pick profile phù hợp nhất
5. **Document**: Ghi lại settings cho team

---

## 📚 Resources

- [WAV Format Specification](https://en.wikipedia.org/wiki/WAV)
- [Sample Rates Explained](https://en.wikipedia.org/wiki/Sampling_(signal_processing))
- [Bit Depth Guide](https://en.wikipedia.org/wiki/Audio_bit_depth)
- [Web Audio API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Audio_API)

---

**Updated:** 2026-01-12  
**Version:** 1.0  
**Status:** ✅ Production Ready
