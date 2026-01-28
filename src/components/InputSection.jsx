import React, { useRef, useState } from 'react';
import { Upload, FileText, Sparkles, Image as ImageIcon } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const InputSection = ({ onGenerate, isProcessing }) => {
    const [text, setText] = useState('');
    const [apiKey, setApiKey] = useState(localStorage.getItem('gemini_api_key') || '');
    const [dragActive, setDragActive] = useState(false);
    const fileInputRef = useRef(null);

    // Handle Share Target (PWA)
    React.useEffect(() => {
        const params = new URLSearchParams(window.location.search);
        const sharedTitle = params.get('title');
        const sharedText = params.get('text');
        const sharedUrl = params.get('url');

        let content = '';
        if (sharedTitle) content += sharedTitle + '\n';
        if (sharedText) content += sharedText + '\n';
        if (sharedUrl) content += sharedUrl;

        if (content.trim()) {
            setText(content.trim());
            // Optional: clear params so refresh doesn't keep it? 
            // window.history.replaceState({}, document.title, "/");
        }
    }, []);

    const handleGenerate = () => {
        if (apiKey) localStorage.setItem('gemini_api_key', apiKey);
        onGenerate(text, apiKey);
    };

    const handleFile = async (file) => {
        // Parent handles OCR
        onGenerate(null, apiKey, file);
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setDragActive(true);
        } else if (e.type === "dragleave") {
            setDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleFile(e.dataTransfer.files[0]);
        }
    };

    return (
        <div className="w-full max-w-2xl mx-auto space-y-6">

            {/* API Key Input (Subtle) */}
            <div className="flex flex-col space-y-2">
                <label className="text-xs text-slate-400 uppercase tracking-widest font-semibold ml-1">Configuration</label>
                <input
                    type="password"
                    placeholder="Enter Gemini API Key"
                    className="w-full bg-slate-800/50 border border-slate-700 rounded-lg px-4 py-2 text-sm text-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none transition-all"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                />
            </div>

            <div className="space-y-2">
                <label className="text-xs text-slate-400 uppercase tracking-widest font-semibold ml-1">Source Content</label>

                {/* Text Area */}
                <div className="relative group">
                    <textarea
                        className="w-full h-48 bg-slate-800/80 border border-slate-700 rounded-xl p-4 text-slate-100 placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none resize-none transition-all shadow-lg text-base"
                        placeholder="Paste your text here..."
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                    />
                    <div className="absolute top-4 right-4 text-slate-500">
                        <FileText size={20} />
                    </div>
                </div>
            </div>

            {/* Or Divider */}
            <div className="flex items-center space-x-4 text-slate-600">
                <div className="h-px bg-slate-700 flex-1"></div>
                <span className="text-xs uppercase tracking-wider font-medium">or</span>
                <div className="h-px bg-slate-700 flex-1"></div>
            </div>

            {/* Image Upload Area */}
            <div
                className={`relative border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center transition-all cursor-pointer overflow-hidden group
          ${dragActive ? 'border-blue-500 bg-blue-500/10' : 'border-slate-700 hover:border-slate-500 hover:bg-slate-800/30'}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
            >
                <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
                />
                <div className="bg-slate-800 p-3 rounded-full mb-3 group-hover:scale-110 transition-transform duration-300 shadow-lg">
                    <ImageIcon className="text-blue-400" size={24} />
                </div>
                <p className="text-sm text-slate-400 font-medium">Click to upload or drag image</p>
                <p className="text-xs text-slate-600 mt-1">Supports JPG, PNG (OCR will be applied)</p>
            </div>

            {/* Generate Button */}
            <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleGenerate}
                disabled={isProcessing || (!text && !apiKey)}
                className={`w-full py-4 rounded-xl font-bold text-lg flex items-center justify-center space-x-2 shadow-xl shadow-blue-900/20 transition-all
          ${isProcessing ? 'bg-slate-700 cursor-not-allowed text-slate-400' : 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white'}`}
            >
                {isProcessing ? (
                    <>
                        <svg className="animate-spin h-5 w-5 mr-2 text-white" viewBox="0 0 24 24">
                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        <span>Magic Processing...</span>
                    </>
                ) : (
                    <>
                        <Sparkles size={20} />
                        <span>Generate Flashcards</span>
                    </>
                )}
            </motion.button>
        </div>
    );
};

export default InputSection;
