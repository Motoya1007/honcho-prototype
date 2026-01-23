import Link from "next/link";

export default function Hero() {
  return (
    <section className="relative pt-20 pb-32 px-6 overflow-hidden">
      {/* Background Gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 via-white to-purple-50 -z-10" />

      <div className="max-w-7xl mx-auto">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left: Text Content */}
          <div className="text-center lg:text-left">
            <div className="inline-block mb-4 px-3 py-1 bg-blue-100 text-blue-700 text-sm rounded-full">
              Interview Rehearsal
            </div>

            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
              海外大生のための
              <br />
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                日本就活 面接リハーサルAI
              </span>
            </h1>

            <p className="text-lg md:text-xl text-gray-600 mb-4 leading-relaxed">
              Built for Japanese students abroad
            </p>

            <p className="text-base md:text-lg text-gray-600 mb-8 leading-relaxed max-w-xl mx-auto lg:mx-0">
              日本語のフォーマルな面接練習、誰とやる？<br />
              深掘りされたときの準備、できてる？
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Link
                href="/es-input"
                className="bg-black text-white px-8 py-4 rounded-lg font-medium hover:bg-gray-800 transition-colors text-center shadow-lg hover:shadow-xl"
              >
                今すぐガクチカを磨く
              </Link>
              <Link
                href="/history"
                className="border-2 border-gray-300 px-8 py-4 rounded-lg font-medium hover:border-gray-400 transition-colors text-center bg-white"
              >
                履歴を見る
              </Link>
            </div>
          </div>

          {/* Right: Product Mock */}
          <div className="hidden lg:block">
            <div className="relative">
              {/* Main Card */}
              <div className="bg-white rounded-2xl shadow-2xl p-6 border border-gray-100">
                <div className="flex items-center gap-2 mb-4">
                  <div className="w-2 h-2 bg-red-500 rounded-full" />
                  <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                </div>

                <div className="space-y-4">
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-xs text-blue-600 font-medium mb-1">今日の面接官メモ</p>
                    <p className="text-sm text-gray-700">具体例が豊富で説得力あり。数字の使い方が上手。</p>
                  </div>

                  <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                    <p className="text-xs text-purple-600 font-medium mb-1">深掘り質問例</p>
                    <p className="text-sm text-gray-700">なぜその解決策を選んだのですか？他の選択肢は？</p>
                  </div>

                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-xs text-green-600 font-medium mb-1">改善ポイント</p>
                    <p className="text-sm text-gray-700">結論を先に述べると、さらに伝わりやすくなります。</p>
                  </div>
                </div>
              </div>

              {/* Floating Badge */}
              <div className="absolute -top-4 -right-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-full text-sm font-medium shadow-lg">
                AI-Powered
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
