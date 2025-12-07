
import { GoogleGenAI } from "@google/genai";
import { NewsItem, MovieItem } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to extract JSON from a potential markdown response
function extractJson<T>(text: string): T | null {
  try {
    // Try parsing directly first
    return JSON.parse(text) as T;
  } catch (e) {
    // Try finding a markdown block
    const match = text.match(/```json\s*([\s\S]*?)\s*```/);
    if (match && match[1]) {
      try {
        return JSON.parse(match[1]) as T;
      } catch (e2) {
        console.error("Failed to parse extracted JSON block", e2);
      }
    }
    // Fallback: look for just array brackets
    const arrayMatch = text.match(/\[\s*\{[\s\S]*\}\s*\]/);
    if (arrayMatch) {
       try {
        return JSON.parse(arrayMatch[0]) as T;
      } catch (e3) {
        console.error("Failed to parse array pattern", e3);
      }
    }
    return null;
  }
}

export const fetchTrendingNews = async (): Promise<NewsItem[]> => {
  try {
    const prompt = `
      Find the top 12 most important and trending news stories from the LAST 24 HOURS in the fields of Culture, Finance, and Technology.
      
      Return a JSON array strictly matching this structure:
      [
        {
          "title": "Headline",
          "summary": "Short 2 sentence summary",
          "category": "Culture" | "Finance" | "Tech",
          "sourceName": "Name of the publisher",
          "imageUrl": "A valid public URL for an image relevant to the news story if found, otherwise null"
        }
      ]
      
      Do not include markdown formatting if possible, just the JSON.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "";
    let items = extractJson<NewsItem[]>(text) || [];
    
    const groundingChunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (groundingChunks && items.length > 0) {
      let urlIndex = 0;
      items = items.map(item => {
        // Find a chunk that might match
        while(urlIndex < groundingChunks.length) {
            const chunk = groundingChunks[urlIndex];
            urlIndex++;
            if (chunk.web?.uri) {
                return { ...item, sourceUrl: chunk.web.uri, sourceName: chunk.web.title || item.sourceName };
            }
        }
        return item;
      });
    }

    return items;
  } catch (error) {
    console.error("Error fetching news:", error);
    return [];
  }
};

export const fetchEntertainment = async (): Promise<MovieItem[]> => {
  try {
    const prompt = `
      Identify 6 currently trending or highly-rated movies and TV shows that are EITHER currently in theaters or recently released on streaming platforms (Netflix, HBO, Disney+, etc.). Focus on a mix of Global and Chinese content.
      
      You MUST find real IMDb and Douban scores if available.
      You MUST try to find a valid, publicly accessible URL for the official poster or a key visual (start with https://).
      
      Return a strictly valid JSON array:
      [
        {
          "title": "Title Name",
          "year": "2024",
          "type": "Movie" or "TV",
          "posterUrl": "https://example.com/poster.jpg",
          "description": "Short engaging synopsis.",
          "imdbRating": "7.5/10",
          "doubanRating": "8.2/10",
          "reviewsSummary": "A sentence summarizing general critic consensus."
        }
      ]
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text || "";
    const items = extractJson<MovieItem[]>(text);
    return items || [];

  } catch (error) {
    console.error("Error fetching entertainment:", error);
    return [];
  }
};
