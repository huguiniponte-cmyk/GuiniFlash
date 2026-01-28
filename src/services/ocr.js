import Tesseract from 'tesseract.js';

export const extractTextFromImage = async (imageFile) => {
    try {
        // Recognize both Portuguese and English
        const result = await Tesseract.recognize(
            imageFile,
            'por+eng',
            {
                logger: m => console.log(m)
            }
        );
        return result.data.text;
    } catch (error) {
        console.error("OCR Error:", error);
        throw error;
    }
};
