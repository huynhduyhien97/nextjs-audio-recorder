import Link from "next/link";
import { Home, ArrowLeft } from "lucide-react";

export default function Page2() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-950 via-purple-900 to-slate-950">
      <div className="container mx-auto px-6 py-16">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <div className="flex items-center gap-2 text-purple-400 mb-4">
              <div className="w-8 h-8 bg-purple-500 rounded-lg flex items-center justify-center text-white font-bold">
                2
              </div>
              <h1 className="text-4xl font-bold text-white">Test Page 2</h1>
            </div>
            <p className="text-xl text-slate-400">
              Trang này cũng duy trì recording state từ Shared Worker
            </p>
          </div>

          {/* Content */}
          <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-2xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">
              🎙️ Recording vẫn đang chạy!
            </h2>
            <p className="text-slate-400 mb-6">
              Bạn có thể điều hướng qua lại giữa các trang mà recording vẫn 
              tiếp tục. Đây là sức mạnh của Shared Worker và Service Worker.
            </p>

            <div className="bg-purple-500/10 border border-purple-500/20 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-purple-400 mb-3">
                🔧 Technical Highlights
              </h3>
              <ul className="text-sm text-slate-400 space-y-2">
                <li>• <strong className="text-white">Shared Worker</strong>: Chia sẻ state giữa tabs</li>
                <li>• <strong className="text-white">Service Worker</strong>: Xử lý upload trong background</li>
                <li>• <strong className="text-white">AudioWorklet</strong>: Ghi âm không bị gián đoạn</li>
                <li>• <strong className="text-white">IndexedDB</strong>: Lưu trữ failed uploads</li>
              </ul>
            </div>
          </div>

          {/* Stats Display */}
          <div className="grid md:grid-cols-3 gap-4 mb-8">
            <div className="bg-slate-800/30 border border-slate-700 rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-purple-400 mb-2">10</div>
              <div className="text-sm text-slate-400">Minutes Max</div>
            </div>
            <div className="bg-slate-800/30 border border-slate-700 rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-blue-400 mb-2">48k</div>
              <div className="text-sm text-slate-400">Sample Rate</div>
            </div>
            <div className="bg-slate-800/30 border border-slate-700 rounded-xl p-6 text-center">
              <div className="text-3xl font-bold text-green-400 mb-2">WAV</div>
              <div className="text-sm text-slate-400">Output Format</div>
            </div>
          </div>

          {/* Navigation */}
          <div className="grid md:grid-cols-2 gap-4">
            <Link
              href="/page-1"
              className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
            >
              <ArrowLeft className="w-5 h-5" />
              Back to Page 1
            </Link>
            <Link
              href="/"
              className="bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white px-6 py-4 rounded-xl font-semibold transition-all shadow-lg hover:shadow-blue-500/50 flex items-center justify-center gap-2"
            >
              <Home className="w-5 h-5" />
              Go to Home
            </Link>
          </div>

          {/* More Content */}
          <div className="mt-12 bg-gradient-to-r from-purple-500/10 to-blue-500/10 border border-purple-500/20 rounded-2xl p-8">
            <h3 className="text-xl font-bold text-white mb-4">
              🚀 Production Ready Features
            </h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm text-slate-300">
              <div>
                <h4 className="font-semibold text-purple-400 mb-2">Reliability</h4>
                <ul className="space-y-1 text-slate-400">
                  <li>✓ Auto retry với exponential backoff</li>
                  <li>✓ Offline support với Background Sync</li>
                  <li>✓ Error handling toàn diện</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-blue-400 mb-2">Performance</h4>
                <ul className="space-y-1 text-slate-400">
                  <li>✓ Transferable buffers cho hiệu suất</li>
                  <li>✓ Ghi âm trong audio thread riêng</li>
                  <li>✓ Minimal main thread blocking</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
