# CodeMentor AI 🚀

CodeMentor AI is a comprehensive, interactive learning suite designed for students to master programming through personalized AI guidance and challenge-based learning.
![Screenshot](/public/Screenshot1.png)

## Core Features ✨

### 🗺️ Interactive Growth Engine
- **Custom Roadmaps**: Set a learning goal (e.g., "Master Go concurrency") and get a tailored 5-step roadmap.
- **Learning Paths**: Click any step to launch a lesson. Each lesson guides you through **Theory** (AI Flashcards) and **Application** (AI Logic Missions).
- **Flexible Progression**: Skip foundational concepts you already know by manually toggling steps. Reach 100% mastery at your own pace.

![Screenshot](/public/Screenshot4.png)

### 🧪 Logic Lab (Missions)
- **Gap-Fill Challenges**: Test your logic by completing functional code where the AI has removed critical steps.
- **Instant Validation**: Get deep logical feedback from the AI on your solution's correctness and efficiency.
- **Custom Missions**: Enter any specific topic to generate a unique challenge instantly.

<p align="center">
  <img src="/public/Screenshot2.png" width="300" />
  <img src="/public/Screenshot3.png" width="300" />
</p>

### 🧠 Smart Study Tools
- **AI Code Explainer**: High-level breakdowns of complex code snippets, including performance tips and complexity analysis.
- **Flashcard Deck Generator**: Generate study cards for any technical concept to sharpen your memory.
- **Snippet Snapshots**: Save your code progress or interesting snippets to your personal library for quick access later.

<p align="center">
  <img src="/public/Screenshot5.png" width="300" />
  <img src="/public/Screenshot6.png" width="300" />
</p>


### ⏰ Focus & Habits
- **Custom Reminders**: Create your own study schedule with named alerts and specific times.
- **Daily Practice Tracking**: Keep your coding habit alive with a built-in reminder manager.
![Screenshot](/public/Screenshot7.png)

## Tech Stack 🛠️

- **Framework**: React 19 (Hooks & Memoization for performance)
- **Styling**: Tailwind CSS (Glassmorphism & High-contrast UI)
- **AI Engine**: Google Gemini API (@google/genai)
- **Icons**: Lucide React
- **Module System**: Native ES6 Modules with Import Maps

## Getting Started & Deployment 📦

### Prerequisites
To use the AI features, you need a Google Gemini API Key.

### Environment Configuration
The application expects an environment variable `API_KEY`.
- **Local/CI**: Ensure `process.env.API_KEY` is accessible.
- **Vercel/Netlify**: Set `API_KEY` in the project's Environment Variables settings.
- **AI Studio**: The app is designed to work seamlessly with the Gemini API.

### Project Structure
- `index.html`: Main entry point with import maps.
- `App.tsx`: Central logic and interactive learning engine.
- `geminiService.ts`: AI prompt engineering and API interaction layer.
- `types.ts`: Strictly typed interfaces for roadmap and goal tracking.

## License 📄
MIT