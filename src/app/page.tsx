import Link from "next/link";
import { Waves, Mic, Upload, RefreshCw } from "lucide-react";

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="container mx-auto px-6 py-16">
        {/* Header */}
        <div className="mb-16 text-center">
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
              <Mic className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
              Audio Recording Demo
            </h1>
          </div>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto">
            Advanced audio recording với Web Audio API, AudioWorklet, Shared Worker và Service Worker
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
          <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl p-6 hover:border-blue-500/50 transition-all">
            <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mb-4">
              <Mic className="w-6 h-6 text-blue-400" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">AudioWorklet</h3>
            <p className="text-sm text-slate-400">
              Ghi âm real-time với hiệu suất cao trong audio thread riêng biệt
            </p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl p-6 hover:border-purple-500/50 transition-all">
            <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mb-4">
              <Waves className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Shared Worker</h3>
            <p className="text-sm text-slate-400">
              Quản lý state và buffer giữa nhiều tabs/windows
            </p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl p-6 hover:border-green-500/50 transition-all">
            <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mb-4">
              <Upload className="w-6 h-6 text-green-400" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Background Sync</h3>
            <p className="text-sm text-slate-400">
              Upload tự động trong background kể cả khi offline
            </p>
          </div>

          <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-xl p-6 hover:border-red-500/50 transition-all">
            <div className="w-12 h-12 bg-red-500/20 rounded-lg flex items-center justify-center mb-4">
              <RefreshCw className="w-6 h-6 text-red-400" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">Auto Retry</h3>
            <p className="text-sm text-slate-400">
              Tự động retry upload với exponential backoff
            </p>
          </div>
        </div>

        {/* Instructions */}
        <div className="bg-gradient-to-r from-blue-500/10 to-purple-500/10 border border-blue-500/20 rounded-2xl p-8 mb-12">
          <h2 className="text-2xl font-bold text-white mb-6">🎯 Hướng dẫn sử dụng</h2>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold">
                1
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-1">Bắt đầu recording</h3>
                <p className="text-slate-400">
                  Click nút <span className="text-blue-400 font-semibold">Record</span> ở sidebar bên trái
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold">
                2
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-1">Chuyển trang tự do</h3>
                <p className="text-slate-400">
                  Recording sẽ tiếp tục kể cả khi bạn điều hướng sang trang khác
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold">
                3
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-1">Tự động dừng</h3>
                <p className="text-slate-400">
                  Recording sẽ tự động dừng sau 10 phút hoặc khi bạn click nút Stop
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold">
                4
              </div>
              <div>
                <h3 className="text-lg font-semibold text-white mb-1">Upload tự động</h3>
                <p className="text-slate-400">
                  File sẽ được upload tự động qua Service Worker với retry mechanism
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Test Navigation */}
        <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-2xl p-8">
          <h2 className="text-2xl font-bold text-white mb-6">🧪 Test Navigation</h2>
          <p className="text-slate-400 mb-6">
            Kiểm tra recording hoạt động xuyên suốt các trang khác nhau
          </p>
          <div className="grid md:grid-cols-2 gap-4">
            <Link
              href="/page-1"
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-4 rounded-xl font-semibold transition-all shadow-lg hover:shadow-blue-500/50 flex items-center justify-center gap-2"
            >
              Go to Page 1 →
            </Link>
            <Link
              href="/page-2"
              className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white px-6 py-4 rounded-xl font-semibold transition-all shadow-lg hover:shadow-purple-500/50 flex items-center justify-center gap-2"
            >
              Go to Page 2 →
            </Link>
          </div>
        </div>

        {/* Technical Details */}
        <div className="mt-12 bg-slate-900/50 border border-slate-700 rounded-xl p-6">
          <h3 className="text-lg font-semibold text-white mb-4">⚙️ Kiến trúc kỹ thuật</h3>
          <div className="space-y-2 text-sm text-slate-400 font-mono">
            <div className="flex items-center gap-2">
              <span className="text-blue-400">→</span>
              <span>Page UI (Next.js + React)</span>
            </div>
            <div className="flex items-center gap-2 pl-6">
              <span className="text-purple-400">→</span>
              <span>AudioContext + AudioWorklet (ghi âm)</span>
            </div>
            <div className="flex items-center gap-2 pl-12">
              <span className="text-green-400">→</span>
              <span>Shared Worker (xử lý buffer)</span>
            </div>
            <div className="flex items-center gap-2 pl-18">
              <span className="text-red-400">→</span>
              <span>Service Worker (retry upload, background sync)</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

