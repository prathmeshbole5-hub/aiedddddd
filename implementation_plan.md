# Implementation Plan: Fix Persistent Language Output Issue

## Goal
Resolve the remaining issue where selecting a non‑English language results in blank blackboard content or the avatar speaking incorrect/English text.

## Changes Required
1. **server.cjs**
   - Add detailed logging of the raw AI response before JSON parsing.
   - Wrap `JSON.parse(text)` in a try/catch; on failure, fall back to `generateFallbackContent`.
   - Ensure the `language` parameter passed to `generateFallbackContent` is the full language name (e.g., "Assamese (অসমীয়া)") and that the fallback correctly selects the appropriate localized messages.
2. **src/components/AvatarDemo.tsx**
   - Introduce a helper `getSpeechLocale(code)` that maps language codes to proper BCP‑47 locale strings (e.g., `as` → `as‑IN`).
   - Replace the existing `speakText` implementation to use `getSpeechLocale(selectedLanguage)` instead of the raw code.
   - Add a console log inside `speakText` to confirm which locale is being used.
3. **Fallback Content**
   - Verify that `getLocalTopicContent` receives the language **code** (`selectedLanguage`) and uses the `messages` dictionary correctly. Add a comment for clarity.
4. **Verification**
   - Manual test: run the dev server, open `http://localhost:5173/demo`, select Assamese (or any other Indian language), type a topic, click **Start Teaching**, and confirm:
     * The blackboard displays content in the selected language.
     * The avatar’s speech uses the correct language locale (listen for Assamese pronunciation).
   - Check server console for the new logs confirming the raw AI response and any JSON parse errors.

## Verification Plan
- **Manual Steps**:
  1. Start the dev server (`npm run dev:full`).
  2. Open the demo page.
  3. For each Indian language (Assamese, Bengali, Hindi, Tamil, Telugu, etc.):
     - Select the language.
     - Enter a topic (e.g., "Photosynthesis").
     - Click **Start Teaching**.
     - Verify the blackboard text is in the selected language.
     - Verify the avatar speaks using the correct locale (listen for language‑specific pronunciation).
  4. Observe server console output for logs of the raw AI response and any JSON parse errors.

If any step fails, iterate on the code until the language output is consistent.
