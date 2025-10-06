
import { GoogleGenAI, type GenerateContentResponse, Type } from "@google/genai";
import type { ChatMessage, GroundedSearchData, GroundingChunk, CandidateAIAnalysis } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const generatePostSuggestion = async (topic: string): Promise<string> => {
  try {
    const prompt = `
      You are an AI assistant for "Bex", a professional Arabic social network.
      Your task is to generate a short, engaging, and professional post in Arabic about the following topic: "${topic}".
      The post must be:
      1. Concise and direct.
      2. Spark curiosity and encourage discussion.
      3. End with an open-ended question for the audience.
      4. Include these hashtags: #Bex, #ريادة_أعمال, #استثمار, and a custom hashtag for the topic.
      Do not include preambles like "Certainly, here is a suggestion...". Output only the post content directly.
    `;
    
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    
    return response.text.trim();
  } catch (error) {
    console.error("Error generating post suggestion:", error);
    // Return a user-friendly error message in Arabic
    return "عذرًا، لم نتمكن من إنشاء اقتراح في الوقت الحالي. يرجى المحاولة مرة أخرى.";
  }
};

export const generateAgentResponse = async (
  systemInstruction: string,
  history: ChatMessage[],
  currentUserId: string
): Promise<string> => {
  // Find the company's author object which will act as the 'model'
  const companyAuthor = history.find(m => m.author.id !== currentUserId)?.author;
  if (!companyAuthor) {
    console.error("Could not determine company profile for AI agent response.");
    return "عذرًا، حدث خطأ فني.";
  }

  const contents = history.map(message => {
    // The user sending messages to the company is the 'user'
    // The company's AI agent is the 'model'
    const role = message.author.id === currentUserId ? 'user' : 'model';
    return {
      role,
      parts: [{ text: message.content }],
    };
  });

  try {
     const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: contents,
      config: {
        systemInstruction,
      },
    });

    return response.text.trim();
  } catch (error) {
    console.error("Error generating AI agent response:", error);
    // Return a user-friendly error message in Arabic
    return "المساعد الآلي غير قادر على الرد حاليًا. سيقوم أحد أعضاء الفريق بالرد قريبًا.";
  }
};

export const performGroundedSearch = async (query: string): Promise<GroundedSearchData> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: query,
      config: {
        tools: [{googleSearch: {}}],
      },
    });

    const answer = response.text.trim();
    // FIX: The GroundingChunk type from the Gemini API has an optional `uri` property.
    // We must filter and map the raw chunks to match our stricter local `GroundingChunk` type,
    // ensuring both `uri` and `title` are present before creating the source object.
    const rawChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks ?? [];
    const sources: GroundingChunk[] = rawChunks
      .filter(chunk => chunk.web?.uri && chunk.web?.title)
      .map(chunk => ({
        web: {
          uri: chunk.web.uri!,
          title: chunk.web.title!,
        },
      }));
    
    return { answer, sources };

  } catch (error) {
    console.error("Error performing grounded search:", error);
    return {
      answer: "عذرًا، لم نتمكن من إكمال البحث في الوقت الحالي. يرجى المحاولة مرة أخرى.",
      sources: []
    };
  }
};

export const analyzeCandidate = async (
  resumeText: string,
  jobTitle: string,
  jobDescription: string
): Promise<CandidateAIAnalysis> => {
  const prompt = `
    Based on the following resume text and job description for a "${jobTitle}", please analyze the candidate's suitability.
    Provide the output in structured JSON.

    Job Description:
    ---
    ${jobDescription}
    ---

    Candidate's Resume:
    ---
    ${resumeText}
    ---
  `;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            strengths: {
              type: Type.ARRAY,
              description: "A list of the candidate's key strengths and relevant experiences that match the job description.",
              items: { type: Type.STRING }
            },
            discussionPoints: {
              type: Type.ARRAY,
              description: "A list of potential weaknesses, gaps in experience, or areas that require further clarification during an interview.",
              items: { type: Type.STRING }
            },
            interviewQuestions: {
              type: Type.ARRAY,
              description: "A list of specific, insightful interview questions to ask the candidate based on their resume and the job requirements.",
              items: { type: Type.STRING }
            }
          },
          required: ["strengths", "discussionPoints", "interviewQuestions"]
        },
      },
    });

    const jsonStr = response.text.trim();
    return JSON.parse(jsonStr) as CandidateAIAnalysis;
  } catch (error) {
    console.error("Error analyzing candidate with Gemini:", error);
    throw new Error("Failed to generate AI analysis for the candidate.");
  }
};