# Fix: Duration Display Sync Across Tabs

## 🐛 Vấn Đề

Khi set `MAX_DURATION_SECONDS = 60`:
- Tab 1: Hiển thị 60 giây ✅
- Tab 2: Hiển thị 59 giây ❌
- Tab 3: Hiển thị 59 giây ❌

**Root Cause:**
Race condition giữa:
1. **UI local timer** (increment duration mỗi giây)
2. **Shared Worker progress updates** (gửi exact duration)
3. **Stop broadcast** (không guarantee final update trước khi stop)

## ✅ Giải Pháp

### 1. **Remove Local Timer Duration Increment**

**File:** `src/hooks/use-audio-recorder.ts`

**Trước:**
```typescript
timerRef.current = setInterval(() => {
  setState(prev => {
    if (prev.isRecording) {
      return { ...prev, duration: prev.duration + 1000 }; // ❌ Local increment
    }
    return prev;
  });
}, 1000);
```

**Sau:**
```typescript
// Timer chỉ để keep UI responsive, không increment duration
timerRef.current = setInterval(() => {
  // Duration comes from worker via 'recording-progress' events
}, 1000);
```

### 2. **Update Duration from Worker on Stop**

**File:** `src/hooks/use-audio-recorder.ts`

**Trước:**
```typescript
case 'recording-stopped':
  setState(prev => ({ 
    ...prev, 
    isRecording: false  // ❌ Không update duration
  }));
```

**Sau:**
```typescript
case 'recording-stopped':
  setState(prev => ({ 
    ...prev, 
    isRecording: false,
    duration: data.duration || prev.duration // ✅ Use exact duration
  }));
```

### 3. **Send Final Progress Before Stop**

**File:** `public/recording.worker.js`

**Thêm:**
```javascript
// Send final progress update to ensure all tabs show exact duration
broadcastToAll({
  type: 'recording-progress',
  bufferCount: totalBuffers,
  duration: duration  // ✅ Exact final duration
});

// THEN broadcast stop
broadcastToAll({
  type: 'recording-stopped',
  duration,
  totalBuffers,
  reason
});
```

## 🎯 Kết Quả

### **Trước:**
```
Tab 1: 60s (lucky timing)
Tab 2: 59s (timer chưa kịp update)
Tab 3: 59s (timer chưa kịp update)
```

### **Sau:**
```
Tab 1: 60s ✅
Tab 2: 60s ✅
Tab 3: 60s ✅
```

## 📊 Flow Chi Tiết

### **Old Flow (có race condition):**

```
Worker timeout ở 60000ms
    ↓
Broadcast 'recording-stopped' with duration=60000
    ↓
Tab 1: UI timer vừa update (59s → 60s) → Shows 60s ✅
Tab 2: UI timer chưa update (still 59s) → Shows 59s ❌
Tab 3: UI timer chưa update (still 59s) → Shows 59s ❌
    ↓
UI timers stop
```

### **New Flow (no race condition):**

```
Worker timeout ở 60000ms
    ↓
Calculate exact duration = 60000ms
    ↓
Broadcast 'recording-progress' with duration=60000
    ↓
ALL tabs update state.duration = 60000ms
    ↓
Broadcast 'recording-stopped' with duration=60000
    ↓
ALL tabs update state.duration = 60000ms (again, idempotent)
    ↓
ALL tabs show 60s ✅✅✅
```

## 🧪 Testing

```bash
# 1. Set duration to 60 seconds
# Edit: src/lib/recording-config.ts
MAX_DURATION_SECONDS: 60

# 2. Open 3 tabs
# http://localhost:3000
# http://localhost:3000
# http://localhost:3000

# 3. Start recording in Tab 1

# 4. Wait for auto-stop (60 seconds)

# 5. Check ALL tabs
# Tab 1: Should show "01:00" ✅
# Tab 2: Should show "01:00" ✅
# Tab 3: Should show "01:00" ✅
```

## 📝 Technical Notes

### **Why Remove Local Timer Increment?**

**Problem:**
- UI timer updates every 1000ms
- Worker updates every ~86ms (at 48kHz)
- Two sources of truth → inconsistent

**Solution:**
- Single source of truth: **Shared Worker**
- UI timer only for keeping React responsive
- Duration always from worker progress events

### **Why Final Progress Update?**

Worker might stop between progress updates:
- Last progress: 59.9s
- Stop happens: 60.0s
- Without final update: UI shows 59.9s ❌
- With final update: UI shows 60.0s ✅

### **Why Both Progress AND Stop Include Duration?**

**Defensive programming:**
- Progress might get lost in transit
- Stop is guaranteed to arrive
- Both having duration = double safety

## ✅ Benefits

1. **Consistency**: All tabs show exact same duration
2. **Accuracy**: Duration precise to millisecond from worker
3. **Reliability**: No race conditions
4. **Simplicity**: Single source of truth

## 🔄 Related Changes

This fix also improves:
- ✅ Duration accuracy during recording
- ✅ Duration display when navigating between tabs
- ✅ Duration in lastRecording state
- ✅ Duration in upload metadata

---

**Fixed:** 2026-01-12  
**Issue:** Duration sync across tabs  
**Status:** ✅ Resolved
