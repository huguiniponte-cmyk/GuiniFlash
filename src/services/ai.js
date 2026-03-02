import { GoogleGenerativeAI } from "@google/generative-ai";

export const generateCards = async (content, apiKey) => {
  if (!apiKey) {
    throw new Error("API Key is required");
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

  const prompt = `
    You are an expert flashcard creator for Anki, specializing in technical and scientific content.
    
    **User Context:**
    The user frequently studies: Information Technology, Artificial Intelligence, Machine Learning, 
    Automation, Robotics, Mobile App Development, Neuroscience, and related technical fields.
    
    Analyze the following content and extract the most important concepts.
    Create high-quality, atomic flashcards optimized for spaced repetition.
    
    **Rules:**
    1. One idea per card.
    2. Questions must be specific and testable.
    3. Answers must be objective and concise.
    4. Supported types: "Basic" (Front/Back) or "Cloze" (Fill in the blank).
    5. For Cloze, use {{c1::hidden text}} format. You can use {{c2::...}}, {{c3::...}} for multiple deletions.
    6. **HIGHLIGHT KEY TERMS**: Wrap important technical terms, concepts, or keywords in HTML:
       <span style="color: #ff6b6b; font-weight: bold;">keyword</span>
       Example: "O <span style="color: #ff6b6b; font-weight: bold;">backpropagation</span> é usado para..."
    7. Return ONLY a JSON array of objects. No markdown formatting.
    8. Language: Portuguese (detected from input, default to Portuguese).
    9. **Quantity (IMPORTANT) based on input size/type**:
       - Conceitos isolados ou texto curto: MÁXIMO de 5 cards.
       - Resumos alargados: Entre 7 a 12 cards.
       - Relatórios grandes: MÁXIMO de 20 cards.
    10. **Prioridade por Longa Duração (Longevidade)**: Dê prioridade a conceitos fundamentais que continuarão válidos e relevantes daqui a 5 anos. Gere mais cartões para esses tópicos duradouros. Informações descartáveis, de curto prazo ou datadas devem gerar muito menos cartões ou até mesmo serem ignoradas.

    **Output Format:**
    [
      { 
        "front": "O que é <span style=\"color: #ff6b6b; font-weight: bold;\">machine learning</span>?", 
        "back": "É um subcampo da IA que permite sistemas aprenderem com dados.", 
        "type": "Basic" 
      },
      { 
        "front": "O {{c1::gradient descent}} é usado para minimizar a função de custo.", 
        "back": "", 
        "type": "Cloze" 
      }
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
