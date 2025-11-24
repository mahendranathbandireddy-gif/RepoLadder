import { GoogleGenAI, Type } from "@google/genai";
import { AIAnalysis, GitHubRepo } from "../types";

// Note: In a real environment, ensure process.env.API_KEY is available.
// The user prompt guarantees this variable is pre-configured.
const apiKey = process.env.API_KEY || ''; 
const ai = new GoogleGenAI({ apiKey });

export const analyzeRepository = async (repo: GitHubRepo): Promise<AIAnalysis> => {
  if (!apiKey) {
    return {
      summary: "API Key missing. Cannot generate analysis.",
      useCases: ["Configure API Key"],
      techStackAnalysis: "Unknown",
      rating: 0
    };
  }

  const prompt = `
    Analyze the following GitHub repository metadata and provide a structured summary.
    Repository: ${repo.full_name}
    Description: ${repo.description}
    Language: ${repo.language}
    Topics: ${repo.topics.join(', ')}
    Stars: ${repo.stargazers_count}
    
    Return a JSON object with:
    1. A concise 'summary' (max 2 sentences).
    2. A list of 3 potential 'useCases'.
    3. A brief 'techStackAnalysis' explaining why this stack is suitable.
    4. A 'rating' from 1 to 10 based on popularity and utility (be subjective but fair).
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            useCases: { type: Type.ARRAY, items: { type: Type.STRING } },
            techStackAnalysis: { type: Type.STRING },
            rating: { type: Type.NUMBER },
          },
          required: ["summary", "useCases", "techStackAnalysis", "rating"]
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("No response from Gemini");
    
    return JSON.parse(text) as AIAnalysis;
  } catch (error) {
    console.error("Gemini Analysis Failed:", error);
    return {
      summary: "Could not generate analysis at this time.",
      useCases: ["Check network connection", "Verify API Key"],
      techStackAnalysis: "Analysis unavailable",
      rating: 0
    };
  }
};

export const chatWithRepoBot = async (repo: GitHubRepo, history: {role: string, text: string}[], message: string): Promise<string> => {
   if (!apiKey) return "Please configure your API Key to chat.";

   const systemInstruction = `
     You are an expert developer assistant representing the GitHub repository "${repo.full_name}".
     Your knowledge base is strictly limited to the provided metadata:
     Description: ${repo.description}
     Language: ${repo.language}
     Topics: ${repo.topics.join(', ')}
     
     Be helpful, concise, and technical. If asked about specific code details not in metadata, politely explain you only have high-level metadata access.
   `;

   // Construct conversation history for context
   // We map 'model' role to Gemini's expected structure if needed, but here we just pass simple contents
   // For single turn or stateless simple chat, we can just concat. 
   // However, let's use the chat API for proper history.
   
   try {
     const chat = ai.chats.create({
        model: 'gemini-2.5-flash',
        config: { systemInstruction },
        history: history.map(h => ({
            role: h.role,
            parts: [{ text: h.text }]
        }))
     });

     const result = await chat.sendMessage({ message });
     return result.text || "I'm having trouble thinking right now.";
   } catch (error) {
     console.error("Chat error:", error);
     return "Error communicating with the AI model.";
   }
};
