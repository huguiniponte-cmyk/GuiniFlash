import { saveAs } from 'file-saver';
import SQL from 'sql.js';

export const exportToAnki = async (cards, deckName = `GuiniFlash_${new Date().toISOString().split('T')[0]}`) => {
    try {
        // FIX: anki-apkg-export expects window.SQL to be available in browser environment
        // and fails to load sql.js via script-loader in Vite.
        if (typeof window !== 'undefined') {
            window.SQL = SQL;
        }

        // Dynamic import to ensure window.SQL is set before access
        const { default: AnkiExport } = await import('anki-apkg-export');

        const apkg = new AnkiExport(deckName);

        // Add cards
        cards.forEach(card => {
            // Basic Model
            // Clean up text
            const front = card.front || "";
            const back = card.back || "";

            apkg.addCard(front, back);
        });

        const zip = await apkg.save();
        saveAs(zip, `${deckName}.apkg`);
        return true;
    } catch (error) {
        console.error("Export Error:", error);
        throw error;
    }
};
