"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { InterviewSession, InterviewPhase } from "../lib/types";
import { INTERVIEW_PHASES } from "../lib/types";
import {
  getAllInterviewSessions,
  filterInterviewSessions,
  setCurrentSessionId,
  deleteInterviewSession,
} from "../lib/storage";

export default function HistoryPage() {
  const router = useRouter();
  const [sessions, setSessions] = useState<InterviewSession[]>([]);
  const [filteredSessions, setFilteredSessions] = useState<InterviewSession[]>([]);
  const [companyFilter, setCompanyFilter] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  useEffect(() => {
    const allSessions = getAllInterviewSessions();
    setSessions(allSessions);
    setFilteredSessions(allSessions);
  }, []);

  // フィルタリング処理
  useEffect(() => {
    const filtered = filterInterviewSessions({
      companyName: companyFilter || undefined,
      themeTags: selectedTags.length > 0 ? selectedTags : undefined,
    });
    setFilteredSessions(filtered);
  }, [companyFilter, selectedTags]);

  const handleTagToggle = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else {
      setSelectedTags([...selectedTags, tag]);
    }
  };

  const handleViewFeedback = (sessionId: string) => {
    setCurrentSessionId(sessionId);
    router.push("/feedback");
  };

  const handleDelete = (sessionId: string) => {
    if (confirm("この練習履歴を削除しますか？")) {
      deleteInterviewSession(sessionId);
      const updated = getAllInterviewSessions();
      setSessions(updated);
      setFilteredSessions(
        filterInterviewSessions({
          companyName: companyFilter || undefined,
          themeTags: selectedTags.length > 0 ? selectedTags : undefined,
        })
      );
    }
  };

  const formatDate = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString("ja-JP", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // 全企業名を取得（フィルタリング用）
  const allCompanies = Array.from(
    new Set(
      sessions
        .map((s) => s.companyName)
        .filter((c): c is string => c !== undefined)
    )
  );

  // 全テーマタグを取得
  const allTags = Array.from(
    new Set(sessions.flatMap((s) => s.themeTags))
  );

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <Link href="/" className="text-gray-600 hover:text-black">
            ← トップに戻る
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">練習履歴</h1>
          <p className="text-gray-600">
            過去の面接練習の記録を確認できます。
          </p>
        </div>

        {sessions.length === 0 ? (
          <div className="border rounded-lg p-8 text-center">
            <p className="text-gray-600 mb-4">まだ練習履歴がありません</p>
            <Link
              href="/es-input"
              className="inline-block bg-black text-white px-6 py-3 rounded-md hover:bg-gray-800"
            >
              最初の練習を始める
            </Link>
          </div>
        ) : (
          <>
            {/* フィルタリングUI */}
            <div className="bg-gray-50 border rounded-lg p-4 mb-6">
              <h2 className="font-medium mb-3">絞り込み</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* 企業名フィルタ */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    企業名
                  </label>
                  <select
                    value={companyFilter}
                    onChange={(e) => setCompanyFilter(e.target.value)}
                    className="w-full p-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-black"
                  >
                    <option value="">すべて</option>
                    {allCompanies.map((company) => (
                      <option key={company} value={company}>
                        {company}
                      </option>
                    ))}
                  </select>
                </div>

                {/* テーマタグフィルタ */}
                <div>
                  <label className="block text-sm font-medium mb-2">
                    テーマタグ
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {allTags.slice(0, 6).map((tag) => (
                      <button
                        key={tag}
                        onClick={() => handleTagToggle(tag)}
                        className={`px-3 py-1 rounded-full text-xs border transition-colors ${
                          selectedTags.includes(tag)
                            ? "bg-black text-white border-black"
                            : "bg-white text-gray-700 border-gray-300 hover:border-black"
                        }`}
                      >
                        {tag}
                      </button>
                    ))}
                  </div>
                  {selectedTags.length > 0 && (
                    <button
                      onClick={() => setSelectedTags([])}
                      className="text-xs text-gray-600 hover:text-black mt-2"
                    >
                      クリア
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-3 text-sm text-gray-600">
                {filteredSessions.length} 件の練習履歴
              </div>
            </div>

            {/* 履歴リスト */}
            <div className="space-y-4">
              {filteredSessions.map((session, index) => {
                const userAnswers = session.messages.filter(
                  (m) => m.role === "user"
                );
                const avgLength = Math.round(
                  userAnswers.reduce((sum, a) => sum + a.content.length, 0) /
                    userAnswers.length
                );

                // Phase進捗を計算
                const completedPhases = new Set(
                  session.messages
                    .filter((m) => m.role === "user")
                    .map((m) => m.phase)
                );
                const phaseProgress = completedPhases.size;

                return (
                  <div
                    key={session.id}
                    className="border rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h2 className="text-lg font-bold">
                            {session.companyName || "面接練習"}
                          </h2>
                          {session.isCompleted ? (
                            <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs rounded">
                              完了
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 bg-yellow-100 text-yellow-800 text-xs rounded">
                              途中
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-gray-600">
                          {formatDate(session.startedAt)}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleViewFeedback(session.id)}
                          className="text-sm text-blue-600 hover:underline"
                        >
                          詳細を見る
                        </button>
                        <button
                          onClick={() => handleDelete(session.id)}
                          className="text-sm text-red-600 hover:underline"
                        >
                          削除
                        </button>
                      </div>
                    </div>

                    {/* テーマタグ表示 */}
                    {session.themeTags.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {session.themeTags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-xs"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* 統計情報 */}
                    <div className="grid grid-cols-4 gap-3 mb-4">
                      <div className="bg-gray-50 p-3 rounded-md text-center">
                        <p className="text-xs text-gray-600 mb-1">Phase進捗</p>
                        <p className="text-lg font-bold">
                          {phaseProgress}/6
                        </p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-md text-center">
                        <p className="text-xs text-gray-600 mb-1">質問数</p>
                        <p className="text-lg font-bold">
                          {
                            session.messages.filter(
                              (m) => m.role === "interviewer"
                            ).length
                          }
                        </p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-md text-center">
                        <p className="text-xs text-gray-600 mb-1">回答数</p>
                        <p className="text-lg font-bold">{userAnswers.length}</p>
                      </div>
                      <div className="bg-gray-50 p-3 rounded-md text-center">
                        <p className="text-xs text-gray-600 mb-1">平均文字数</p>
                        <p className="text-lg font-bold">{avgLength}</p>
                      </div>
                    </div>

                    {/* Phase進捗バー */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs text-gray-600">Phase進捗</p>
                        <p className="text-xs text-gray-600">
                          Phase {session.currentPhase}:{" "}
                          {INTERVIEW_PHASES[session.currentPhase].name}
                        </p>
                      </div>
                      <div className="flex gap-1">
                        {([0, 1, 2, 3, 4, 5] as const).map((phase) => (
                          <div
                            key={phase}
                            className={`flex-1 h-2 rounded-full ${
                              completedPhases.has(phase as InterviewPhase)
                                ? "bg-green-500"
                                : "bg-gray-200"
                            }`}
                          />
                        ))}
                      </div>
                    </div>

                    {/* ガクチカプレビュー */}
                    <div className="bg-gray-50 p-3 rounded-md">
                      <p className="text-xs text-gray-600 mb-1">
                        使用したガクチカ
                      </p>
                      <p className="text-sm line-clamp-2">
                        {session.esContent}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        <div className="mt-8 flex gap-3">
          <Link
            href="/es-input"
            className="bg-black text-white px-6 py-3 rounded-md hover:bg-gray-800"
          >
            新しい練習を始める
          </Link>
          <Link href="/" className="border px-6 py-3 rounded-md hover:bg-gray-50">
            トップに戻る
          </Link>
        </div>
      </div>
    </main>
  );
}
