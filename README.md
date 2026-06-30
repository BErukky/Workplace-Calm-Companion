# 🌿 Workplace Calm Companion

An elegant, clinical-grade somatic haven designed for modern professionals to dissolve immediate workplace anxiety, tune cognitive states with Solfeggio soundscapes, and reclaim control of the nervous system in under two minutes.

This full-stack application integrates clean responsive design, procedural audio synthesis, interactive somatic trackers, and server-side artificial intelligence to deliver customized therapeutic desensitizations right at your desk.

---

## ✨ Core Features

*   **🌅 Somatic Welcome Journey**: A cinematic onboarding sequence that registers your name/alias and professional email, establishing a private local sanctuary.
*   **🧠 Nervous System Profiler**: A descriptive form to provide immediate context (your occupation, direct stress triggers like tight deadlines or difficult conversations, and a tactile 1-10 anxiety scale).
*   **⚡ AI-Powered Grounding Engine**: Connects to the **Gemini 3.5 Flash API** to generate targeted, hyper-personalized recovery packages containing:
    *   *Mindful Reframings*: Scientifically grounded explanations of your physical stress response.
    *   *Desk Somatic Releases*: Custom physical movements (shoulder drops, hand shaking, muscle compression) optimized for immediate office use.
    *   *2-Minute Sensory Micro-Breaks*: Actions to disrupt taxing sensory loops.
    *   *Grounding Mantras*: Compassionate self-affirmations.
    *   *Graceful Fallback*: An intelligent local fallback database ensures the app is fully functional even when offline or without API keys.
*   **💨 Somatic Breathing Coach**: An interactive, animated, high-precision visual lung guide running on proven vagal-triggering respiratory loops (Inhale, Hold, Exhale, Hold).
*   **🎵 Resonant Solfeggio Soundscape Mixer**: A customized, built-in soundboard generating high-fidelity procedural wave tones (432Hz Harmony, 528Hz DNA Repair, and White Noise maskers) using the browser's native **Web Audio API**. No heavy static files or external streams needed.
*   **📊 Stress Relief History Ledger**: An interactive personal tracker displaying accumulated stress-reduction metrics, calm gains (before/after deltas), custom reflective journaling entries, and active streaks.

---

## 🏛️ Modular & Clean Architecture

The codebase has been meticulously structured and split out from a singular monolithic screen into a highly maintainable, hierarchical layout that is easy to read, test, and expand:

```text
├── server.ts                       # Full-stack Express server acting as a secure Gemini API proxy gateway
├── src/
│   ├── main.tsx                    # React entry point
│   ├── App.tsx                     # Main coordinator, layout manager, and global state hub
│   ├── index.css                   # Global Tailwind CSS imports & custom display font pairings
│   ├── types.ts                    # Strongly typed global interfaces & enums
│   ├── components/                 # Isolated, single-responsibility UI modules
│   │   ├── WelcomeScreen.tsx       # Cinematic intro and onboarding wizard
│   │   ├── StressProfilerForm.tsx  # Dynamic context collection, triggers, and tactile scale sliders
│   │   ├── GroundingGuideView.tsx  # Interactive AI-guide presenter with step checks & active recovery logging
│   │   ├── BreathingGuide.tsx      # Breath coach with visual scaling motion circles and countdown states
│   │   ├── SoundscapeMixer.tsx     # Frequency mixer with custom volume & oscillator nodes
│   │   └── StressReliefHistory.tsx # Interactive historical stress logs and deletion handlers
│   └── utils/
│       └── synthesizer.ts          # Pure Web Audio API tone synthesis & binaural wave generators
```

---

## 🛠️ Tech Stack & Key Libraries

*   **React 18 + Vite** for high-performance, single-page application delivery.
*   **TypeScript** for absolute type-safety across client components and server schemas.
*   **Express** backend proxying requests to safeguard sensitive API keys and handle system prompts server-side.
*   **Google Gen AI SDK (`@google/genai`)** driving targeted outputs via `gemini-3.5-flash` with guaranteed structured JSON response schemas.
*   **Tailwind CSS** providing precise display typography pairings, balanced negative spacing, and responsive layout structures.
*   **Motion (`motion/react`)** powering smooth, purpose-driven micro-animations and transition states.
*   **Lucide React** for crisp, lightweight, semantic iconography.

---

## 📦 Getting Started

### 1. Configure the Environment
To use the AI-Powered Grounding engine, declare your API key in the environment configuration. Create a `.env` file in the root directory:

```env
# .env
GEMINI_API_KEY=your_gemini_api_key_here
```
*(Note: If no API key is set, the application will gracefully transition to a local clinical database to keep you grounded without interruption).*

### 2. Install Dependencies
```bash
npm install
```

### 3. Run in Development
```bash
npm run dev
```
The application will boot up the full-stack server on `http://localhost:3000`.

### 4. Build for Production
```bash
npm run build
npm start
```
This compiles client-side assets under `/dist` and bundles the Express server with `esbuild` for high-speed deployment.

---

## 🔒 Security & Privacy Notice
We believe your mental wellbeing is highly personal. **Workplace Calm Companion** enforces local client sandbox persistence via standard browser `localStorage`. No stress entries, reflection journals, emails, or names are ever uploaded to, or stored on, an external database server. All raw API profiling context is processed on-the-fly and never persisted by the model.
