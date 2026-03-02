import initSqlJs from 'sql.js/dist/sql-asm.js';
import { saveAs } from 'file-saver';
import JSZip from 'jszip';
import { sha256 } from 'js-sha256';

export const exportToAnki = async (cards, deckName = `GuiniFlash_${new Date().toISOString().split('T')[0]}`) => {
    try {
        console.log("Initializing SQL.js...");
        const SQL = await initSqlJs();
        const db = new SQL.Database();

        // IDs fixos
        const BASIC_MODEL_ID = 1607392319;
        const CLOZE_MODEL_ID = 1607392320;
        const DECK_ID = 1;

        // Criar schema
        db.run(`
            CREATE TABLE col (
                id integer primary key, crt integer not null, mod integer not null,
                scm integer not null, ver integer not null, dty integer not null,
                usn integer not null, ls integer not null, conf text not null,
                models text not null, decks text not null, dconf text not null, tags text not null
            );
            CREATE TABLE notes (
                id integer primary key, guid text not null, mid integer not null,
                mod integer not null, usn integer not null, tags text not null,
                flds text not null, sfld text not null, csum integer not null,
                flags integer not null, data text not null
            );
            CREATE TABLE cards (
                id integer primary key, nid integer not null, did integer not null,
                ord integer not null, mod integer not null, usn integer not null,
                type integer not null, queue integer not null, due integer not null,
                ivl integer not null, factor integer not null, reps integer not null,
                lapses integer not null, left integer not null, odue integer not null,
                odid integer not null, flags integer not null, data text not null
            );
            CREATE TABLE revlog (id integer primary key, cid integer not null, usn integer not null,
                ease integer not null, ivl integer not null, lastIvl integer not null,
                factor integer not null, time integer not null, type integer not null);
            CREATE TABLE graves (usn integer not null, oid integer not null, type integer not null);
            CREATE INDEX ix_notes_usn on notes (usn);
            CREATE INDEX ix_cards_usn on cards (usn);
            CREATE INDEX ix_revlog_usn on revlog (usn);
            CREATE INDEX ix_cards_nid on cards (nid);
            CREATE INDEX ix_cards_sched on cards (did, queue, due);
            CREATE INDEX ix_revlog_cid on revlog (cid);
            CREATE INDEX ix_notes_csum on notes (csum);
        `);

        const now = Date.now();
        const timestamp = (now / 1000) | 0;

        // Basic Model definition
        const basicModel = {
            id: BASIC_MODEL_ID,
            name: "Basic",
            type: 0,
            mod: timestamp,
            usn: -1,
            sortf: 0,
            did: DECK_ID,
            tmpls: [{
                name: "Card 1",
                ord: 0,
                qfmt: "{{Front}}",
                afmt: "{{FrontSide}}\n\n<hr id=answer>\n\n{{Back}}",
                bqfmt: "",
                bafmt: "",
                did: null
            }],
            flds: [
                { name: "Front", ord: 0, sticky: false, rtl: false, font: "Arial", size: 20 },
                { name: "Back", ord: 1, sticky: false, rtl: false, font: "Arial", size: 20 }
            ],
            css: ".card { font-family: arial; font-size: 20px; text-align: center; color: black; background-color: white; }",
            latexPre: "\\documentclass[12pt]{article}\n\\special{papersize=3in,5in}\n\\usepackage[utf8]{inputenc}\n\\usepackage{amssymb,amsmath}\n\\pagestyle{empty}\n\\setlength{\\parindent}{0in}\n\\begin{document}\n",
            latexPost: "\\end{document}",
            req: [[0, "all", [0]]]
        };

        // Cloze Model definition
        const clozeModel = {
            id: CLOZE_MODEL_ID,
            name: "Cloze",
            type: 1,  // 1 = CLOZE
            mod: timestamp,
            usn: -1,
            sortf: 0,
            did: DECK_ID,
            tmpls: [{
                name: "Cloze",
                ord: 0,
                qfmt: "{{cloze:Text}}",
                afmt: "{{cloze:Text}}<br><br>{{Extra}}",
                bqfmt: "",
                bafmt: "",
                did: null
            }],
            flds: [
                { name: "Text", ord: 0, sticky: false, rtl: false, font: "Arial", size: 20 },
                { name: "Extra", ord: 1, sticky: false, rtl: false, font: "Arial", size: 20 }
            ],
            css: ".card { font-family: arial; font-size: 20px; text-align: center; color: black; background-color: white; }\n.cloze { font-weight: bold; color: blue; }",
            latexPre: "\\documentclass[12pt]{article}\n\\special{papersize=3in,5in}\n\\usepackage[utf8]{inputenc}\n\\usepackage{amssymb,amsmath}\n\\pagestyle{empty}\n\\setlength{\\parindent}{0in}\n\\begin{document}\n",
            latexPost: "\\end{document}",
            req: [[0, "all", [0]]]
        };

        // Insert col
        const deckConf = {
            id: 1,
            name: "Default",
            mod: 0,
            usn: 0,
            maxTaken: 60,
            autoplay: true,
            timer: 0,
            replayq: true,
            new: {
                delays: [1, 10],
                ints: [1, 4, 7],
                initialFactor: 2500,
                separate: true,
                order: 1,
                perDay: 20
            },
            lapse: {
                delays: [10],
                mult: 0,
                minInt: 1,
                leechFails: 8,
                leechAction: 0
            },
            rev: {
                perDay: 200,
                ease4: 1.3,
                fuzz: 0.05,
                minSpace: 1,
                ivlFct: 1,
                maxIvl: 36500
            }
        };

        db.run(`INSERT INTO col VALUES (?, ?, ?, ?, 11, 0, -1, 0, ?, ?, ?, ?, ?)`, [
            1,
            timestamp,
            now,
            now,
            JSON.stringify({}),
            JSON.stringify({
                [BASIC_MODEL_ID]: basicModel,
                [CLOZE_MODEL_ID]: clozeModel
            }),
            JSON.stringify({
                1: {
                    id: 1,
                    name: deckName,
                    mod: timestamp,
                    usn: -1,
                    collapsed: false,
                    desc: "",
                    dyn: 0,
                    conf: 1,
                    newToday: [0, 0],
                    revToday: [0, 0],
                    lrnToday: [0, 0],
                    timeToday: [0, 0],
                    extendNew: 10,
                    extendRev: 50
                }
            }),
            JSON.stringify({ 1: deckConf }),
            JSON.stringify({})
        ]);

        console.log("✅ Col inserted");

        // Insert notes and cards
        let successCount = 0;

        for (const card of cards) {
            let fields, flds, sfld, modelId;

            if (card.type === 'Cloze') {
                // Cloze card
                fields = [card.front, card.back || ""];
                flds = fields.join('\x1f');
                sfld = card.front;
                modelId = CLOZE_MODEL_ID;
            } else {
                // Basic card
                fields = [card.front, card.back];
                flds = fields.join('\x1f');
                sfld = card.front;
                modelId = BASIC_MODEL_ID;
            }

            // Generate GUID
            const h = sha256.create();
            h.update(fields.join('__'));
            const guid = h.hex().substring(0, 8);

            db.run(`INSERT INTO notes VALUES (null, ?, ?, ?, -1, ?, ?, ?, 0, 0, '')`, [
                guid,
                modelId,
                timestamp,
                "",
                flds,
                sfld
            ]);

            const result = db.exec("SELECT last_insert_rowid()");
            const noteId = result[0].values[0][0];

            db.run(`INSERT INTO cards VALUES (null, ?, ?, 0, ?, -1, 0, 0, ?, 0, 0, 0, 0, 0, 0, 0, 0, '')`, [
                noteId,
                DECK_ID,
                timestamp,
                noteId
            ]);

            successCount++;
        }

        console.log(`✅ Inserted ${successCount} notes and cards`);

        // Export and download
        const dbData = db.export();
        const zip = new JSZip();
        zip.file("collection.anki2", dbData);
        zip.file("media", "{}");

        // Generate blob with proper MIME type for APKG files
        const blob = await zip.generateAsync({
            type: "blob",
            mimeType: "application/vnd.anki"
        });
        const fileName = `${deckName}.apkg`;

        // Detect if running on mobile device
        const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

        console.log(`📱 Device: ${isMobile ? 'Mobile' : 'Desktop'}`);
        console.log(`📦 File: ${fileName} (${(blob.size / 1024).toFixed(2)} KB)`);

        // Try Web Share API first (best for mobile, allows sharing directly with AnkiDroid)
        if (isMobile && navigator.share) {
            try {
                console.log("🔄 Attempting Web Share API...");

                // Convert blob to File object with proper MIME type
                const file = new File([blob], fileName, {
                    type: 'application/vnd.anki',
                    lastModified: Date.now()
                });

                // Try to share (some browsers don't support canShare)
                const shareData = {
                    files: [file],
                    title: 'Anki Deck',
                    text: `Import this deck into AnkiDroid: ${deckName}`
                };

                // Check if we can share files (if canShare is available)
                if (navigator.canShare) {
                    if (!navigator.canShare(shareData)) {
                        console.warn("⚠️ Cannot share files on this browser");
                        throw new Error("File sharing not supported");
                    }
                }

                await navigator.share(shareData);
                console.log("✅ Export shared successfully!");
                return true;
            } catch (shareError) {
                // User cancelled or share failed
                if (shareError.name === 'AbortError') {
                    console.log("ℹ️ User cancelled share dialog");
                    return false;
                }
                console.warn("⚠️ Web Share API failed:", shareError.message);
                // Fall through to fallback method
            }
        }

        // Fallback 1: Create download link (works better on mobile than file-saver)
        console.log("🔄 Using download link method...");
        try {
            // Create blob with explicit MIME type for download
            const downloadBlob = new Blob([blob], { type: 'application/vnd.anki' });
            const url = URL.createObjectURL(downloadBlob);
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName;
            link.style.display = 'none';

            document.body.appendChild(link);
            link.click();

            // Show user instruction for Android
            if (isMobile) {
                setTimeout(() => {
                    alert(`✅ File downloaded!\n\nTo import into AnkiDroid:\n1. Open AnkiDroid\n2. Tap the menu (⋮)\n3. Select "Import"\n4. Choose "${fileName}"`);
                }, 500);
            }

            // Cleanup
            setTimeout(() => {
                document.body.removeChild(link);
                URL.revokeObjectURL(url);
            }, 100);

            console.log("✅ Export downloaded successfully!");
            return true;
        } catch (downloadError) {
            console.warn("⚠️ Download link method failed:", downloadError);

            // Fallback 2: Use file-saver (original method, works well on desktop)
            console.log("🔄 Using file-saver fallback...");
            saveAs(blob, fileName);
            console.log("✅ Export completed!");
            return true;
        }
    } catch (error) {
        console.error("Export Error:", error);
        alert(`Export failed: ${error.message}`);
        throw error;
    }
};
