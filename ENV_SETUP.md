# Environment Variables Setup

## Recording Configuration

Để configure thời gian tối đa cho recording, tạo file `.env.local` trong thư mục root:

```bash
# .env.local
NEXT_PUBLIC_MAX_RECORDING_DURATION=600
```

### Environment Variables

| Variable | Description | Default | Unit |
|----------|-------------|---------|------|
| `NEXT_PUBLIC_MAX_RECORDING_DURATION` | Maximum recording duration | 600 | seconds |

### Examples

**10 phút (mặc định):**
```
NEXT_PUBLIC_MAX_RECORDING_DURATION=600
```

**5 phút:**
```
NEXT_PUBLIC_MAX_RECORDING_DURATION=300
```

**30 phút:**
```
NEXT_PUBLIC_MAX_RECORDING_DURATION=1800
```

### Lưu Ý

- Biến phải có prefix `NEXT_PUBLIC_` để được expose ra client
- Đơn vị là **seconds** (giây)
- Sau khi thay đổi `.env.local`, cần restart dev server:
  ```bash
  # Stop server (Ctrl+C)
  npm run dev
  ```

## Quick Start

1. **Copy env example:**
   ```bash
   cp .env.example .env.local
   ```

2. **Edit `.env.local`** với giá trị bạn muốn

3. **Restart server:**
   ```bash
   npm run dev
   ```

4. **Verify:** Check UI sidebar - sẽ hiển thị:
   ```
   Auto-stops after X minutes
   ```

## Config File Alternative

Nếu không muốn dùng `.env.local`, bạn có thể sửa trực tiếp trong file config:

**File:** `src/lib/recording-config.ts`

```typescript
export const RECORDING_CONFIG = {
  MAX_DURATION_SECONDS: 600, // Change this value
  // ...
}
```

**Lưu ý:** Thay đổi trực tiếp trong code sẽ apply cho tất cả environments. Nên dùng `.env.local` để flexible hơn.
