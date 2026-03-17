import OpenAI from 'openai';

const client = process.env.OPENAI_API_KEY
  ? new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  : null;

const toMoodLabel = (score) => {
  if (score <= -0.6) return 'very_negative';
  if (score <= -0.2) return 'negative';
  if (score < 0.2) return 'neutral';
  if (score < 0.6) return 'positive';
  return 'very_positive';
};

const heuristicAnalysis = (text) => {
  const positiveWords = ['happy', 'grateful', 'great', 'good', 'joy', 'excited', 'calm'];
  const negativeWords = ['sad', 'angry', 'anxious', 'stress', 'bad', 'tired', 'upset'];

  const lower = text.toLowerCase();
  let score = 0;

  positiveWords.forEach((word) => {
    if (lower.includes(word)) score += 0.15;
  });

  negativeWords.forEach((word) => {
    if (lower.includes(word)) score -= 0.15;
  });

  score = Math.max(-1, Math.min(1, score));

  return {
    sentimentScore: Number(score.toFixed(2)),
    moodLabel: toMoodLabel(score),
    emotions: score >= 0 ? ['hopeful'] : ['stressed'],
    topics: ['personal_reflection'],
    aiInsights: 'Generated with local heuristic analysis because OpenAI API key is not configured.',
    reflectionSuggestions: [
      'What made this day feel this way?',
      'What is one small action that could improve tomorrow?'
    ]
  };
};

const safeParseJSON = (raw) => {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const analyzeEntryWithAI = async (content) => {
  if (!client) {
    return heuristicAnalysis(content);
  }

  const model = process.env.OPENAI_MODEL || 'gpt-4.1-mini';

  const prompt = `Analyze this journal entry and return strict JSON only with keys: sentimentScore (number between -1 and 1), emotions (string[] max 5), topics (string[] max 5), aiInsights (string, max 120 words), reflectionSuggestions (string[] of 3 short prompts). Journal entry:\n${content}`;

  try {
    const response = await client.responses.create({
      model,
      input: prompt,
      text: { format: { type: 'text' } }
    });

    const outputText = response.output_text?.trim() || '{}';
    const parsed = safeParseJSON(outputText);

    if (!parsed) {
      return heuristicAnalysis(content);
    }

    const score = Math.max(-1, Math.min(1, Number(parsed.sentimentScore ?? 0)));

    return {
      sentimentScore: Number(score.toFixed(2)),
      moodLabel: toMoodLabel(score),
      emotions: Array.isArray(parsed.emotions) ? parsed.emotions.slice(0, 5) : [],
      topics: Array.isArray(parsed.topics) ? parsed.topics.slice(0, 5) : [],
      aiInsights: typeof parsed.aiInsights === 'string' ? parsed.aiInsights : '',
      reflectionSuggestions: Array.isArray(parsed.reflectionSuggestions)
        ? parsed.reflectionSuggestions.slice(0, 3)
        : []
    };
  } catch {
    return heuristicAnalysis(content);
  }
};

export const generateWeeklySummary = async (entries) => {
  const condensed = entries
    .map((entry) => `${new Date(entry.date).toISOString().split('T')[0]} | ${entry.moodLabel} | ${entry.content.slice(0, 220)}`)
    .join('\n');

  if (!client) {
    return 'OpenAI API key not configured. Weekly summary unavailable; configure OPENAI_API_KEY to enable it.';
  }

  try {
    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || 'gpt-4.1-mini',
      input: `You are a reflective journaling coach. Based on the following week entries, write a concise weekly mood summary with 3 insights and 2 practical suggestions (max 180 words).\n${condensed}`,
      text: { format: { type: 'text' } }
    });

    return response.output_text?.trim() || 'No summary generated.';
  } catch {
    return 'Could not generate weekly AI summary at this time.';
  }
};
