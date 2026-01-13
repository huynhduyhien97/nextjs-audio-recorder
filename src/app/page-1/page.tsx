import Link from "next/link";
import { Home, ArrowRight } from "lucide-react";

export default function Page1() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-slate-950">
      <div className="container mx-auto px-6 py-16">
        <div className="max-w-3xl mx-auto">
          {/* Header */}
          <div className="mb-12">
            <div className="flex items-center gap-2 text-blue-400 mb-4">
              <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center text-white font-bold">
                1
              </div>
              <h1 className="text-4xl font-bold text-white">Test Page 1</h1>
            </div>
            <p className="text-xl text-slate-400">
              Trang này để kiểm tra recording vẫn tiếp tục khi chuyển trang
            </p>
          </div>

          {/* Content */}
          <div className="bg-slate-800/50 backdrop-blur border border-slate-700 rounded-2xl p-8 mb-8">
            <h2 className="text-2xl font-bold text-white mb-4">
              ✅ Recording Status
            </h2>
            <p className="text-slate-400 mb-6">
              Nếu bạn đã bắt đầu recording ở trang chính, nó sẽ vẫn tiếp tục ở đây. 
              Kiểm tra sidebar bên trái để xem trạng thái recording.
            </p>

            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-blue-400 mb-3">
                💡 Điều thú vị
              </h3>
              <ul className="text-sm text-slate-400 space-y-2">
                <li>• Shared Worker đảm bảo state được duy trì</li>
                <li>• AudioWorklet tiếp tục ghi âm trong background</li>
                <li>• Buffer được tích lũy liên tục</li>
                <li>• Timer vẫn đếm chính xác</li>
              </ul>
            </div>
          </div>

          {/* Navigation */}
          <div className="grid md:grid-cols-2 gap-4">
            <Link
              href="/"
              className="bg-slate-700 hover:bg-slate-600 text-white px-6 py-4 rounded-xl font-semibold transition-all flex items-center justify-center gap-2"
            >
              <Home className="w-5 h-5" />
              Back to Home
            </Link>
            <Link
              href="/page-2"
              className="bg-gradient-to-r from-purple-500 to-purple-600 hover:from-purple-600 hover:to-purple-700 text-white px-6 py-4 rounded-xl font-semibold transition-all shadow-lg hover:shadow-purple-500/50 flex items-center justify-center gap-2"
            >
              Go to Page 2
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>

          {/* Demo Content */}
          <div className="mt-12 space-y-6">
            <div className="bg-slate-800/30 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-3">
                Demo Content Section 1
              </h3>
              <p className="text-slate-400">
                Lorem ipsum dolor sit amet, consectetur adipiscing elit. 
                Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.
              </p>
            </div>

            <div className="bg-slate-800/30 border border-slate-700 rounded-xl p-6">
              <h3 className="text-lg font-semibold text-white mb-3">
                Demo Content Section 2
              </h3>
              <p className="text-slate-400">
                Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris 
                nisi ut aliquip ex ea commodo consequat.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
