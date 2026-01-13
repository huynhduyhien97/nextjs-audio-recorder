#!/bin/bash

# Test Script for Recording Feature with Local Download

echo "🧪 Testing Recording Feature with Local Download"
echo "================================================"
echo ""

# Check if dev server is running
echo "1. Checking if dev server is running..."
if lsof -ti:3000 > /dev/null 2>&1; then
    echo "   ✅ Dev server is running on port 3000"
else
    echo "   ❌ Dev server is NOT running"
    echo "   Run: npm run dev"
    exit 1
fi
echo ""

# Check for required files
echo "2. Checking required files..."
files=(
    "public/audio-processor.worklet.js"
    "public/recording.worker.js"
    "public/sw.js"
    "src/hooks/use-audio-recorder.ts"
    "src/components/recording-sidebar.tsx"
    "src/lib/audio-utils.ts"
    "src/app/api/upload-recording/route.ts"
)

all_exist=true
for file in "${files[@]}"; do
    if [ -f "$file" ]; then
        echo "   ✅ $file"
    else
        echo "   ❌ $file NOT FOUND"
        all_exist=false
    fi
done

if [ "$all_exist" = false ]; then
    echo ""
    echo "   ❌ Some required files are missing!"
    exit 1
fi
echo ""

# Check uploads directory
echo "3. Checking uploads directory..."
if [ -d "uploads/recordings" ]; then
    echo "   ✅ uploads/recordings directory exists"
else
    echo "   ⚠️  uploads/recordings directory does not exist"
    echo "   Creating it now..."
    mkdir -p uploads/recordings
    echo "   ✅ Created uploads/recordings"
fi
echo ""

echo "✅ All checks passed!"
echo ""
echo "📋 Manual Testing Steps:"
echo "========================"
echo ""
echo "1. Open browser to: http://localhost:3000"
echo "2. Look at the sidebar on the left"
echo "3. Click the blue Record button"
echo "4. Allow microphone permission if prompted"
echo "5. Wait a few seconds (say something!)"
echo "6. Click the red Stop button"
echo ""
echo "Expected Results:"
echo "----------------"
echo "✓ A WAV file downloads to your Downloads folder"
echo "  Filename format: recording_YYYYMMDD_HHMMSS.wav"
echo ""
echo "✓ The same file is uploaded to server"
echo "  Check: uploads/recordings/ for the uploaded file"
echo ""
echo "✓ Browser console shows:"
echo "  - 'Downloading recording:' message"
echo "  - 'Recording downloaded: recording_...wav' message"
echo ""
echo "🎯 Navigation Test:"
echo "------------------"
echo "1. Start recording"
echo "2. Navigate to /page-1"
echo "3. Navigate to /page-2"
echo "4. Navigate back to /"
echo "5. Stop recording"
echo ""
echo "Expected: Recording continues across all page changes"
echo "Expected: File downloads successfully at the end"
echo ""
echo "🔍 Advanced Testing:"
echo "-------------------"
echo "• Open DevTools > Application > Service Workers"
echo "  Should see: sw.js registered"
echo ""
echo "• Open DevTools > Application > Shared Workers"
echo "  Should see: recording.worker.js"
echo ""
echo "• Check browser console for any errors"
echo ""
echo "Happy Testing! 🚀"
