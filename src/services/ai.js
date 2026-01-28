import { GoogleGenerativeAI } from "@google/generative-ai";

export const generateCards = async (content, apiKey) => {
    if (!apiKey) {
        throw new Error("API Key is required");
    }

    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const prompt = `
    You are an expert flashcard creator for Anki.
    Analyze the following content and extract the most important concepts.
    Create high-quality, atomic flashcards.
    
    Rules:
    1. One idea per card.
    2. Questions must be specific.
    3. Answers must be objective.
    4. Supported types: "Basic" (Front/Back) or "Cloze" (Fill in the blank).
    5. For Cloze, use {{c1::hidden text}} format.
    6. Return ONLY a JSON array of objects. No markdown formatting.
    7. Language: Portuguese (detected from input, default to Portuguese).
    8. Quantity:
       - Short text: 3-5 cards
       - Medium text: 5-10 cards
       - Long text: 10-15 cards

    Output Format:
    [
      { "front": "Question", "back": "Answer", "type": "Basic" },
      { "front": "Text with {{c1::cloze}}", "back": "", "type": "Cloze" }
    ]

    Content:
    "${content}"
  `;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        const text = response.text();

        // Clean up markdown code blocks if present
        const cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();

        return JSON.parse(cleanText);
    } catch (error) {
        console.error("Error generating cards:", error);
        throw error;
    }
};
