#!/bin/bash

echo "🔧 Cleaning up Next.js processes..."

# Kill any running Next.js dev processes
pkill -f "next dev" 2>/dev/null || true

# Kill specific process on port 3000 if exists
lsof -ti:3000 | xargs kill -9 2>/dev/null || true

# Remove .next folder
echo "🗑️  Removing .next folder..."
rm -rf .next

echo "✨ Starting fresh dev server..."
npm run dev
