import Link from "next/link";

export default function CTASection() {
  return (
    <section className="py-20 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-white shadow-2xl">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            準備不足のまま面接に行かない
          </h2>
          <p className="text-lg mb-8 text-blue-100">
            深掘り質問に詰まらないように、今すぐ練習を始めよう
          </p>
          <Link
            href="/es-input"
            className="inline-block bg-white text-blue-600 px-10 py-4 rounded-lg font-bold hover:bg-gray-100 transition-colors shadow-lg text-lg"
          >
            Start Free
          </Link>
          <p className="text-sm text-blue-200 mt-4">
            アカウント登録不要・すぐに始められます
          </p>
        </div>
      </div>
    </section>
  );
}
