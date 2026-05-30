# Adding Three Numbers — Intellia SG

A complete interactive Grade 2 Math lesson module for **Adding Three Numbers**, built with React + Vite. Matches the visual design of [numberbound.vercel.app](https://numberbound.vercel.app) with the same dark-purple UI, animated mascot, 5-phase learning journey, ElevenLabs narration pipeline, and gamified quiz system.

---

## 🗂 Project Structure

```
adding-three-numbers/
├── api/
│   └── elevenlabs.js           # Vercel serverless proxy for ElevenLabs TTS
├── public/
│   └── assets/audio/           # Pre-generated .mp3 narration files
├── scripts/
│   ├── generate_audio.js       # Offline ElevenLabs audio generation
│   └── clean_audio.js          # Remove orphaned audio files
├── src/
│   ├── components/
│   │   ├── phases/
│   │   │   ├── WonderPhase.jsx     # Phase 1 — Mystery balloon question
│   │   │   ├── StoryPhase.jsx      # Phase 2 — Maya's fruit stall narrative
│   │   │   ├── SimulatePhase.jsx   # Phase 3 — 3 interactive stations
│   │   │   ├── PlayPhase.jsx       # Phase 4 — 100 questions, 10 worlds
│   │   │   └── ReflectPhase.jsx    # Phase 5 — AI-powered journaling
│   │   ├── gamification/
│   │   │   ├── XPTracker.jsx
│   │   │   ├── StreakCounter.jsx
│   │   │   ├── XPFloater.jsx
│   │   │   └── BadgePanel.jsx
│   │   ├── shared/
│   │   │   ├── ThreePartBond.jsx   # Three-addend number bond diagram
│   │   │   └── Confetti.jsx
│   │   ├── IntroScreen.jsx
│   │   └── ProgressMap.jsx         # 5-dot phase tracker
│   ├── data/
│   │   ├── questionBank.js         # 100 questions across 10 types
│   │   └── storyContent.js         # Story panel data
│   ├── utils/
│   │   ├── audio.js                # ElevenLabs + Web Speech API engine
│   │   ├── audioMap.js             # Auto-generated text → .mp3 map
│   │   ├── narration.js            # Phase narration segment builders
│   │   ├── shuffle.js              # Fisher-Yates shuffle
│   │   ├── scoring.js              # XP, stars, distractor generation
│   │   └── badgeEngine.js          # Badge unlock logic + definitions
│   ├── App.jsx                     # Root with global useReducer state
│   ├── App.css                     # Full design system (CSS variables)
│   └── main.jsx
├── index.html
├── vite.config.js
├── vercel.json
└── package.json
```

---

## 🚀 Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Create `.env.local` in the project root:
```env
VITE_ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
ELEVENLABS_API_KEY=your_elevenlabs_api_key_here
```

### 3. (Optional) Pre-generate audio files
```bash
node scripts/generate_audio.js
```
This calls ElevenLabs, saves `.mp3` files to `public/assets/audio/`, and updates `src/utils/audioMap.js`.

> **Without this step**, the app falls back to the browser's built-in Web Speech API (free, no API key needed).

### 4. Run development server
```bash
npm run dev
```
Visit [http://localhost:3000](http://localhost:3000)

### 5. Build for production
```bash
npm run build
```

---

## 🌐 Deploy to Vercel

```bash
npm install -g vercel
vercel
```

Set environment variables in the Vercel dashboard:
- `ELEVENLABS_API_KEY` — your ElevenLabs key (server-side, safe)

---

## 🎓 Learning Phases

| Phase | Description |
|-------|-------------|
| 🔍 **Wonder** | Mystery balloon question to spark curiosity |
| 📖 **Story** | 5-panel narrative — Maya at the fruit stall with 3 strategies |
| ✏️ **Simulate** | 3 interactive stations: Counter Collector, Ten-Frame Builder, Number Race |
| 🎮 **Play** | 100 questions across 10 worlds with XP, streaks, badges |
| 📓 **Reflect** | AI-powered journaling with Claude Sonnet feedback |

---

## 🎙 Audio Pipeline

The app uses a **3-tier audio system**:
1. **Static `.mp3` files** — pre-generated offline, zero latency
2. **ElevenLabs API** — dynamic generation via `/api/elevenlabs` proxy
3. **Web Speech API** — browser fallback, no API key required

Voice: **Alice** (`Xb7hH8MSUJpSbSDYk0k2`) via ElevenLabs `eleven_multilingual_v2`

Six narration styles with distinct voice settings: `celebration`, `encouragement`, `question`, `emphasis`, `thinking`, `statement/instruction`

---

## 🎮 Gamification

- **XP System**: 5–15 XP per correct answer (more for first-try / no-hint)
- **Streak Counter**: Consecutive correct answers
- **10 Worlds**: Balloon Park → Celebration Hall, 10 questions each
- **Stars**: 1–3 stars per world based on score
- **8 Badges**: Unlocked by milestones (first correct, streak, perfect world, etc.)
- **2-Level Hints**: Progressive hints without giving away the answer

---

## 📝 Adding Questions

Add to `src/data/questionBank.js`:
```js
{
  id: 'Q_NEW',
  type: 'three_addends',
  world: 0,
  difficulty: 1,
  a: 3, b: 4, c: 6, sum: 13,
  missingSlot: 'sum',
  questionText: 'What is 3 + 4 + 6?',
  visual: 'sentence',
  options: [11, 12, 13, 14],
  correctAnswer: 13,
  hint1: 'Try adding 4 and 6 first.',
  hint2: '4 + 6 = 10. Now add 3 more.',
  explanation: '3 + 4 + 6 = 13. Make a 10: 4 + 6 = 10, then 10 + 3 = 13.',
  makeATenPair: [4, 6],
}
```

---

## 🧰 Tech Stack

- **React 18** + **Vite 5**
- **CSS Variables** design system (no external UI library)
- **ElevenLabs** TTS with Web Speech API fallback
- **Claude Sonnet** for AI reflect responses
- **Vercel** serverless functions for API proxying
- **Google Fonts**: Fredoka One + Nunito
