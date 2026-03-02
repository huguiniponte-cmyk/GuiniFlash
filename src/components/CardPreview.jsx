import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, Edit2, Download, Check, RefreshCw, Share2 } from 'lucide-react';

const CardPreview = ({ cards, onUpdateCard, onDeleteCard, onExport, onReset }) => {
    // Detect if running on mobile device
    const [isMobile, setIsMobile] = useState(false);

    useEffect(() => {
        const checkMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        setIsMobile(checkMobile);
    }, []);

    return (
        <div className="w-full max-w-4xl mx-auto space-y-8 pb-20">

            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-white">Generated Cards</h2>
                    <p className="text-slate-400 text-sm">{cards.length} cards ready for export</p>
                </div>
                <div className="flex space-x-3">
                    <button
                        onClick={onReset}
                        className="px-4 py-2 bg-slate-800 text-slate-300 rounded-lg hover:bg-slate-700 transition-colors text-sm font-medium flex items-center gap-2"
                    >
                        <RefreshCw size={16} /> Start Over
                    </button>
                    <button
                        onClick={onExport}
                        className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-500 transition-colors font-bold shadow-lg shadow-green-900/20 flex items-center gap-2"
                    >
                        {isMobile ? (
                            <>
                                <Share2 size={18} /> Export to Anki
                            </>
                        ) : (
                            <>
                                <Download size={18} /> Export to Anki
                            </>
                        )}
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
                <AnimatePresence>
                    {cards.map((card, index) => (
                        <motion.div
                            key={index}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ delay: index * 0.05 }}
                            className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden hover:border-slate-600 transition-colors group"
                        >
                            <div className="p-4 sm:p-6 grid gap-4 sm:grid-cols-2 relative">

                                {/* Delete Button */}
                                <button
                                    onClick={() => onDeleteCard(index)}
                                    className="absolute top-2 right-2 p-2 text-slate-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity"
                                >
                                    <Trash2 size={16} />
                                </button>

                                {/* Front */}
                                <div className="space-y-2">
                                    <label className="text-xs text-blue-400 uppercase font-bold tracking-wider">Front</label>
                                    <textarea
                                        className="w-full bg-slate-900/30 border border-slate-700/50 rounded-lg p-3 text-slate-200 focus:ring-1 focus:ring-blue-500 focus:border-blue-500 outline-none resize-none text-sm min-h-[80px]"
                                        value={card.front}
                                        onChange={(e) => onUpdateCard(index, { ...card, front: e.target.value })}
                                    />
                                </div>

                                {/* Back */}
                                <div className="space-y-2">
                                    <label className="text-xs text-emerald-400 uppercase font-bold tracking-wider">Back</label>
                                    <textarea
                                        className="w-full bg-slate-900/30 border border-slate-700/50 rounded-lg p-3 text-slate-200 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none resize-none text-sm min-h-[80px]"
                                        value={card.back}
                                        onChange={(e) => onUpdateCard(index, { ...card, back: e.target.value })}
                                    />
                                </div>
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            <div className="fixed bottom-6 right-6 sm:hidden">
                <button
                    onClick={onExport}
                    className="w-14 h-14 bg-green-600 text-white rounded-full flex items-center justify-center shadow-2xl shadow-green-900/50"
                >
                    {isMobile ? <Share2 size={24} /> : <Download size={24} />}
                </button>
            </div>
        </div>
    );
};

export default CardPreview;
