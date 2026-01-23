"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import type { InterviewSession, Feedback, HonchoProfile } from "../lib/types";
import { INTERVIEW_PHASES } from "../lib/types";
import {
  getCurrentSessionId,
  getInterviewSessionById,
  getAllInterviewSessions,
} from "../lib/storage";
import { generateFeedback } from "../lib/feedbackGenerator";
import { generateHonchoProfile } from "../lib/honchoGenerator";
import HonchoCard from "../components/HonchoCard";

export default function FeedbackPage() {
  const router = useRouter();
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [honchoProfile, setHonchoProfile] = useState<HonchoProfile | null>(null);

  useEffect(() => {
    // InterviewSessionを取得
    const sessionId = getCurrentSessionId();
    if (!sessionId) {
      alert("面接データが見つかりません");
      router.push("/");
      return;
    }

    const loadedSession = getInterviewSessionById(sessionId);
    if (!loadedSession) {
      alert("面接データが見つかりません");
      router.push("/");
      return;
    }

    setSession(loadedSession);

    // フィードバックを生成
    const generatedFeedback = generateFeedback(loadedSession);
    setFeedback(generatedFeedback);

    // Honchoプロフィールを生成（全セッションから）
    const allSessions = getAllInterviewSessions();
    const profile = generateHonchoProfile(allSessions);
    setHonchoProfile(profile);
  }, [router]);

  if (!session || !feedback) {
    return (
      <main className="min-h-screen p-8 flex items-center justify-center">
        <p>読み込み中...</p>
      </main>
    );
  }

  const userAnswers = session.messages.filter((m) => m.role === "user");
  const avgLength = Math.round(
    userAnswers.reduce((sum, a) => sum + a.content.length, 0) / userAnswers.length
  );

  // Phase別の質問と回答をグループ化
  const phaseGroups = [0, 1, 2, 3, 4, 5].map((phase) => ({
    phase: phase as 0 | 1 | 2 | 3 | 4 | 5,
    messages: session.messages.filter((m) => m.phase === phase),
  }));

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold mb-2">今回のフィードバック</h1>
        <p className="text-gray-600 mb-8">
          本番前に"詰まりポイント"を潰しましょう。評価ではなく、改善のためのコメントです。
        </p>

        {/* 重要な注意書き */}
        <div className="bg-blue-50 border border-blue-200 p-4 rounded-md mb-8">
          <p className="text-sm text-blue-800">
            💡 練習の目的は、慣れと再現性です。点数化・評価ではありません。
          </p>
        </div>

        {/* フィードバックセクション */}
        <div className="space-y-6 mb-8">
          {/* 基本情報 */}
          <section className="border rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">練習の概要</h2>
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-gray-50 p-3 rounded-md">
                <p className="text-xs text-gray-600 mb-1">質問数</p>
                <p className="text-2xl font-bold">
                  {session.messages.filter((m) => m.role === "interviewer").length}
                </p>
              </div>
              <div className="bg-gray-50 p-3 rounded-md">
                <p className="text-xs text-gray-600 mb-1">回答数</p>
                <p className="text-2xl font-bold">{userAnswers.length}</p>
              </div>
              <div className="bg-gray-50 p-3 rounded-md">
                <p className="text-xs text-gray-600 mb-1">平均文字数</p>
                <p className="text-2xl font-bold">{avgLength}</p>
              </div>
            </div>
          </section>

          {/* 1. 良かった点 */}
          <section className="border border-green-200 rounded-lg p-6 bg-green-50">
            <h2 className="text-xl font-bold mb-4 text-green-900">
              ✨ 良かった点
            </h2>
            <div className="space-y-3">
              {feedback.strengths.map((strength, index) => (
                <div key={index} className="bg-white p-4 rounded-md border border-green-200">
                  <h3 className="font-medium text-green-900 mb-2">
                    {strength.title}
                  </h3>
                  <p className="text-sm text-gray-700">{strength.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 2. 改善ポイント */}
          <section className="border border-yellow-200 rounded-lg p-6 bg-yellow-50">
            <h2 className="text-xl font-bold mb-4 text-yellow-900">
              🔍 改善ポイント（次回ここを伸ばす）
            </h2>
            <div className="space-y-3">
              {feedback.improvements.map((improvement, index) => (
                <div key={index} className="bg-white p-4 rounded-md border border-yellow-200">
                  <h3 className="font-medium text-yellow-900 mb-2">
                    {improvement.title}
                  </h3>
                  <p className="text-sm text-gray-700">{improvement.description}</p>
                </div>
              ))}
            </div>
          </section>

          {/* 3. 次に聞かれそうな質問 */}
          <section className="border border-blue-200 rounded-lg p-6 bg-blue-50">
            <h2 className="text-xl font-bold mb-4 text-blue-900">
              💬 次に聞かれそうな質問
            </h2>
            <div className="space-y-2">
              {feedback.predictedQuestions.map((question, index) => (
                <div key={index} className="bg-white p-3 rounded-md border border-blue-200">
                  <p className="text-sm text-gray-700">
                    <span className="font-medium text-blue-900">Q{index + 1}.</span>{" "}
                    {question}
                  </p>
                </div>
              ))}
            </div>
            <p className="text-xs text-blue-700 mt-3">
              これらの質問を事前に考えておくと、次回の面接でより深い回答ができます。
            </p>
          </section>

          {/* 4. 一貫性チェック */}
          {!feedback.consistencyCheck.isConsistent && feedback.consistencyCheck.issues && (
            <section className="border border-red-200 rounded-lg p-6 bg-red-50">
              <h2 className="text-xl font-bold mb-4 text-red-900">
                ⚠️ ES×面接 一貫性チェック（参考）
              </h2>
              <div className="space-y-2">
                {feedback.consistencyCheck.issues.map((issue, index) => (
                  <div key={index} className="bg-white p-3 rounded-md border border-red-200">
                    <p className="text-sm text-red-700">{issue}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs text-red-700 mt-3">
                ESの内容と面接での回答に食い違いがあります。本番では一貫性を保ちましょう。
              </p>
            </section>
          )}

          {/* Phase別サマリー */}
          <section className="border rounded-lg p-6">
            <h2 className="text-xl font-bold mb-4">Phase別の会話記録</h2>
            <div className="space-y-4">
              {phaseGroups.map((group) => {
                if (group.messages.length === 0) return null;
                return (
                  <div key={group.phase} className="border-l-4 border-blue-500 pl-4">
                    <h3 className="font-medium text-sm text-blue-900 mb-2">
                      Phase {group.phase}: {INTERVIEW_PHASES[group.phase].name}
                    </h3>
                    <div className="space-y-2">
                      {group.messages.map((message, index) => (
                        <div
                          key={index}
                          className={`text-sm p-2 rounded ${
                            message.role === "interviewer"
                              ? "bg-gray-100"
                              : "bg-blue-50"
                          }`}
                        >
                          <span className="text-xs text-gray-600">
                            {message.role === "interviewer" ? "Q:" : "A:"}
                          </span>{" "}
                          <span className="text-gray-700">
                            {message.content.substring(0, 100)}
                            {message.content.length > 100 ? "..." : ""}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Honchoカード */}
        <div className="mb-8">
          <HonchoCard profile={honchoProfile} showPreviousComparison={true} />
        </div>

        {/* アクションボタン */}
        <div className="flex gap-3">
          <Link
            href="/es-input"
            className="bg-black text-white px-6 py-3 rounded-md hover:bg-gray-800"
          >
            もう一度練習する
          </Link>
          <Link
            href="/history"
            className="border px-6 py-3 rounded-md hover:bg-gray-50"
          >
            履歴を見る
          </Link>
          <Link href="/" className="border px-6 py-3 rounded-md hover:bg-gray-50">
            トップに戻る
          </Link>
        </div>
      </div>
    </main>
  );
}
