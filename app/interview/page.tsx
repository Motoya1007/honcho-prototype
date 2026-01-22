"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import type { InterviewSession, Message, InterviewPhase } from "../lib/types";
import { INTERVIEW_PHASES } from "../lib/types";
import {
  getCurrentESId,
  getESDocumentById,
  saveInterviewSession,
  setCurrentSessionId,
} from "../lib/storage";
import {
  generateQuestionForPhase,
  isAbstractAnswer,
  generateFollowUpQuestion,
  getQuestionsPerPhase,
  getNextPhase,
} from "../lib/questionGenerator";

// IDを生成
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

export default function InterviewPage() {
  const router = useRouter();
  const [session, setSession] = useState<InterviewSession | null>(null);
  const [currentAnswer, setCurrentAnswer] = useState("");
  const [phaseQuestionCount, setPhaseQuestionCount] = useState(0); // 現在のPhaseで何問目か
  const [isThinking, setIsThinking] = useState(false); // 考える時間モード

  useEffect(() => {
    // ESDocumentを取得
    const esId = getCurrentESId();
    if (!esId) {
      alert("ガクチカが入力されていません");
      router.push("/es-input");
      return;
    }

    const esDocument = getESDocumentById(esId);
    if (!esDocument) {
      alert("ガクチカが見つかりません");
      router.push("/es-input");
      return;
    }

    // 新しいInterviewSessionを作成
    const now = new Date().toISOString();
    const initialPhase: InterviewPhase = 0;
    const firstQuestion = generateQuestionForPhase(initialPhase, esDocument.content, []);

    const newSession: InterviewSession = {
      id: generateId(),
      esDocumentId: esDocument.id,
      esContent: esDocument.content,
      companyName: esDocument.companyName,
      themeTags: esDocument.themeTags,
      messages: [
        {
          role: "interviewer",
          content: firstQuestion,
          phase: initialPhase,
          timestamp: now,
          isFollowUp: false,
        },
      ],
      currentPhase: initialPhase,
      isCompleted: false,
      startedAt: now,
    };

    setSession(newSession);
    setPhaseQuestionCount(1);
  }, [router]);

  const handleSubmitAnswer = (e: React.FormEvent) => {
    e.preventDefault();

    if (!session) return;

    if (currentAnswer.trim().length < 10) {
      alert("回答を10文字以上入力してください");
      return;
    }

    const now = new Date().toISOString();
    const userMessage: Message = {
      role: "user",
      content: currentAnswer,
      phase: session.currentPhase,
      timestamp: now,
      isFollowUp: false,
    };

    let newMessages = [...session.messages, userMessage];

    // 抽象的な回答かチェック
    const isAbstract = isAbstractAnswer(currentAnswer);
    const questionsPerPhase = getQuestionsPerPhase(session.currentPhase);

    let nextPhase = session.currentPhase;
    let nextQuestionCount = phaseQuestionCount;

    if (isAbstract && phaseQuestionCount < questionsPerPhase) {
      // フォローアップ質問を挿入
      const lastInterviewerMessage = session.messages
        .filter((m) => m.role === "interviewer")
        .pop();
      const followUpQuestion = generateFollowUpQuestion(
        lastInterviewerMessage?.content || "",
        currentAnswer
      );

      newMessages.push({
        role: "interviewer",
        content: followUpQuestion,
        phase: session.currentPhase,
        timestamp: now,
        isFollowUp: true,
      });

      nextQuestionCount++;
    } else if (phaseQuestionCount >= questionsPerPhase) {
      // Phase完了、次のPhaseへ
      const next = getNextPhase(session.currentPhase);
      if (next !== null) {
        nextPhase = next;
        nextQuestionCount = 1;

        const nextQuestion = generateQuestionForPhase(
          nextPhase,
          session.esContent,
          newMessages
        );

        newMessages.push({
          role: "interviewer",
          content: nextQuestion,
          phase: nextPhase,
          timestamp: now,
          isFollowUp: false,
        });
      }
    } else {
      // 同じPhaseで次の質問
      nextQuestionCount++;

      const nextQuestion = generateQuestionForPhase(
        session.currentPhase,
        session.esContent,
        newMessages
      );

      newMessages.push({
        role: "interviewer",
        content: nextQuestion,
        phase: session.currentPhase,
        timestamp: now,
        isFollowUp: false,
      });
    }

    const updatedSession: InterviewSession = {
      ...session,
      messages: newMessages,
      currentPhase: nextPhase,
    };

    setSession(updatedSession);
    setPhaseQuestionCount(nextQuestionCount);
    setCurrentAnswer("");
  };

  const handleThinkingTime = () => {
    setIsThinking(true);
    setTimeout(() => {
      setIsThinking(false);
    }, 10000); // 10秒
  };

  const handleFinishInterview = () => {
    if (!session) return;

    const completedSession: InterviewSession = {
      ...session,
      isCompleted: true,
      completedAt: new Date().toISOString(),
    };

    saveInterviewSession(completedSession);
    setCurrentSessionId(completedSession.id);

    router.push("/feedback");
  };

  if (!session) {
    return (
      <main className="min-h-screen p-8 flex items-center justify-center">
        <p>読み込み中...</p>
      </main>
    );
  }

  const isInterviewComplete = session.currentPhase === 5 && phaseQuestionCount >= getQuestionsPerPhase(5);
  const lastMessage = session.messages[session.messages.length - 1];
  const isWaitingForAnswer = lastMessage?.role === "interviewer";

  return (
    <main className="min-h-screen p-8">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <h1 className="text-2xl font-bold">ガクチカ深掘り面接（練習）</h1>
            {isInterviewComplete && (
              <button
                onClick={handleFinishInterview}
                className="bg-black text-white px-4 py-2 rounded-md text-sm hover:bg-gray-800"
              >
                面接を終了してフィードバックを見る
              </button>
            )}
          </div>
          <p className="text-sm text-gray-600">
            所要時間：約10分
          </p>
        </div>

        {/* Phase進捗表示 */}
        <div className="mb-8 bg-white border rounded-lg p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-medium text-sm text-gray-600">面接の進捗</h2>
            <span className="text-sm text-gray-600">
              Phase {session.currentPhase + 1} / 6
            </span>
          </div>

          {/* プログレスバー */}
          <div className="flex gap-1 mb-3">
            {[0, 1, 2, 3, 4, 5].map((phase) => (
              <div
                key={phase}
                className={`flex-1 h-2 rounded-full ${
                  phase < session.currentPhase
                    ? "bg-green-500"
                    : phase === session.currentPhase
                    ? "bg-blue-500"
                    : "bg-gray-200"
                }`}
              />
            ))}
          </div>

          {/* 現在のPhase情報 */}
          <div className="bg-blue-50 border border-blue-200 p-3 rounded-md">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium text-blue-900">
                Phase {session.currentPhase}: {INTERVIEW_PHASES[session.currentPhase].name}
              </span>
              <span className="text-xs text-blue-700">
                ({phaseQuestionCount} / {getQuestionsPerPhase(session.currentPhase)} 問目)
              </span>
            </div>
            <p className="text-sm text-blue-700">
              {INTERVIEW_PHASES[session.currentPhase].description}
            </p>
          </div>
        </div>

        {/* 会話履歴 */}
        <div className="space-y-4 mb-8">
          {session.messages.map((message, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg ${
                message.role === "interviewer"
                  ? "bg-gray-100"
                  : "bg-blue-50 ml-8"
              }`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-gray-600">
                    {message.role === "interviewer" ? "面接官" : "あなた"}
                  </span>
                  {message.isFollowUp && (
                    <span className="text-xs bg-yellow-200 text-yellow-800 px-2 py-0.5 rounded">
                      具体化質問
                    </span>
                  )}
                </div>
                <span className="text-xs text-gray-500">
                  Phase {message.phase}
                </span>
              </div>
              <div className="whitespace-pre-wrap">{message.content}</div>
            </div>
          ))}
        </div>

        {/* 回答入力フォーム */}
        {isWaitingForAnswer && !isInterviewComplete && (
          <form onSubmit={handleSubmitAnswer} className="space-y-4">
            <div>
              <label htmlFor="answer" className="block font-medium mb-2">
                あなたの回答
              </label>
              <textarea
                id="answer"
                value={currentAnswer}
                onChange={(e) => setCurrentAnswer(e.target.value)}
                className="w-full h-32 p-4 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-black"
                placeholder="声に出して答えるつもりで、文章にしてください。
（音声入力は今後対応予定）"
                autoFocus
              />
              <p className="text-sm text-gray-500 mt-2">
                {currentAnswer.length} 文字 / 最低 10 文字
              </p>
            </div>

            {/* ヒント */}
            <div className="bg-gray-50 p-3 rounded-md text-sm text-gray-700">
              <p className="mb-1">
                💡 結論→理由→具体例の順に話すと伝わりやすいです。
              </p>
              <p>
                数字（期間・人数・成果）があると説得力が増します。
              </p>
            </div>

            <div className="flex gap-3">
              <button
                type="submit"
                disabled={currentAnswer.trim().length < 10 || isThinking}
                className={`px-6 py-3 rounded-md transition-colors ${
                  currentAnswer.trim().length >= 10 && !isThinking
                    ? "bg-black text-white hover:bg-gray-800"
                    : "bg-gray-300 text-gray-500 cursor-not-allowed"
                }`}
              >
                回答を送信
              </button>
              <button
                type="button"
                onClick={handleThinkingTime}
                disabled={isThinking}
                className="border px-4 py-3 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isThinking ? "考え中... (10秒)" : "考える時間がほしい"}
              </button>
            </div>
          </form>
        )}

        {/* 面接終了後の案内 */}
        {isInterviewComplete && (
          <div className="bg-green-50 border border-green-200 p-4 rounded-md">
            <h3 className="font-medium text-green-800 mb-2">
              お疲れさまでした
            </h3>
            <p className="text-sm text-green-700 mb-3">
              すべての質問に回答しました。本番前に"詰まりポイント"を確認しましょう。
            </p>
            <button
              onClick={handleFinishInterview}
              className="bg-green-700 text-white px-4 py-2 rounded-md text-sm hover:bg-green-800"
            >
              フィードバックを見る
            </button>
          </div>
        )}
      </div>
    </main>
  );
}
