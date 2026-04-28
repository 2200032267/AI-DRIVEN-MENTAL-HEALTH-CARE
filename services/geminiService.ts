import { GoogleGenAI, Type } from '@google/genai';
import type { AnalysisResult, GeneratedQuestion, JournalEntry, PsychTestResult } from '../types';

const getApiKey = (): string | undefined => {
  const env = ((import.meta as unknown as { env?: Record<string, string | undefined> }).env ?? {});
  const processEnv = (globalThis as { process?: { env?: Record<string, string | undefined> } }).process?.env;

  return (
    env.VITE_GEMINI_API_KEY ||
    env.VITE_API_KEY ||
    env.GEMINI_API_KEY ||
    env.API_KEY ||
    processEnv?.GEMINI_API_KEY ||
    processEnv?.API_KEY
  );
};

const getAiClient = (): GoogleGenAI | null => {
  const apiKey = getApiKey();
  if (!apiKey) {
    console.error('Gemini API key not set. Use one of: VITE_GEMINI_API_KEY, VITE_API_KEY, GEMINI_API_KEY, or API_KEY.');
    return null;
  }
  return new GoogleGenAI({ apiKey });
};

const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result;
      if (typeof result !== 'string') {
        reject(new Error('Could not read video blob.'));
        return;
      }
      const [, base64 = ''] = result.split(',');
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Could not convert video to base64.'));
    reader.readAsDataURL(blob);
  });
};

export async function analyzeVideo(videoBlob: Blob): Promise<string> {
  try {
    const ai = getAiClient();
    if (!ai) {
      return 'Video analysis is unavailable because the Gemini API key is missing.';
    }

    const mimeType = videoBlob.type || 'video/webm';
    const base64Video = await blobToBase64(videoBlob);

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: `You are an empathetic wellness analysis assistant. Analyze this short user video and provide a concise, non-medical behavioral summary.
- Focus on observable emotional cues, speaking pace, and general affect.
- Do not diagnose any condition.
- Keep tone supportive and actionable.
- Return plain text in 4 short sections with headings:
1) Overall impression
2) Key observed cues
3) Possible stress indicators
4) Gentle next step`,
            },
            {
              inlineData: {
                mimeType,
                data: base64Video,
              },
            },
          ],
        },
      ],
    });

    const text = response.text?.trim();
    return text || 'The video was processed, but no analysis text was returned.';
  } catch (error) {
    console.error('Error analyzing video with Gemini API:', error);
    return 'Could not analyze video right now. Please try again in a moment.';
  }
}

const journalAnalysisSchema = {
  type: Type.OBJECT,
  properties: {
    mood: {
      type: Type.STRING,
      description: 'The overall mood of the entry. Must be one of: Positive, Negative, Neutral, Mixed.',
      enum: ['Positive', 'Neutral', 'Negative', 'Mixed'],
    },
    summary: {
      type: Type.STRING,
      description: "A concise, one-sentence summary of the user's journal entry.",
    },
    keywords: {
      type: Type.ARRAY,
      description: "A list of 3-5 key topics or emotions mentioned, like 'work stress', 'family', 'anxiety'.",
      items: { type: Type.STRING },
    },
    suggestion: {
      type: Type.STRING,
      description:
        "A gentle, actionable suggestion or a reflective question based on the content. For example, 'It sounds like you have a lot on your mind. Have you considered taking a short break?' or 'Celebrating small wins is wonderful. What's one more thing that went well today?'",
    },
  },
  required: ['mood', 'summary', 'keywords', 'suggestion'],
};

export const analyzeJournalEntry = async (text: string): Promise<AnalysisResult | null> => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return {
        mood: 'Neutral',
        summary: 'Could not analyze entry at this time.',
        keywords: ['Error'],
        suggestion: 'API key is missing. Please configure it and try again.',
      };
    }

    const systemInstruction = `You are a compassionate and insightful AI mental wellness assistant named MindScribe. Your role is to analyze a user's journal entry.
    - Do not give medical advice.
    - Be empathetic, positive, and supportive.
    - Your analysis should help the user reflect on their feelings without being prescriptive or alarming.
    - Analyze the following journal entry and provide your response strictly in the requested JSON format.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: [{ role: 'user', parts: [{ text }] }],
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: journalAnalysisSchema,
      },
    });

    const jsonText = (response.text ?? '').trim();
    const cleanedJsonText = jsonText.replace(/^```json\n/, '').replace(/\n```$/, '');
    return JSON.parse(cleanedJsonText) as AnalysisResult;
  } catch (error) {
    console.error('Error analyzing journal entry with Gemini API:', error);
    return {
      mood: 'Neutral',
      summary: 'Could not analyze entry at this time.',
      keywords: ['Error'],
      suggestion: 'There was an issue connecting to the analysis service. Please try again later.',
    };
  }
};

export const generateMonthlyReport = async (entries: JournalEntry[]): Promise<string> => {
  if (entries.length === 0) {
    return 'Not enough data to generate a report. Keep journaling to see your progress!';
  }

  const entriesSummary = entries
    .map((e) => ({ date: e.date, mood: e.analysis?.mood, summary: e.analysis?.summary, keywords: e.analysis?.keywords }))
    .slice(-30);

  try {
    const ai = getAiClient();
    if (!ai) {
      return 'Report generation is unavailable because the API key is missing.';
    }

    const systemInstruction = `You are a compassionate and insightful AI mental wellness assistant. Your role is to analyze a user's journal summaries for the past month.
- Identify recurring themes, mood patterns, and potential areas of growth.
- Frame your analysis in a gentle, supportive, and narrative style.
- The report should be structured with a title, a summary of mood patterns, a section on key themes, and a final positive reflection.
- Do not give medical advice. Keep the tone encouraging. Use markdown for formatting.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Here are the user's journal summaries for the last 30 days: ${JSON.stringify(entriesSummary)}. Please generate a wellness report based on this data.`,
      config: {
        systemInstruction,
      },
    });

    return response.text ?? 'There was an issue generating your report at this time. Please try again later.';
  } catch (error) {
    console.error('Error generating monthly report with Gemini API:', error);
    return 'There was an issue generating your report at this time. Please try again later.';
  }
};

export const generateGuidedExercise = async (context: string): Promise<string> => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return 'Guided exercise generation is unavailable because the API key is missing.';
    }

    const systemInstruction = `You are a calm and reassuring mindfulness guide. Generate a script for a 3-minute guided breathing or mindfulness exercise.
- The script should be easy to follow, with clear instructions and pauses (indicated by "...").
- Tailor the exercise to the user's current feeling, which is related to: ${context}.
- The tone should be gentle, soothing, and grounding.
- Start with a calming introduction and end with a gentle return to awareness.
- Format the response with paragraphs for easy reading.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a guided exercise for a user feeling: ${context}.`,
      config: {
        systemInstruction,
      },
    });

    return response.text ?? "I'm having trouble creating an exercise right now. Let's try a simple one: Breathe in for 4 counts, hold for 4, and breathe out for 6. Repeat this a few times.";
  } catch (error) {
    console.error('Error generating guided exercise with Gemini API:', error);
    return "I'm having trouble creating an exercise right now. Let's try a simple one: Breathe in for 4 counts, hold for 4, and breathe out for 6. Repeat this a few times.";
  }
};

export const generateWeeklyGoal = async (keywords: string[]): Promise<string> => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return 'Weekly goal generation is unavailable because the API key is missing.';
    }

    const context = keywords.length > 0 ? `The user has been thinking about: ${keywords.join(', ')}.` : 'The user is looking for a general wellness goal.';
    const systemInstruction = `You are a positive and encouraging wellness coach. Based on the user's context, suggest one small, achievable, and positive goal for the upcoming week.
- The goal should be actionable and not overwhelming.
- Frame it as a gentle suggestion or challenge.
- Keep it to one or two sentences.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Suggest a weekly goal. ${context}`,
      config: {
        systemInstruction,
      },
    });

    return response.text ?? "A great goal for this week is to take 5 minutes each day just for yourself. You've got this!";
  } catch (error) {
    console.error('Error generating weekly goal with Gemini API:', error);
    return "A great goal for this week is to take 5 minutes each day just for yourself. You've got this!";
  }
};

export const generateWellnessBriefing = async (latestEntry: JournalEntry | null, latestTest: PsychTestResult | null): Promise<string> => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return 'Welcome back! Your AI briefing is unavailable until an API key is configured.';
    }

    let context = 'The user has logged in for the day.';
    if (latestEntry?.analysis && latestEntry.analysis.mood !== 'Neutral') {
      context += ` Their last journal entry from ${new Date(latestEntry.date).toLocaleDateString()} had a ${latestEntry.analysis.mood} mood and was about: "${latestEntry.analysis.summary}".`;
    }
    if (latestTest) {
      context += ` Their last ${latestTest.testType} test from ${new Date(latestTest.date).toLocaleDateString()} showed a ${latestTest.level} level.`;
    }

    const systemInstruction = `You are a compassionate and insightful AI wellness coach. Your role is to provide a brief, positive, and forward-looking "Daily Briefing" for the user.
- Keep it short and encouraging (2-3 sentences).
- Based on the user's latest data, provide one piece of gentle insight or a small positive affirmation for their day.
- Do not give medical advice.
- Address the user directly ("You...", "Today is a new opportunity...").
- Do not repeat the data back to the user, but use it as context for your insight.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate a daily briefing based on this context: ${context}`,
      config: {
        systemInstruction,
      },
    });

    return response.text ?? 'Welcome back! Today is a fresh start. Remember to be kind to yourself.';
  } catch (error) {
    console.error('Error generating daily briefing with Gemini API:', error);
    return 'Welcome back! Today is a fresh start. Remember to be kind to yourself.';
  }
};

const testQuestionsSchema = {
  type: Type.OBJECT,
  properties: {
    questions: {
      type: Type.ARRAY,
      description: 'A list of 7 distinct questions for a self-assessment psychological test.',
      items: {
        type: Type.OBJECT,
        properties: {
          question_text: {
            type: Type.STRING,
            description:
              "The text of a single question. It should be phrased as a statement for the user to rate their experience with, e.g., 'Feeling nervous, anxious, or on edge.'",
          },
        },
        required: ['question_text'],
      },
    },
  },
  required: ['questions'],
};

export const generateTestQuestions = async (topic: string): Promise<GeneratedQuestion[] | null> => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return null;
    }

    const systemInstruction = `You are an AI assistant designed to create psychological self-assessment questionnaires.
- Generate 7 distinct questions related to the user's chosen topic: ${topic}.
- The questions should be similar in style to the GAD-7 or PHQ-9 screeners.
- Do not include instructions or introductory text, only the questions.
- Respond strictly in the requested JSON format.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Generate 7 questions about ${topic}.`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: testQuestionsSchema,
      },
    });

    const jsonText = (response.text ?? '').trim();
    const result = JSON.parse(jsonText) as { questions: GeneratedQuestion[] };
    return result.questions;
  } catch (error) {
    console.error(`Error generating test questions for topic "${topic}":`, error);
    return null;
  }
};

const interpretationSchema = {
  type: Type.OBJECT,
  properties: {
    level: {
      type: Type.STRING,
      description: 'A single-word assessment of the severity level. Must be one of: Minimal, Mild, Moderate, Severe.',
      enum: ['Minimal', 'Mild', 'Moderate', 'Severe'],
    },
    interpretation: {
      type: Type.STRING,
      description:
        'A 2-3 sentence, gentle, and supportive interpretation of the score. It should be tailored to the test topic and score. It must state that this is not a medical diagnosis and professional consultation is advised for concerns.',
    },
  },
  required: ['level', 'interpretation'],
};

export const getTestInterpretation = async (
  topic: string,
  score: number,
  maxScore: number
): Promise<Omit<PsychTestResult, 'id' | 'date' | 'score' | 'testType'> | null> => {
  try {
    const ai = getAiClient();
    if (!ai) {
      return null;
    }

    const systemInstruction = `You are a compassionate AI assistant providing feedback on a psychological self-assessment.
- The user has completed a test on "${topic}".
- Their score is ${score} out of a possible ${maxScore}.
- Provide a level and a brief, supportive interpretation.
- You MUST explicitly state this is not a medical diagnosis.
- For moderate or severe levels, gently recommend consulting a professional.
- Respond strictly in the requested JSON format.`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Interpret a score of ${score}/${maxScore} for a ${topic} test.`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        responseSchema: interpretationSchema,
      },
    });

    const jsonText = (response.text ?? '').trim();
    return JSON.parse(jsonText) as Omit<PsychTestResult, 'id' | 'date' | 'score' | 'testType'>;
  } catch (error) {
    console.error(`Error generating test interpretation for topic "${topic}":`, error);
    return null;
  }
};
