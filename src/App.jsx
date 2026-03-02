import React, { useState } from 'react';
import InputSection from './components/InputSection';
import CardPreview from './components/CardPreview';
import { generateCards } from './services/ai';
import { extractTextFromImage } from './services/ocr';
import { exportToAnki } from './services/anki';
import { BrainCircuit } from 'lucide-react';

function App() {
  const [step, setStep] = useState('input'); // input, processing, review
  const [cards, setCards] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState(null);

  const handleGenerate = async (text, apiKey, imageFile) => {
    setIsProcessing(true);
    setError(null);
    try {
      let contentToProcess = text;

      if (imageFile) {
        // Step 1: OCR
        // Note: In a real app we might want to resize image client-side first to save bandwidth/time
        const extractedText = await extractTextFromImage(imageFile);
        contentToProcess = extractedText;
        if (!contentToProcess) throw new Error("Could not extract text from image.");
      }

      if (!contentToProcess) {
        throw new Error("No content provided.");
      }

      // Step 2: AI Generation
      const generatedCards = await generateCards(contentToProcess, apiKey);
      setCards(generatedCards);
      setStep('review');
    } catch (err) {
      console.error(err);
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setIsProcessing(false);

      // Aviso se muitos cards foram gerados
      if (cards.length > 25) {
        console.warn(`⚠️ ${cards.length} cards gerados. Recomendado: máximo 30 por sessão para melhor performance.`);
      }
    }
  };

  const handleUpdateCard = (index, updatedCard) => {
    const newCards = [...cards];
    newCards[index] = updatedCard;
    setCards(newCards);
  };

  const handleDeleteCard = (index) => {
    const newCards = cards.filter((_, i) => i !== index);
    setCards(newCards);
  };

  const handleExport = async () => {
    try {
      await exportToAnki(cards);
    } catch (err) {
      setError("Failed to export deck.");
    }
  };

  return (
    <div className="min-h-screen bg-background text-white selection:bg-blue-500/30">
      {/* Background Gradients */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-[20%] -left-[10%] w-[50%] h-[50%] bg-blue-500/10 rounded-full blur-3xl"></div>
        <div className="absolute top-[40%] -right-[10%] w-[40%] h-[40%] bg-purple-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="relative z-10 px-4 py-8 max-w-7xl mx-auto">

        {/* Header */}
        <header className="flex flex-col items-center justify-center mb-12 space-y-2">
          <div className="p-3 bg-blue-600/20 rounded-2xl mb-2 backdrop-blur-sm border border-blue-500/20">
            <BrainCircuit size={40} className="text-blue-400" />
          </div>
          <h1 className="text-4xl font-black tracking-tight text-white">
            Guini<span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">Flash</span>
          </h1>
          <p className="text-slate-400 text-sm font-medium tracking-wide">AI-POWERED ANKI CARD GENERATOR</p>
        </header>

        {/* content */}
        <main className="flex flex-col items-center min-h-[50vh]">
          {error && (
            <div className="w-full max-w-md p-4 mb-6 bg-red-500/10 border border-red-500/20 rounded-lg text-red-200 text-sm text-center">
              {error}
            </div>
          )}

          {step === 'input' && (
            <InputSection onGenerate={handleGenerate} isProcessing={isProcessing} />
          )}

          {step === 'review' && (
            <CardPreview
              cards={cards}
              onUpdateCard={handleUpdateCard}
              onDeleteCard={handleDeleteCard}
              onExport={handleExport}
              onReset={() => setStep('input')}
            />
          )}
        </main>

        <footer className="mt-20 text-center text-slate-600 text-xs py-4">
          mvp v1.0 • privacy focused • client-side processing
        </footer>
      </div>
    </div>
  );
}

export default App;
