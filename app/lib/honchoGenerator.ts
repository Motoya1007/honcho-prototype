import type { HonchoProfile, InterviewSession } from "./types";

/**
 * Honchoプロフィールをダミー生成
 * 将来的にHoncho APIに置き換える
 */
export function generateHonchoProfile(
  sessions: InterviewSession[]
): HonchoProfile | null {
  // セッションが0の場合はnullを返す
  if (sessions.length === 0) {
    return null;
  }

  const completedSessions = sessions.filter((s) => s.isCompleted);
  const totalSessions = completedSessions.length;

  // 1回目の練習ではまだプロフィールを生成しない
  if (totalSessions < 1) {
    return null;
  }

  // セッション数に応じたダミープロフィールを生成
  const profile: HonchoProfile = {
    interviewPersona: generatePersona(totalSessions),
    speakingPatterns: generateSpeakingPatterns(totalSessions),
    strengthTypes: generateStrengthTypes(totalSessions),
    japaneseFeatures: generateJapaneseFeatures(totalSessions),
    previousWeakPoint:
      totalSessions > 1 ? generatePreviousWeakPoint() : undefined,
    improvementFromPrevious:
      totalSessions > 1 ? generateImprovementFromPrevious() : undefined,
    totalSessions,
    lastUpdatedAt: new Date().toISOString(),
  };

  return profile;
}

function generatePersona(sessionCount: number): string {
  const personas = [
    "論理的な説明を心がける傾向がありますが、具体的なエピソードの描写にやや弱さが見られます。数字や成果を明確に示せる点は強みです。質問の意図を正確に捉える力があり、的確な回答ができています。ただし、感情面の表現が控えめなため、熱意が伝わりにくい場面があります。",
    "エピソードを語る際に具体的な場面描写が得意で、聞き手がイメージしやすい話し方をします。一方で、結論を先に述べる構成が弱く、話が長くなる傾向があります。チームワークでの自分の役割を説明する力は高いですが、個人の成長について掘り下げる際にやや抽象的になります。",
    "結論から話す癖があり、簡潔に要点を伝えることができます。ビジネス的な視点を持っており、企業への貢献意識が明確です。ただし、プロセスの説明が不足しがちで、「なぜそう考えたか」の部分が薄くなることがあります。論理的思考力は高いですが、人間味のあるエピソード展開に課題があります。",
  ];

  return personas[Math.min(sessionCount - 1, personas.length - 1)];
}

function generateSpeakingPatterns(sessionCount: number): string[] {
  const allPatterns = [
    "「〜と思います」が多い",
    "結論を後回しにしがち",
    "具体例を挙げるのが得意",
    "抽象的な表現が多い",
    "数字で説明する傾向",
    "時系列で丁寧に説明",
    "「その時」の多用",
    "感情表現が控えめ",
  ];

  // セッション数に応じて3つ選択
  return allPatterns.slice(0, 3);
}

function generateStrengthTypes(sessionCount: number): string[] {
  const allStrengths = [
    "論理的思考力",
    "リーダーシップ",
    "問題解決力",
    "コミュニケーション力",
    "計画性・実行力",
    "チームワーク",
    "柔軟性・適応力",
  ];

  // セッション数に応じて3つ選択
  return allStrengths.slice(0, 3);
}

function generateJapaneseFeatures(sessionCount: number): string[] {
  const features = [
    "敬語の使用は適切",
    "ビジネス用語の理解度高",
    "やや硬い表現が目立つ",
    "自然な話し言葉",
    "カタカナ語を適度に使用",
    "丁寧語と謙譲語を使い分け",
  ];

  // セッション数に応じて3つ選択
  return features.slice(0, 3);
}

function generatePreviousWeakPoint(): string {
  const weakPoints = [
    "抽象的な回答が多く、具体的なエピソードが不足していた",
    "結論を先に述べる構成が弱く、要点が伝わりにくかった",
    "数字や成果の具体性に欠け、説得力が不足していた",
    "自分の役割が不明確で、チーム内での貢献が見えにくかった",
  ];

  return weakPoints[Math.floor(Math.random() * weakPoints.length)];
}

function generateImprovementFromPrevious(): string {
  const improvements = [
    "具体的なエピソードを交えて説明できるようになりました",
    "結論を先に述べる構成を意識し、話の要点が明確になりました",
    "数字を使った説明が増え、説得力が向上しました",
    "自分の役割と貢献を明確に説明できるようになりました",
  ];

  return improvements[Math.floor(Math.random() * improvements.length)];
}
