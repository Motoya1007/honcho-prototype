/**
 * 面接質問生成ロジック
 * Phase 0-5に沿った構造化された質問を生成
 * 次フェーズでAI接続時に関数の内部実装だけ変更すればよい設計
 */

import type { InterviewPhase, Message } from "./types";
import { INTERVIEW_PHASES } from "./types";

// ==================== Phase別質問パターン ====================

/**
 * Phase 0: 概要確認
 */
const PHASE_0_QUESTIONS = [
  "まず、そのガクチカについて簡単に教えてください。",
  "その活動について、概要を教えていただけますか？",
  "どのような活動に取り組まれたのか、お聞かせください。",
];

/**
 * Phase 1: 動機深掘り
 */
const PHASE_1_QUESTIONS = [
  "なぜその活動に取り組もうと思ったのですか？",
  "その活動を始めたきっかけを教えてください。",
  "なぜその活動に興味を持ったのでしょうか？",
  "その活動に取り組む動機は何でしたか？",
];

/**
 * Phase 2: 行動詳細
 */
const PHASE_2_QUESTIONS = [
  "具体的にどのような行動を取りましたか？",
  "その活動で、あなたは何をしましたか？",
  "どのように取り組みを進めていったのか教えてください。",
  "実際にどんな活動をされたのか、詳しく聞かせてください。",
];

/**
 * Phase 3: 判断・工夫
 */
const PHASE_3_QUESTIONS = [
  "その方法を選んだ理由は何ですか？",
  "どんな工夫をしましたか？",
  "困難な状況で、どのような判断をしましたか？",
  "その活動で最も工夫した点は何ですか？",
  "なぜそのアプローチを取ったのでしょうか？",
];

/**
 * Phase 4: 結果・成果
 */
const PHASE_4_QUESTIONS = [
  "その結果、どのような成果が出ましたか？",
  "取り組みの成果を教えてください。",
  "その活動で達成できたことは何ですか？",
  "どんな変化や成果がありましたか？",
];

/**
 * Phase 5: 学び・今後
 */
const PHASE_5_QUESTIONS = [
  "その経験から何を学びましたか？",
  "その活動を通じて得たものは何ですか？",
  "その学びを今後どのように活かしたいと思いますか？",
  "その経験から得た教訓を、どう仕事に活かせると考えていますか？",
];

/**
 * Phase別の質問パターンをまとめた配列
 */
const QUESTION_PATTERNS: Record<InterviewPhase, string[]> = {
  0: PHASE_0_QUESTIONS,
  1: PHASE_1_QUESTIONS,
  2: PHASE_2_QUESTIONS,
  3: PHASE_3_QUESTIONS,
  4: PHASE_4_QUESTIONS,
  5: PHASE_5_QUESTIONS,
};

// ==================== フォローアップ質問パターン ====================

const FOLLOW_UP_TEMPLATES = [
  "もう少し具体的に教えていただけますか？",
  "その点について、もう少し詳しく聞かせてください。",
  "具体的な数字やエピソードはありますか？",
  "その時の状況をもう少し詳しく教えてください。",
  "なぜそう思ったのか、もう少し掘り下げて教えてください。",
];

// ==================== 質問生成関数 ====================

/**
 * ランダムに配列から要素を選択
 */
function randomChoice<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)];
}

/**
 * Phase別の質問を生成
 * @param phase 現在のPhase
 * @param esContent ガクチカ本文（将来的にAI接続時に使用）
 * @param previousAnswers 過去の回答（将来的にAI接続時に使用）
 * @returns 質問文字列
 */
export function generateQuestionForPhase(
  phase: InterviewPhase,
  esContent: string,
  previousAnswers: Message[]
): string {
  // ダミー実装: Phase別の質問パターンからランダムに選択
  const patterns = QUESTION_PATTERNS[phase];
  return randomChoice(patterns);

  // 次フェーズ（AI接続時）の実装例:
  // return await callAI({
  //   phase,
  //   esContent,
  //   previousAnswers,
  //   instruction: INTERVIEW_PHASES[phase].description
  // });
}

/**
 * 各Phaseで何問質問するかを決定
 * @param phase 現在のPhase
 * @returns 質問数
 */
export function getQuestionsPerPhase(phase: InterviewPhase): number {
  // Phase 0は1問、Phase 1-4は2問、Phase 5は1問
  if (phase === 0 || phase === 5) {
    return 1;
  }
  return 2;
}

/**
 * 抽象的な回答を検知（ダミーロジック）
 * @param answer ユーザーの回答
 * @returns 抽象的な回答かどうか
 */
export function isAbstractAnswer(answer: string): boolean {
  // ダミー実装: 簡易的なルールベース検知

  // 1. 文字数が少ない（80文字未満）
  if (answer.length < 80) {
    return true;
  }

  // 2. 具体的な数字がない
  const hasNumber = /\d+/.test(answer);
  if (!hasNumber) {
    return true;
  }

  // 3. 抽象的なキーワードが多い
  const abstractKeywords = [
    "頑張りました",
    "努力しました",
    "工夫しました",
    "色々",
    "いろいろ",
    "たくさん",
    "様々",
    "さまざま",
    "etc",
    "など",
  ];
  const abstractCount = abstractKeywords.filter((keyword) =>
    answer.includes(keyword)
  ).length;
  if (abstractCount >= 3) {
    return true;
  }

  // 4. 具体的なキーワードがある場合は具体的と判断
  const concreteKeywords = [
    "例えば",
    "具体的には",
    "実際に",
    "その結果",
    "その際",
    "当時",
  ];
  const hasConcreteKeyword = concreteKeywords.some((keyword) =>
    answer.includes(keyword)
  );
  if (hasConcreteKeyword) {
    return false;
  }

  // デフォルトは具体的と判断（厳しすぎないように）
  return false;

  // 次フェーズ（AI接続時）の実装例:
  // return await callAI({
  //   answer,
  //   instruction: "この回答は抽象的ですか？具体的ですか？"
  // }) === "abstract";
}

/**
 * 具体化を促すフォローアップ質問を生成
 * @param originalQuestion 元の質問
 * @param answer ユーザーの回答
 * @returns フォローアップ質問
 */
export function generateFollowUpQuestion(
  originalQuestion: string,
  answer: string
): string {
  // ダミー実装: テンプレートからランダムに選択
  return randomChoice(FOLLOW_UP_TEMPLATES);

  // 次フェーズ（AI接続時）の実装例:
  // return await callAI({
  //   originalQuestion,
  //   answer,
  //   instruction: "この回答に対して、具体化を促すフォローアップ質問を生成してください"
  // });
}

// ==================== ユーティリティ ====================

/**
 * Phaseの情報を取得
 */
export function getPhaseInfo(phase: InterviewPhase) {
  return INTERVIEW_PHASES[phase];
}

/**
 * 次のPhaseを取得
 */
export function getNextPhase(
  currentPhase: InterviewPhase
): InterviewPhase | null {
  if (currentPhase === 5) return null;
  return (currentPhase + 1) as InterviewPhase;
}

/**
 * 面接が完了したかどうか
 */
export function isInterviewCompleted(currentPhase: InterviewPhase): boolean {
  return currentPhase === 5;
}
