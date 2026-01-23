export default function ProblemSection() {
  const problems = [
    {
      icon: "🗣️",
      title: "日本語でフォーマルに話す場が少ない",
      description: "海外大では敬語やビジネス日本語を使う機会がほとんどない",
    },
    {
      icon: "👥",
      title: "面接練習の相手がいない",
      description: "深掘りしてくれる相手を見つけるのが難しい",
    },
    {
      icon: "🌏",
      title: "海外経験を日本向けに翻訳できない",
      description: "グローバルな視点を、日本企業が評価する形で伝えられない",
    },
    {
      icon: "💬",
      title: "深掘りで詰まる",
      description: "「なぜ？」「具体的には？」の連続に対応できない",
    },
  ];

  return (
    <section className="py-20 px-6 bg-gray-50">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            海外大生、こんな悩みない？
          </h2>
          <p className="text-gray-600">Common struggles for students abroad</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {problems.map((problem, index) => (
            <div
              key={index}
              className="bg-white rounded-xl p-6 border border-gray-200 hover:shadow-lg transition-shadow"
            >
              <div className="text-4xl mb-4">{problem.icon}</div>
              <h3 className="font-bold text-lg mb-2">{problem.title}</h3>
              <p className="text-sm text-gray-600 leading-relaxed">
                {problem.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
