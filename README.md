# GuiniFlash

GuiniFlash is a minimalist, AI-powered web application that turns text and images into Anki flashcards locally.

## Features
- **Smart Generation**: Uses Google Gemini to create atomic, high-quality Q&A and Cloze cards.
- **OCR Support**: Extract text from images/screenshots.
- **Instant Export**: Download `.apkg` files ready for AnkiDroid.
- **Privacy First**: API Key is stored in local storage; checks are done client-side.

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Run Locally**
   ```bash
   npm run dev
   ```

3. **Get API Key**
   - You need a Google Gemini API Key.
   - get it here: [Google AI Studio](https://aistudio.google.com/app/apikey)
   - Enter it in the app settings.

## Tech Stack
- React + Vite
- TailwindCSS (Dark Mode)
- Framer Motion
- Tesseract.js (OCR)
- Google Generative AI SDK

## Note on Export
The experimental Anki export relies on `anki-apkg-export`. If you encounter issues, ensure your browser supports modern features.
