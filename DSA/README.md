# DSA Mentor

An AI-powered DSA (Data Structures & Algorithms) learning assistant that generates structured problem breakdowns — from brute force to optimal solutions, with full dry runs and interview tips.

## Features

- **AI-Powered Analysis** — Paste any DSA problem and get a 10-section structured breakdown via Groq AI (LLaMA 3.3 70B)
- **Comprehensive Sections** — Problem Understanding, Brute Force, Optimal Approach, Detailed Dry Run, Java Code, Complexity Analysis, Interview Explanation, Pattern Recognition, Revision Notes, Similar Problems
- **Interactive Cards** — Collapsible sections with syntax-highlighted code blocks
- **Notes Vault** — Save/load analyses locally in your browser (localStorage)
- **Export Notes** — Download analysis as Markdown files
- **Dark/Light Theme** — Toggle between themes
- **Particle Animation** — Interactive background canvas

## Usage

1. Open `index.html` in a browser (no build step required)
2. Paste a DSA problem in the text area
3. Click **Analyze Problem** (or press `Ctrl+Enter`)
4. Browse the generated sections — click card headers to expand/collapse
5. Save notable analyses to the Notes Vault or download as `.md`

## Tech Stack

- Vanilla HTML/CSS/JS (no frameworks)
- [Groq API](https://groq.com) (LLaMA 3.3 70B) for AI analysis
- Google Fonts: Syne, JetBrains Mono, DM Sans
- Canvas-based particle system

## Files

| File | Purpose |
|------|---------|
| `index.html` | Main application layout |
| `style.css` | All styles (dark/light theme, responsive, animations) |
| `script.js` | Application logic (API calls, UI, vault, particles) |

## API Key

The app uses Groq API. The key is configured in `script.js` under the `CONFIG` object. Replace it with your own key if needed.

## License

MIT
