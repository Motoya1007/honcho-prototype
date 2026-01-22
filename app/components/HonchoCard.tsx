import type { HonchoProfile } from "../lib/types";

interface HonchoCardProps {
  profile: HonchoProfile | null;
  showPreviousComparison?: boolean;
}

/**
 * Honchoカード - ユーザーの面接ペルソナと成長ポイントを表示
 * 将来的にHoncho APIと連携して、実際のデータを表示
 */
export default function HonchoCard({
  profile,
  showPreviousComparison = true,
}: HonchoCardProps) {
  // プロフィールがない場合（初回練習時など）
  if (!profile) {
    return (
      <div className="border border-blue-200 rounded-lg p-6 bg-blue-50">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-xl">🤖</span>
          <h2 className="text-lg font-bold text-blue-900">
            あなたの面接ペルソナ
          </h2>
        </div>
        <p className="text-sm text-blue-700">
          複数回練習すると、AIがあなたの話し方や強みの傾向を記憶します。
          <br />
          次回以降、パーソナライズされたフィードバックが表示されます。
        </p>
      </div>
    );
  }

  return (
    <div className="border border-blue-200 rounded-lg p-6 bg-blue-50">
      <div className="flex items-center gap-2 mb-4">
        <span className="text-xl">🤖</span>
        <h2 className="text-lg font-bold text-blue-900">
          あなたの面接ペルソナ
        </h2>
        <span className="text-xs text-blue-600 ml-auto">
          {profile.totalSessions}回の練習から生成
        </span>
      </div>

      {/* Interview Persona */}
      <div className="bg-white border border-blue-200 rounded-md p-4 mb-4">
        <h3 className="text-sm font-medium text-blue-900 mb-2">
          📝 面接スタイルの特徴
        </h3>
        <p className="text-sm text-gray-700 leading-relaxed">
          {profile.interviewPersona}
        </p>
      </div>

      {/* 3つの特徴セクション */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        {/* 話し方の癖 */}
        <div className="bg-white border border-blue-200 rounded-md p-3">
          <h3 className="text-xs font-medium text-blue-900 mb-2">
            💬 話し方の癖
          </h3>
          <ul className="text-xs text-gray-700 space-y-1">
            {profile.speakingPatterns.map((pattern, index) => (
              <li key={index} className="flex items-start gap-1">
                <span className="text-blue-600">•</span>
                <span>{pattern}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 強みの型 */}
        <div className="bg-white border border-blue-200 rounded-md p-3">
          <h3 className="text-xs font-medium text-blue-900 mb-2">
            ✨ 強みの型
          </h3>
          <ul className="text-xs text-gray-700 space-y-1">
            {profile.strengthTypes.map((strength, index) => (
              <li key={index} className="flex items-start gap-1">
                <span className="text-blue-600">•</span>
                <span>{strength}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* 日本語の特徴 */}
        <div className="bg-white border border-blue-200 rounded-md p-3">
          <h3 className="text-xs font-medium text-blue-900 mb-2">
            🌐 日本語の特徴
          </h3>
          <ul className="text-xs text-gray-700 space-y-1">
            {profile.japaneseFeatures.map((feature, index) => (
              <li key={index} className="flex items-start gap-1">
                <span className="text-blue-600">•</span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* 前回との比較（2回目以降のみ） */}
      {showPreviousComparison &&
        profile.totalSessions > 1 &&
        (profile.previousWeakPoint || profile.improvementFromPrevious) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {/* 前回の弱点 */}
            {profile.previousWeakPoint && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                <h3 className="text-xs font-medium text-yellow-900 mb-2">
                  ⚠️ 前回の弱点
                </h3>
                <p className="text-xs text-gray-700">
                  {profile.previousWeakPoint}
                </p>
              </div>
            )}

            {/* 前回から改善した点 */}
            {profile.improvementFromPrevious && (
              <div className="bg-green-50 border border-green-200 rounded-md p-3">
                <h3 className="text-xs font-medium text-green-900 mb-2">
                  🎉 前回から改善した点
                </h3>
                <p className="text-xs text-gray-700">
                  {profile.improvementFromPrevious}
                </p>
              </div>
            )}
          </div>
        )}

      {/* 更新日時 */}
      <div className="mt-3 text-xs text-blue-600 text-right">
        最終更新: {new Date(profile.lastUpdatedAt).toLocaleString("ja-JP")}
      </div>
    </div>
  );
}
