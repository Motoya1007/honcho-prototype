import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen flex items-center justify-center p-8">
      <div className="w-full max-w-xl">
        <h1 className="text-3xl font-bold mb-3">Honcho Prototype</h1>
        <p className="text-gray-600 mb-8">
          海外大生向け 日本就活リハーサルAI（ガクチカ深掘り）
        </p>

        <div className="flex gap-3">
          <Link
            href="/es-input"
            className="bg-black text-white px-5 py-2 rounded-md"
          >
            ガクチカを入力する
          </Link>
          <Link href="/history" className="border px-5 py-2 rounded-md">
            履歴を見る
          </Link>
        </div>
      </div>
    </main>
  );
}
