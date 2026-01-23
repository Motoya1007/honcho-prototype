/**
 * MVP Data Types
 * すべてのエンティティと型定義を集約
 */

// ==================== Entity 1: User ====================
// 次フェーズ用（現在は未使用）
export type User = {
  id: string;
  createdAt: string;
};

// ==================== Entity 2: ES_Document ====================
export type ESDocument = {
  id: string;
  userId?: string; // 次フェーズで使用
  content: string; // ガクチカ本文
  companyName?: string; // 企業名（任意）
  themeTags: string[]; // 役割・テーマタグ（例: "リーダーシップ", "問題解決"）
  createdAt: string; // ISO 8601形式
  updatedAt: string; // ISO 8601形式
};

// ==================== Entity 3: Interview_Session ====================

/**
 * 面接のPhase
 * 0: 概要確認 - ガクチカの全体像を把握
 * 1: 動機深掘り - なぜその活動に取り組んだか
 * 2: 行動詳細 - 具体的にどう行動したか
 * 3: 判断・工夫 - なぜその方法を選んだか
 * 4: 結果・成果 - どんな成果が出たか
 * 5: 学び・今後 - 何を学び、どう活かすか
 */
export type InterviewPhase = 0 | 1 | 2 | 3 | 4 | 5;

export type Message = {
  role: "interviewer" | "user";
  content: string;
  phase: InterviewPhase; // どのPhaseの質問・回答か
  timestamp: string; // ISO 8601形式
  isFollowUp?: boolean; // 具体化を促す質問かどうか
};

export type InterviewSession = {
  id: string;
  esDocumentId: string; // 関連するES_DocumentのID
  esContent: string; // 面接時のES内容のスナップショット（ES削除時も保持）
  companyName?: string; // 企業名のスナップショット
  themeTags: string[]; // テーマタグのスナップショット
  messages: Message[]; // 質問と回答の履歴
  currentPhase: InterviewPhase; // 現在進行中のPhase
  isCompleted: boolean; // 面接完了フラグ
  startedAt: string; // ISO 8601形式
  completedAt?: string; // ISO 8601形式（完了時のみ）
};

// ==================== Entity 4: Honcho_Profile ====================
// 次フェーズ用（データ構造のみ準備）

export type HonchoMemory = {
  key: string; // 記憶のキー（例: "speaking_pattern_conclusion_delay"）
  value: string; // 記憶の内容（例: "結論を先に述べる傾向が弱い"）
  category: "strength" | "weakness" | "pattern" | "preference"; // カテゴリ
  confidence: number; // 信頼度 0-1（AI推定の確信度）
  extractedAt: string; // ISO 8601形式
};

export type HonchoProfile = {
  userId?: string; // 次フェーズで使用
  interviewPersona: string; // Interview Persona（200-300文字の要約）
  speakingPatterns: string[]; // 話し方の癖（例: ["結論が遅い", "抽象語が多い"]）
  strengthTypes: string[]; // 強みの型（例: ["リーダーシップ", "調整力"]）
  japaneseFeatures: string[]; // 日本語の特徴（例: ["敬語の使い分けが自然", "主語の省略が多い"]）
  previousWeakPoint?: string; // 前回の弱点（1つ）
  improvementFromPrevious?: string; // 前回から改善した点（1つ）
  totalSessions: number; // 練習回数
  memories?: HonchoMemory[]; // 詳細な記憶（次フェーズで使用）
  lastUpdatedAt: string; // ISO 8601形式
};

// ==================== Feedback Types ====================

export type FeedbackPoint = {
  title: string; // タイトル（例: "具体的な数字を使えている"）
  description: string; // 説明（例: "参加者数や期間など、定量的な情報が含まれており..."）
};

export type ConsistencyCheck = {
  isConsistent: boolean; // ES内容と面接回答が一貫しているか
  issues?: string[]; // 一貫性の問題（例: ["ESでは30名と記載だが、面接では20名と回答"]）
};

export type Feedback = {
  sessionId: string; // 関連するInterviewSessionのID
  strengths: FeedbackPoint[]; // 良かった点（1-2個）
  improvements: FeedbackPoint[]; // 改善ポイント（1-2個）
  predictedQuestions: string[]; // 次に聞かれそうな質問（1-2個）
  consistencyCheck: ConsistencyCheck; // 一貫性チェック結果
  generatedAt: string; // ISO 8601形式
};

// ==================== Utility Types ====================

/**
 * Phase情報（定数として使用）
 */
export const INTERVIEW_PHASES = {
  0: { name: "概要確認", description: "ガクチカの全体像を把握" },
  1: { name: "動機深掘り", description: "なぜその活動に取り組んだか" },
  2: { name: "行動詳細", description: "具体的にどう行動したか" },
  3: { name: "判断・工夫", description: "なぜその方法を選んだか" },
  4: { name: "結果・成果", description: "どんな成果が出たか" },
  5: { name: "学び・今後", description: "何を学び、どう活かすか" },
} as const;

/**
 * テーマタグのプリセット
 */
export const PRESET_THEME_TAGS = [
  "リーダーシップ",
  "チームワーク",
  "問題解決",
  "挑戦",
  "創造性",
  "継続力",
  "コミュニケーション",
  "分析力",
  "企画力",
  "実行力",
] as const;

/**
 * Filter用の型
 */
export type ESDocumentFilter = {
  companyName?: string;
  themeTags?: string[];
};

export type InterviewSessionFilter = {
  esDocumentId?: string;
  companyName?: string;
  themeTags?: string[];
  startDate?: string; // ISO 8601形式
  endDate?: string; // ISO 8601形式
  isCompleted?: boolean;
};
