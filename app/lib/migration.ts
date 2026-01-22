/**
 * データ移行ロジック
 * 旧形式（esContent, lastInterview）から新形式（ESDocument, InterviewSession）への変換
 */

import type { ESDocument, InterviewSession, Message } from "./types";
import {
  saveESDocument,
  saveInterviewSession,
  getAllESDocuments,
  getAllInterviewSessions,
} from "./storage";

// 旧形式のデータ型
type OldInterviewData = {
  esContent: string;
  messages: Array<{
    role: "interviewer" | "user";
    content: string;
  }>;
  timestamp: string;
};

const OLD_KEYS = {
  ES_CONTENT: "esContent",
  LAST_INTERVIEW: "lastInterview",
  BACKUP_PREFIX: "backup_", // バックアップ用のプレフィックス
} as const;

/**
 * IDを生成（UUID v4の簡易版）
 */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

/**
 * 旧形式のデータが存在するかチェック
 */
function hasOldData(): boolean {
  if (typeof window === "undefined") return false;

  const oldES = window.localStorage.getItem(OLD_KEYS.ES_CONTENT);
  const oldInterview = window.localStorage.getItem(OLD_KEYS.LAST_INTERVIEW);

  return !!(oldES || oldInterview);
}

/**
 * 新形式のデータが既に存在するかチェック
 */
function hasNewData(): boolean {
  const esDocuments = getAllESDocuments();
  const sessions = getAllInterviewSessions();

  return esDocuments.length > 0 || sessions.length > 0;
}

/**
 * 旧データをバックアップ
 */
function backupOldData(): void {
  if (typeof window === "undefined") return;

  const oldES = window.localStorage.getItem(OLD_KEYS.ES_CONTENT);
  const oldInterview = window.localStorage.getItem(OLD_KEYS.LAST_INTERVIEW);

  if (oldES) {
    window.localStorage.setItem(
      `${OLD_KEYS.BACKUP_PREFIX}${OLD_KEYS.ES_CONTENT}`,
      oldES
    );
  }

  if (oldInterview) {
    window.localStorage.setItem(
      `${OLD_KEYS.BACKUP_PREFIX}${OLD_KEYS.LAST_INTERVIEW}`,
      oldInterview
    );
  }

  console.log("[Migration] Old data backed up");
}

/**
 * 旧形式のESを新形式に変換
 */
function migrateESContent(esContent: string): ESDocument {
  const now = new Date().toISOString();

  return {
    id: generateId(),
    content: esContent,
    themeTags: [], // 旧データにはタグ情報がないので空配列
    createdAt: now,
    updatedAt: now,
  };
}

/**
 * 旧形式の面接データを新形式に変換
 */
function migrateInterviewData(
  oldData: OldInterviewData,
  esDocumentId: string
): InterviewSession {
  // 旧形式のメッセージを新形式に変換
  const messages: Message[] = oldData.messages.map((msg, index) => ({
    role: msg.role,
    content: msg.content,
    phase: Math.min(Math.floor(index / 2), 5) as 0 | 1 | 2 | 3 | 4 | 5, // 2問ごとにPhaseを進める（推定）
    timestamp: new Date(oldData.timestamp).toISOString(),
    isFollowUp: false,
  }));

  // 最後のPhaseを特定
  const userMessages = messages.filter((m) => m.role === "user");
  const lastPhase =
    userMessages.length > 0
      ? userMessages[userMessages.length - 1].phase
      : 0;

  // 面接が完了しているかどうか（6問以上回答していれば完了とみなす）
  const isCompleted = userMessages.length >= 6;

  return {
    id: generateId(),
    esDocumentId,
    esContent: oldData.esContent,
    themeTags: [], // 旧データにはタグ情報がないので空配列
    messages,
    currentPhase: lastPhase,
    isCompleted,
    startedAt: new Date(oldData.timestamp).toISOString(),
    completedAt: isCompleted ? new Date(oldData.timestamp).toISOString() : undefined,
  };
}

/**
 * マイグレーションを実行
 */
export function migrateOldData(): boolean {
  if (typeof window === "undefined") {
    console.log("[Migration] Skipped: not in browser environment");
    return false;
  }

  // 新形式のデータが既に存在する場合はスキップ
  if (hasNewData()) {
    console.log("[Migration] Skipped: new data already exists");
    return false;
  }

  // 旧形式のデータがない場合はスキップ
  if (!hasOldData()) {
    console.log("[Migration] Skipped: no old data found");
    return false;
  }

  console.log("[Migration] Starting migration...");

  try {
    // バックアップを作成
    backupOldData();

    // ESデータの移行
    const oldES = window.localStorage.getItem(OLD_KEYS.ES_CONTENT);
    let esDocument: ESDocument | null = null;

    if (oldES) {
      esDocument = migrateESContent(oldES);
      saveESDocument(esDocument);
      console.log("[Migration] ES document migrated:", esDocument.id);
    }

    // 面接データの移行
    const oldInterviewStr = window.localStorage.getItem(
      OLD_KEYS.LAST_INTERVIEW
    );

    if (oldInterviewStr && esDocument) {
      try {
        const oldInterview: OldInterviewData = JSON.parse(oldInterviewStr);
        const session = migrateInterviewData(oldInterview, esDocument.id);
        saveInterviewSession(session);
        console.log("[Migration] Interview session migrated:", session.id);
      } catch (error) {
        console.error("[Migration] Failed to parse old interview data:", error);
      }
    }

    // 旧データを削除（バックアップは残す）
    window.localStorage.removeItem(OLD_KEYS.ES_CONTENT);
    window.localStorage.removeItem(OLD_KEYS.LAST_INTERVIEW);

    console.log("[Migration] Migration completed successfully");
    return true;
  } catch (error) {
    console.error("[Migration] Migration failed:", error);
    return false;
  }
}

/**
 * バックアップデータを復元（ロールバック）
 */
export function rollbackMigration(): void {
  if (typeof window === "undefined") return;

  const backupES = window.localStorage.getItem(
    `${OLD_KEYS.BACKUP_PREFIX}${OLD_KEYS.ES_CONTENT}`
  );
  const backupInterview = window.localStorage.getItem(
    `${OLD_KEYS.BACKUP_PREFIX}${OLD_KEYS.LAST_INTERVIEW}`
  );

  if (backupES) {
    window.localStorage.setItem(OLD_KEYS.ES_CONTENT, backupES);
  }

  if (backupInterview) {
    window.localStorage.setItem(OLD_KEYS.LAST_INTERVIEW, backupInterview);
  }

  console.log("[Migration] Rollback completed");
}

/**
 * バックアップデータを削除
 */
export function clearBackup(): void {
  if (typeof window === "undefined") return;

  window.localStorage.removeItem(
    `${OLD_KEYS.BACKUP_PREFIX}${OLD_KEYS.ES_CONTENT}`
  );
  window.localStorage.removeItem(
    `${OLD_KEYS.BACKUP_PREFIX}${OLD_KEYS.LAST_INTERVIEW}`
  );

  console.log("[Migration] Backup data cleared");
}
