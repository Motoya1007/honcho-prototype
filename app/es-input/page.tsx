"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { ESDocument } from "../lib/types";
import { PRESET_THEME_TAGS } from "../lib/types";
import { saveESDocument, setCurrentESId } from "../lib/storage";
import { migrateOldData } from "../lib/migration";

// IDを生成（UUID v4の簡易版）
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

// サンプルESデータ
const SAMPLE_ES = {
  content: `私は大学2年時、地域の子ども向けプログラミング教室を立ち上げました。最初は参加者3名でしたが、カリキュラムの改善と保護者向け説明会の実施により、半年で30名規模に成長させました。

特に工夫したのは、子どもたちの理解度に合わせた3段階のコース設計です。初級コースでは視覚的なブロックプログラミングから始め、中級ではゲーム制作、上級ではWebアプリ開発と段階的に学べるようにしました。

また、保護者の不安を解消するため、月1回の成果発表会を開催し、子どもたちの成長を可視化しました。これにより、口コミで新規参加者が増加し、継続率も85%を達成できました。

この経験から、ユーザー目線でのサービス設計と、段階的な改善の重要性を学びました。`,
  companyName: "IT企業（総合職）",
  tags: ["リーダーシップ", "問題解決", "企画力"],
};

// 個人情報検知（ダミーロジック）
function detectPersonalInfo(text: string): string[] {
  const warnings: string[] = [];

  // 固有名詞パターン（簡易版）
  // 大文字で始まる3文字以上のカタカナ（例: タナカ、ヤマダ）
  if (/[ア-ン]{3,}/.test(text)) {
    warnings.push("固有名詞（人名や企業名など）が含まれている可能性があります");
  }

  // メールアドレスパターン
  if (/@/.test(text)) {
    warnings.push("メールアドレスが含まれている可能性があります");
  }

  // 電話番号パターン
  if (/\d{3}-\d{4}-\d{4}/.test(text) || /\d{10,11}/.test(text)) {
    warnings.push("電話番号が含まれている可能性があります");
  }

  return warnings;
}

export default function EsInputPage() {
  const router = useRouter();
  const [esContent, setEsContent] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customTag, setCustomTag] = useState("");
  const [warnings, setWarnings] = useState<string[]>([]);
  const [interviewMode, setInterviewMode] = useState<"standard" | "strict" | "friendly">("standard");

  // マイグレーション実行（初回のみ）
  useEffect(() => {
    migrateOldData();
  }, []);

  // 個人情報検知（リアルタイム）
  useEffect(() => {
    if (esContent.length > 100) {
      const detected = detectPersonalInfo(esContent);
      setWarnings(detected);
    } else {
      setWarnings([]);
    }
  }, [esContent]);

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleAddCustomTag = () => {
    const trimmed = customTag.trim();
    if (trimmed && !selectedTags.includes(trimmed)) {
      setSelectedTags([...selectedTags, trimmed]);
      setCustomTag("");
    }
  };

  const handleRemoveTag = (tag: string) => {
    setSelectedTags(selectedTags.filter((t) => t !== tag));
  };

  const handleLoadSample = () => {
    setEsContent(SAMPLE_ES.content);
    setCompanyName(SAMPLE_ES.companyName);
    setSelectedTags(SAMPLE_ES.tags);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // バリデーション
    if (esContent.trim().length < 300) {
      alert("もう少し具体的に入力してください（目安：300文字以上）");
      return;
    }

    // ESDocumentを作成
    const now = new Date().toISOString();
    const esDocument: ESDocument = {
      id: generateId(),
      content: esContent,
      companyName: companyName.trim() || undefined,
      themeTags: selectedTags,
      createdAt: now,
      updatedAt: now,
    };

    // 保存
    saveESDocument(esDocument);
    setCurrentESId(esDocument.id);

    // 面接画面へ遷移
    router.push("/interview");
  };

  const minLength = 300;
  const isValid = esContent.trim().length >= minLength;

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <Link href="/" className="text-gray-600 hover:text-black">
            ← トップに戻る
          </Link>
        </div>

        <h1 className="text-3xl font-bold mb-2">ガクチカ（ES）を入力</h1>
        <p className="text-gray-600 mb-8">
          提出したESをもとに、面接官AIが深掘り質問をします。
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 企業名入力（任意） */}
          <div>
            <label htmlFor="company-name" className="block font-medium mb-2">
              企業名（任意）
            </label>
            <input
              type="text"
              id="company-name"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="w-full p-3 border rounded-md focus:outline-none focus:ring-2 focus:ring-black"
              placeholder="例：メーカー（総合職） / IT（営業）"
            />
            <p className="text-sm text-gray-500 mt-2">
              企業名を入力すると、履歴で絞り込みがしやすくなります
            </p>
          </div>

          {/* 面接の雰囲気（任意） */}
          <div>
            <label className="block font-medium mb-2">
              面接の雰囲気（任意）
            </label>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setInterviewMode("standard")}
                className={`flex-1 p-3 border rounded-md transition-colors ${
                  interviewMode === "standard"
                    ? "bg-black text-white border-black"
                    : "bg-white border-gray-300 hover:border-black"
                }`}
              >
                <div className="font-medium">標準（おすすめ）</div>
                <div className="text-xs mt-1 opacity-80">フォーマルで適度な深掘り</div>
              </button>
              <button
                type="button"
                onClick={() => setInterviewMode("strict")}
                className={`flex-1 p-3 border rounded-md transition-colors ${
                  interviewMode === "strict"
                    ? "bg-black text-white border-black"
                    : "bg-white border-gray-300 hover:border-black"
                }`}
              >
                <div className="font-medium">少し厳しめ</div>
                <div className="text-xs mt-1 opacity-80">詳細な深掘りと矛盾追求</div>
              </button>
              <button
                type="button"
                onClick={() => setInterviewMode("friendly")}
                className={`flex-1 p-3 border rounded-md transition-colors ${
                  interviewMode === "friendly"
                    ? "bg-black text-white border-black"
                    : "bg-white border-gray-300 hover:border-black"
                }`}
              >
                <div className="font-medium">フレンドリー</div>
                <div className="text-xs mt-1 opacity-80">カジュアルで和やかな雰囲気</div>
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-2">
              ※MVPでは表示のみ。次フェーズで面接官の口調が変わります
            </p>
          </div>

          {/* テーマタグ選択 */}
          <div>
            <label className="block font-medium mb-2">
              テーマタグ（複数選択可）
            </label>
            <div className="flex flex-wrap gap-2 mb-3">
              {PRESET_THEME_TAGS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => handleTagToggle(tag)}
                  className={`px-3 py-1 rounded-full text-sm border transition-colors ${
                    selectedTags.includes(tag)
                      ? "bg-black text-white border-black"
                      : "bg-white text-gray-700 border-gray-300 hover:border-black"
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>

            {/* カスタムタグ追加 */}
            <div className="flex gap-2">
              <input
                type="text"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustomTag();
                  }
                }}
                className="flex-1 p-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="カスタムタグを追加..."
              />
              <button
                type="button"
                onClick={handleAddCustomTag}
                className="px-4 py-2 border rounded-md text-sm hover:bg-gray-50"
              >
                追加
              </button>
            </div>

            {/* 選択されたタグ表示 */}
            {selectedTags.length > 0 && (
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="text-sm text-gray-600">選択中:</span>
                {selectedTags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm flex items-center gap-1"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="text-gray-500 hover:text-black"
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* ガクチカ本文 */}
          <div>
            <label htmlFor="es-content" className="block font-medium mb-2">
              ガクチカ（ES本文）
            </label>
            <textarea
              id="es-content"
              value={esContent}
              onChange={(e) => setEsContent(e.target.value)}
              className="w-full h-64 p-4 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-black"
              placeholder="例）私は◯◯サークルで◯◯に取り組み、◯◯を達成しました。特に◯◯の課題に対し、◯◯を工夫しました。結果として…"
            />
            <p
              className={`text-sm mt-2 ${
                isValid ? "text-gray-500" : "text-red-600"
              }`}
            >
              {esContent.length} 文字 / 最低 {minLength} 文字
            </p>
          </div>

          {/* 個人情報警告（常時表示） */}
          <div className="bg-blue-50 border border-blue-200 p-4 rounded-md text-sm text-blue-800">
            <p className="mb-2">
              ⚠️ 個人情報（氏名・住所・連絡先）や機密情報は入力しないでください。
            </p>
            <p className="text-xs text-blue-700">
              企業名・固有名詞は伏せてもOKです（例：A社、Bさん）。
            </p>
          </div>

          {/* 個人情報検知警告 */}
          {warnings.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 p-4 rounded-md">
              <h3 className="font-medium text-yellow-800 mb-2">
                ⚠️ 個人情報の可能性があります
              </h3>
              <ul className="text-sm text-yellow-700 space-y-1">
                {warnings.map((warning, index) => (
                  <li key={index}>• {warning}</li>
                ))}
              </ul>
            </div>
          )}

          {/* 入力のヒント */}
          <div className="bg-gray-50 p-4 rounded-md">
            <h3 className="font-medium mb-2">入力のヒント</h3>
            <ul className="text-sm text-gray-700 space-y-1">
              <li>• 具体的な数字や成果を含めましょう</li>
              <li>• なぜそれに取り組んだのか、動機も書きましょう</li>
              <li>
                • どんな工夫や困難があったかを含めると深掘りしやすくなります
              </li>
              <li>• 評価されることはありません。練習用として気軽に入力してください</li>
            </ul>
          </div>

          {/* 送信ボタン */}
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={!isValid}
              className={`px-6 py-3 rounded-md transition-colors ${
                isValid
                  ? "bg-black text-white hover:bg-gray-800"
                  : "bg-gray-300 text-gray-500 cursor-not-allowed"
              }`}
            >
              面接を始める
            </button>
            <button
              type="button"
              onClick={handleLoadSample}
              className="border px-6 py-3 rounded-md hover:bg-gray-50"
            >
              サンプルESで試す
            </button>
            <Link
              href="/"
              className="border px-6 py-3 rounded-md hover:bg-gray-50"
            >
              キャンセル
            </Link>
          </div>
        </form>
      </div>
    </main>
  );
}
