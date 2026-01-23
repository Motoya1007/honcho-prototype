export default function FeaturesSection() {
  const features = [
    {
      label: "Deep Dive",
      title: "ガクチカ深掘り",
      description:
        "Phase 0〜5の構造的質問で、概要→動機→行動→判断→結果→学びを順に掘り下げ。抽象的な回答には自動で追加質問。",
      icon: "🔍",
      gradient: "from-blue-500 to-cyan-500",
    },
    {
      label: "Feedback",
      title: "フィードバック生成",
      description:
        "良かった点・改善ポイント・次に聞かれそうな質問を自動生成。ES×面接の一貫性もチェック。",
      icon: "📊",
      gradient: "from-purple-500 to-pink-500",
    },
    {
      label: "Progress",
      title: "成長ログ（時系列）",
      description:
        "練習履歴を企業名・テーマタグで管理。あなたの面接ペルソナと話し方の癖を記憶して、毎回改善を追跡。",
      icon: "📈",
      gradient: "from-green-500 to-teal-500",
    },
  ];

  return (
    <section className="py-20 px-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">主な機能</h2>
          <p className="text-gray-600">Core Features</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <div
              key={index}
              className="bg-white rounded-2xl p-8 border border-gray-200 hover:shadow-xl transition-shadow"
            >
              <div className="mb-4">
                <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 text-xs font-medium rounded-full mb-3">
                  {feature.label}
                </span>
                <div className="text-5xl mb-4">{feature.icon}</div>
              </div>
              <h3 className="font-bold text-xl mb-3">{feature.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
