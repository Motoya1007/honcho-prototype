export default function SolutionSection() {
  return (
    <section className="py-20 px-6">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <div className="inline-block mb-4 px-4 py-2 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
            Not another ChatGPT
          </div>
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            毎回ゼロからじゃなく、
            <br />
            <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              あなたの成長を覚えて深掘りする
            </span>
          </h2>
          <p className="text-gray-600 text-lg">
            What makes us different
          </p>
        </div>

        {/* 3 Step Process */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          <div className="text-center">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-blue-600">1</span>
            </div>
            <h3 className="font-bold text-lg mb-2">ES入力</h3>
            <p className="text-sm text-gray-600">
              ガクチカや志望動機を入力。企業名・テーマタグで管理。
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-purple-600">2</span>
            </div>
            <h3 className="font-bold text-lg mb-2">音声回答 + 深掘り質問</h3>
            <p className="text-sm text-gray-600">
              Phase 0〜5で構造的に深掘り。抽象的な回答には追加質問。
            </p>
          </div>

          <div className="text-center">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <span className="text-2xl font-bold text-green-600">3</span>
            </div>
            <h3 className="font-bold text-lg mb-2">フィードバック + 成長ログ</h3>
            <p className="text-sm text-gray-600">
              良かった点・改善点を明示。あなたの話し方の癖も記憶。
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
