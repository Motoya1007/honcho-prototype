/**
 * フィードバック生成ロジック
 * MVP仕様書に沿った3ブロック構造のフィードバック生成
 * - 良かった点（1-2個）
 * - 改善ポイント（1-2個）
 * - 次に聞かれそうな質問（1-2個）
 * - ES×面接の一貫性チェック（簡易版）
 */

import type {
  InterviewSession,
  ESDocument,
  Feedback,
  FeedbackPoint,
  ConsistencyCheck,
  Message,
} from "./types";

// ==================== 分析用ヘルパー関数 ====================

/**
 * ユーザーの回答のみを抽出
 */
function getUserAnswers(messages: Message[]): Message[] {
  return messages.filter((m) => m.role === "user");
}

/**
 * 平均文字数を計算
 */
function getAverageLength(answers: Message[]): number {
  if (answers.length === 0) return 0;
  const total = answers.reduce((sum, a) => sum + a.content.length, 0);
  return Math.round(total / answers.length);
}

/**
 * 数字を含む回答の割合を計算
 */
function getNumberUsageRate(answers: Message[]): number {
  if (answers.length === 0) return 0;
  const withNumber = answers.filter((a) => /\d+/.test(a.content)).length;
  return withNumber / answers.length;
}

/**
 * 具体的なキーワードを含む回答の割合を計算
 */
function getConcreteKeywordRate(answers: Message[]): number {
  if (answers.length === 0) return 0;
  const concreteKeywords = [
    "例えば",
    "具体的には",
    "実際に",
    "その結果",
    "その際",
  ];
  const withConcrete = answers.filter((a) =>
    concreteKeywords.some((k) => a.content.includes(k))
  ).length;
  return withConcrete / answers.length;
}

// ==================== 良かった点の生成 ====================

/**
 * 良かった点を抽出（ダミーロジック）
 */
function extractStrengths(answers: Message[]): FeedbackPoint[] {
  const strengths: FeedbackPoint[] = [];
  const avgLength = getAverageLength(answers);
  const numberRate = getNumberUsageRate(answers);
  const concreteRate = getConcreteKeywordRate(answers);

  // 1. 文字数が適切
  if (avgLength >= 100 && avgLength <= 300) {
    strengths.push({
      title: "適切な回答の長さ",
      description:
        "平均的な回答の長さが適切です。長すぎず短すぎず、ポイントを絞って答えられています。",
    });
  }

  // 2. 数字を使えている
  if (numberRate >= 0.5) {
    strengths.push({
      title: "具体的な数字を使えている",
      description:
        "参加者数、期間、成果などを数字で示せています。定量的な情報があると、説得力が増します。",
    });
  }

  // 3. 具体的なキーワード使用
  if (concreteRate >= 0.3) {
    strengths.push({
      title: "具体的な表現を使っている",
      description:
        '「例えば」「実際に」など、具体的なエピソードを伝える表現が使えています。',
    });
  }

  // 最低1つは良い点を見つける（励まし）
  if (strengths.length === 0) {
    strengths.push({
      title: "面接練習を完了できた",
      description:
        "一通りの質問に回答できました。練習を重ねることで、より自然な回答ができるようになります。",
    });
  }

  // 最大2つまで
  return strengths.slice(0, 2);
}

// ==================== 改善ポイントの生成 ====================

/**
 * 改善ポイントを抽出（ダミーロジック）
 */
function extractImprovements(answers: Message[]): FeedbackPoint[] {
  const improvements: FeedbackPoint[] = [];
  const avgLength = getAverageLength(answers);
  const numberRate = getNumberUsageRate(answers);
  const concreteRate = getConcreteKeywordRate(answers);

  // 1. 文字数が少ない
  if (avgLength < 80) {
    improvements.push({
      title: "回答にもう少し具体性を",
      description:
        "回答が簡潔すぎる傾向があります。「なぜそう思ったか」「具体的にどうしたか」を1つ加えてみましょう。",
    });
  }

  // 2. 数字が少ない
  if (numberRate < 0.3) {
    improvements.push({
      title: "数字を使って具体化してみる",
      description:
        "「何人」「何ヶ月」「何パーセント」など、数字を使うと説得力が増します。次回は意識してみてください。",
    });
  }

  // 3. 文字数が多すぎる
  if (avgLength > 300) {
    improvements.push({
      title: "ポイントを絞って簡潔に",
      description:
        "回答が長くなる傾向があります。「結論→理由→具体例」の順で、ポイントを絞って伝えてみましょう。",
    });
  }

  // 4. 具体的な表現が少ない
  if (concreteRate < 0.2) {
    improvements.push({
      title: "具体的なエピソードを加える",
      description:
        '「その時」「例えば」などを使って、具体的な場面を描写すると、より伝わりやすくなります。',
    });
  }

  // 改善点がない場合は、次のステップを提案
  if (improvements.length === 0) {
    improvements.push({
      title: "感情の部分も加えてみる",
      description:
        "「その時どう思ったか」という感情の部分を加えると、さらに印象に残る回答になります。",
    });
  }

  // 最大2つまで
  return improvements.slice(0, 2);
}

// ==================== 次に聞かれそうな質問の予測 ====================

/**
 * 次に聞かれそうな質問を予測（ダミーロジック）
 */
function predictNextQuestions(
  esContent: string,
  session: InterviewSession
): string[] {
  const questions: string[] = [];

  // Phase別に深掘りされやすい質問を予測
  const completedPhases = new Set(
    session.messages.filter((m) => m.role === "user").map((m) => m.phase)
  );

  // Phase 0（概要）を答えている場合
  if (completedPhases.has(0)) {
    questions.push("その活動で最も苦労したことは何ですか？");
  }

  // Phase 1（動機）を答えている場合
  if (completedPhases.has(1)) {
    questions.push("その動機は、他の活動ではなく、なぜその活動だったのですか？");
  }

  // Phase 2（行動）を答えている場合
  if (completedPhases.has(2)) {
    questions.push("その行動を取る上で、どんな困難がありましたか？");
  }

  // Phase 3（判断・工夫）を答えている場合
  if (completedPhases.has(3)) {
    questions.push("その工夫は、チームメンバーにどう受け入れられましたか？");
  }

  // Phase 4（結果）を答えている場合
  if (completedPhases.has(4)) {
    questions.push("その成果は、どのように測定・評価しましたか？");
  }

  // Phase 5（学び）を答えている場合
  if (completedPhases.has(5)) {
    questions.push(
      "その学びを、弊社の業務でどのように活かせると考えていますか？"
    );
  }

  // 最低2つ
  if (questions.length < 2) {
    questions.push("他にも似たような経験はありますか？");
  }

  return questions.slice(0, 2);
}

// ==================== 一貫性チェック ====================

/**
 * ES内容と面接回答の一貫性をチェック（簡易版）
 */
function checkConsistency(
  esContent: string,
  session: InterviewSession
): ConsistencyCheck {
  const issues: string[] = [];
  const userAnswers = getUserAnswers(session.messages);
  const allAnswerText = userAnswers.map((a) => a.content).join(" ");

  // 1. ESに含まれる数字と、回答に含まれる数字の比較（簡易版）
  const esNumbers = esContent.match(/\d+/g) || [];
  const answerNumbers = allAnswerText.match(/\d+/g) || [];

  // ESにある数字が回答に全く出てこない場合
  if (esNumbers.length > 0 && answerNumbers.length === 0) {
    issues.push(
      "ESには数字が含まれていますが、面接では数字を使っていません。一貫性を保つため、ESと同じ数字を使いましょう。"
    );
  }

  // 2. キーワードの一貫性チェック
  // ESに「リーダー」とあるのに、回答で「メンバー」としか言っていない、など
  const esHasLeader = /リーダー|代表|主将|部長/.test(esContent);
  const answerHasLeader = /リーダー|代表|主将|部長/.test(allAnswerText);
  const answerHasMember = /メンバー|一員|参加者/.test(allAnswerText);

  if (esHasLeader && !answerHasLeader && answerHasMember) {
    issues.push(
      "ESではリーダー的な役割が記載されていますが、面接では触れられていません。役割を明確に伝えましょう。"
    );
  }

  // 3. 企業名・組織名の一貫性（簡易版）
  // ESと回答で異なる組織名を使っている場合（ここでは省略、実装が複雑になるため）

  return {
    isConsistent: issues.length === 0,
    issues: issues.length > 0 ? issues : undefined,
  };
}

// ==================== メイン関数 ====================

/**
 * フィードバックを生成
 */
export function generateFeedback(
  session: InterviewSession,
  esDocument?: ESDocument
): Feedback {
  const userAnswers = getUserAnswers(session.messages);

  // ESDocumentがない場合は、sessionのesContentを使用
  const esContent = esDocument?.content || session.esContent;

  return {
    sessionId: session.id,
    strengths: extractStrengths(userAnswers),
    improvements: extractImprovements(userAnswers),
    predictedQuestions: predictNextQuestions(esContent, session),
    consistencyCheck: checkConsistency(esContent, session),
    generatedAt: new Date().toISOString(),
  };
}

// 次フェーズ（AI接続時）の実装例:
// export async function generateFeedback(
//   session: InterviewSession,
//   esDocument?: ESDocument
// ): Promise<Feedback> {
//   const aiResponse = await callAI({
//     session,
//     esDocument,
//     instruction: "良かった点、改善ポイント、次に聞かれそうな質問を生成してください"
//   });
//
//   return {
//     sessionId: session.id,
//     strengths: aiResponse.strengths,
//     improvements: aiResponse.improvements,
//     predictedQuestions: aiResponse.predictedQuestions,
//     consistencyCheck: await checkConsistencyWithAI(esDocument, session),
//     generatedAt: new Date().toISOString(),
//   };
// }
