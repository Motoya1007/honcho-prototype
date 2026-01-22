/**
 * localStorage操作ユーティリティ
 * 型安全なデータ保存・読み込みを提供
 * 次フェーズでバックエンド接続時に、このファイルのみ差し替えればよい設計
 */

import type {
  ESDocument,
  InterviewSession,
  HonchoProfile,
  ESDocumentFilter,
  InterviewSessionFilter,
} from "./types";

// ==================== localStorage Keys ====================
const STORAGE_KEYS = {
  ES_DOCUMENTS: "es_documents",
  INTERVIEW_SESSIONS: "interview_sessions",
  CURRENT_ES_ID: "current_es_id",
  CURRENT_SESSION_ID: "current_session_id",
  HONCHO_PROFILE: "honcho_profile", // 次フェーズ用
} as const;

// ==================== Utility Functions ====================

/**
 * localStorageから型安全にデータを読み込む
 */
function getFromStorage<T>(key: string): T | null {
  if (typeof window === "undefined") return null;

  try {
    const item = window.localStorage.getItem(key);
    if (!item) return null;
    return JSON.parse(item) as T;
  } catch (error) {
    console.error(`Failed to get ${key} from localStorage:`, error);
    return null;
  }
}

/**
 * localStorageに型安全にデータを保存
 */
function setToStorage<T>(key: string, value: T): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error(`Failed to set ${key} to localStorage:`, error);
  }
}

/**
 * localStorageからキーを削除
 */
function removeFromStorage(key: string): void {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(key);
  } catch (error) {
    console.error(`Failed to remove ${key} from localStorage:`, error);
  }
}

// ==================== ES_Document操作 ====================

/**
 * ES_Documentを保存
 */
export function saveESDocument(doc: ESDocument): void {
  const docs = getAllESDocuments();
  const existingIndex = docs.findIndex((d) => d.id === doc.id);

  if (existingIndex >= 0) {
    // 既存のドキュメントを更新
    docs[existingIndex] = doc;
  } else {
    // 新しいドキュメントを追加
    docs.push(doc);
  }

  setToStorage(STORAGE_KEYS.ES_DOCUMENTS, docs);
}

/**
 * すべてのES_Documentを取得
 */
export function getAllESDocuments(): ESDocument[] {
  return getFromStorage<ESDocument[]>(STORAGE_KEYS.ES_DOCUMENTS) || [];
}

/**
 * IDでES_Documentを取得
 */
export function getESDocumentById(id: string): ESDocument | null {
  const docs = getAllESDocuments();
  return docs.find((d) => d.id === id) || null;
}

/**
 * ES_Documentを削除
 */
export function deleteESDocument(id: string): void {
  const docs = getAllESDocuments();
  const filtered = docs.filter((d) => d.id !== id);
  setToStorage(STORAGE_KEYS.ES_DOCUMENTS, filtered);
}

/**
 * ES_Documentをフィルタリング
 */
export function filterESDocuments(filters: ESDocumentFilter): ESDocument[] {
  let docs = getAllESDocuments();

  if (filters.companyName) {
    docs = docs.filter(
      (d) =>
        d.companyName &&
        d.companyName.toLowerCase().includes(filters.companyName!.toLowerCase())
    );
  }

  if (filters.themeTags && filters.themeTags.length > 0) {
    docs = docs.filter((d) =>
      filters.themeTags!.some((tag) => d.themeTags.includes(tag))
    );
  }

  return docs;
}

// ==================== InterviewSession操作 ====================

/**
 * InterviewSessionを保存
 */
export function saveInterviewSession(session: InterviewSession): void {
  const sessions = getAllInterviewSessions();
  const existingIndex = sessions.findIndex((s) => s.id === session.id);

  if (existingIndex >= 0) {
    // 既存のセッションを更新
    sessions[existingIndex] = session;
  } else {
    // 新しいセッションを追加
    sessions.push(session);
  }

  setToStorage(STORAGE_KEYS.INTERVIEW_SESSIONS, sessions);
}

/**
 * すべてのInterviewSessionを取得（最新順）
 */
export function getAllInterviewSessions(): InterviewSession[] {
  const sessions =
    getFromStorage<InterviewSession[]>(STORAGE_KEYS.INTERVIEW_SESSIONS) || [];
  // 最新順にソート
  return sessions.sort(
    (a, b) =>
      new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
  );
}

/**
 * IDでInterviewSessionを取得
 */
export function getInterviewSessionById(id: string): InterviewSession | null {
  const sessions = getAllInterviewSessions();
  return sessions.find((s) => s.id === id) || null;
}

/**
 * ES_Document IDでInterviewSessionsを取得
 */
export function getSessionsByESId(esId: string): InterviewSession[] {
  const sessions = getAllInterviewSessions();
  return sessions.filter((s) => s.esDocumentId === esId);
}

/**
 * InterviewSessionを削除
 */
export function deleteInterviewSession(id: string): void {
  const sessions = getAllInterviewSessions();
  const filtered = sessions.filter((s) => s.id !== id);
  setToStorage(STORAGE_KEYS.INTERVIEW_SESSIONS, filtered);
}

/**
 * InterviewSessionsをフィルタリング
 */
export function filterInterviewSessions(
  filters: InterviewSessionFilter
): InterviewSession[] {
  let sessions = getAllInterviewSessions();

  if (filters.esDocumentId) {
    sessions = sessions.filter((s) => s.esDocumentId === filters.esDocumentId);
  }

  if (filters.companyName) {
    sessions = sessions.filter(
      (s) =>
        s.companyName &&
        s.companyName
          .toLowerCase()
          .includes(filters.companyName!.toLowerCase())
    );
  }

  if (filters.themeTags && filters.themeTags.length > 0) {
    sessions = sessions.filter((s) =>
      filters.themeTags!.some((tag) => s.themeTags.includes(tag))
    );
  }

  if (filters.startDate) {
    const startDate = new Date(filters.startDate).getTime();
    sessions = sessions.filter(
      (s) => new Date(s.startedAt).getTime() >= startDate
    );
  }

  if (filters.endDate) {
    const endDate = new Date(filters.endDate).getTime();
    sessions = sessions.filter(
      (s) => new Date(s.startedAt).getTime() <= endDate
    );
  }

  if (filters.isCompleted !== undefined) {
    sessions = sessions.filter((s) => s.isCompleted === filters.isCompleted);
  }

  return sessions;
}

// ==================== Current ID管理 ====================

/**
 * 現在のES IDを保存
 */
export function setCurrentESId(id: string): void {
  setToStorage(STORAGE_KEYS.CURRENT_ES_ID, id);
}

/**
 * 現在のES IDを取得
 */
export function getCurrentESId(): string | null {
  return getFromStorage<string>(STORAGE_KEYS.CURRENT_ES_ID);
}

/**
 * 現在のSession IDを保存
 */
export function setCurrentSessionId(id: string): void {
  setToStorage(STORAGE_KEYS.CURRENT_SESSION_ID, id);
}

/**
 * 現在のSession IDを取得
 */
export function getCurrentSessionId(): string | null {
  return getFromStorage<string>(STORAGE_KEYS.CURRENT_SESSION_ID);
}

// ==================== HonchoProfile操作（次フェーズ用） ====================

/**
 * HonchoProfileを保存
 */
export function saveHonchoProfile(profile: HonchoProfile): void {
  setToStorage(STORAGE_KEYS.HONCHO_PROFILE, profile);
}

/**
 * HonchoProfileを取得
 */
export function getHonchoProfile(): HonchoProfile | null {
  return getFromStorage<HonchoProfile>(STORAGE_KEYS.HONCHO_PROFILE);
}

// ==================== ユーティリティ ====================

/**
 * すべてのデータをクリア（開発用）
 */
export function clearAllData(): void {
  Object.values(STORAGE_KEYS).forEach((key) => {
    removeFromStorage(key);
  });
}

/**
 * ストレージ使用量を取得（バイト）
 */
export function getStorageSize(): number {
  if (typeof window === "undefined") return 0;

  let total = 0;
  for (const key in window.localStorage) {
    if (window.localStorage.hasOwnProperty(key)) {
      total += window.localStorage[key].length + key.length;
    }
  }
  return total;
}

/**
 * ストレージ使用量を取得（MB）
 */
export function getStorageSizeMB(): number {
  return getStorageSize() / (1024 * 1024);
}
