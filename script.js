/**
 * DSA Mentor — script.js
 * AI-powered DSA learning assistant
 * Uses OpenAI API to generate structured problem breakdowns
 */

"use strict";

// ═══════════════════════════════════════════════════
// CONFIG
// ═══════════════════════════════════════════════════
const CONFIG = {
  API_KEY: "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",
  API_URL: "https://api.groq.com/openai/v1/chat/completions",
  MODEL: "llama-3.3-70b-versatile",
  MAX_TOKENS: 3500,
};

// ═══════════════════════════════════════════════════
// SECTION DEFINITIONS  (icon, colour, display title)
// ═══════════════════════════════════════════════════
const SECTIONS = [
  {
    key: "PROBLEM UNDERSTANDING",
    icon: "🔍",
    color: "blue",
    title: "Problem Understanding",
    subtitle: "What exactly are we solving?",
    wide: false,
  },
  {
    key: "BRUTE FORCE APPROACH",
    icon: "⚒️",
    color: "orange",
    title: "Brute Force Approach",
    subtitle: "The naive solution & why it falls short",
    wide: false,
  },
  {
    key: "OPTIMAL APPROACH",
    icon: "🚀",
    color: "cyan",
    title: "Optimal Approach",
    subtitle: "The efficient insight",
    wide: false,
  },
  {
    key: "DETAILED DRY RUN",
    icon: "🔬",
    color: "purple",
    title: "Detailed Dry Run",
    subtitle: "Step-by-step walkthrough",
    wide: false,
  },
  {
    key: "JAVA CODE",
    icon: "☕",
    color: "yellow",
    title: "Java Solution",
    subtitle: "Clean, interview-ready code",
    wide: true,
    isCode: true,
  },
  {
    key: "COMPLEXITY ANALYSIS",
    icon: "⏱️",
    color: "green",
    title: "Complexity Analysis",
    subtitle: "Time & space breakdown",
    wide: false,
  },
  {
    key: "INTERVIEW EXPLANATION",
    icon: "🎯",
    color: "pink",
    title: "Interview Explanation",
    subtitle: "How to communicate your solution",
    wide: false,
  },
  {
    key: "PATTERN RECOGNITION",
    icon: "🧩",
    color: "indigo",
    title: "Pattern Recognition",
    subtitle: "Which algorithm pattern does this belong to?",
    wide: false,
  },
  {
    key: "REVISION NOTES",
    icon: "📝",
    color: "teal",
    title: "Revision Notes",
    subtitle: "Key takeaways to remember",
    wide: false,
  },
  {
    key: "SIMILAR PROBLEMS",
    icon: "🔗",
    color: "red",
    title: "Similar Problems",
    subtitle: "Practice these next",
    wide: false,
  },
];

// ═══════════════════════════════════════════════════
// STATE
// ═══════════════════════════════════════════════════
const state = {
  isLoading: false,
  lastProblem: "",
  lastResponse: "",
  savedNotes: JSON.parse(localStorage.getItem("dsa_notes") || "[]"),
  lightTheme: localStorage.getItem("dsa_theme") === "light",
};

// ═══════════════════════════════════════════════════
// DOM REFERENCES
// ═══════════════════════════════════════════════════
const $ = (id) => document.getElementById(id);

const DOM = {
  navbar: $("navbar"),
  problemInput: $("problem-input"),
  charCount: $("char-count"),
  analyzeBtn: $("analyze-btn"),
  clearBtn: $("clear-btn"),
  emptyState: $("empty-state"),
  resultsSection: $("results-section"),
  cardsGrid: $("cards-grid"),
  downloadBtn: $("download-notes-btn"),
  saveBtn: $("save-notes-btn"),
  vaultList: $("vault-list"),
  toast: $("toast"),
  themeToggle: $("theme-toggle"),
  canvas: $("particles-canvas"),
};

// ═══════════════════════════════════════════════════
// INIT
// ═══════════════════════════════════════════════════
function init() {
  applyTheme();
  renderVault();
  initParticles();
  initScrollReveal();
  bindEvents();
}

// ═══════════════════════════════════════════════════
// EVENTS
// ═══════════════════════════════════════════════════
function bindEvents() {
  // Navbar scroll
  window.addEventListener("scroll", () => {
    DOM.navbar.classList.toggle("scrolled", window.scrollY > 20);
  });

  // Char counter
  DOM.problemInput.addEventListener("input", () => {
    const len = DOM.problemInput.value.length;
    DOM.charCount.textContent = `${len.toLocaleString()} character${len !== 1 ? "s" : ""}`;
  });

  // Analyze
  DOM.analyzeBtn.addEventListener("click", handleAnalyze);

  // Clear
  DOM.clearBtn.addEventListener("click", () => {
    DOM.problemInput.value = "";
    DOM.charCount.textContent = "0 characters";
    DOM.problemInput.focus();
    showToast("Input cleared", "info");
  });

  // Download notes
  DOM.downloadBtn.addEventListener("click", downloadNotes);

  // Save to vault
  DOM.saveBtn.addEventListener("click", saveToVault);

  // Theme toggle
  DOM.themeToggle.addEventListener("click", toggleTheme);

  // Keyboard shortcut: Ctrl+Enter to analyze
  DOM.problemInput.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === "Enter") handleAnalyze();
  });
}

// ═══════════════════════════════════════════════════
// ANALYZE HANDLER
// ═══════════════════════════════════════════════════
async function handleAnalyze() {
  const problem = DOM.problemInput.value.trim();

  if (!problem) {
    showToast("Please paste a DSA problem first!", "error");
    DOM.problemInput.focus();
    return;
  }

  if (state.isLoading) return;

  state.isLoading = true;
  state.lastProblem = problem;

  setLoadingState(true);
  hideResults();

  try {
    const response = await callOpenAI(problem);
    state.lastResponse = response;
    renderResults(response);
    showToast("Analysis complete! ✨", "success");
    // Smooth scroll to results
    setTimeout(() => {
      DOM.resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 200);
  } catch (err) {
    console.error("API Error:", err);
    showToast(`Error: ${err.message}`, "error");
    DOM.emptyState.classList.remove("hidden");
  } finally {
    state.isLoading = false;
    setLoadingState(false);
  }
}

// ═══════════════════════════════════════════════════
// OPENAI API CALL
// ═══════════════════════════════════════════════════
async function callOpenAI(problem) {
  const systemPrompt = `You are an elite DSA mentor and interview coach. 
You explain problems with deep intuition, not just surface-level solutions.
Your goal: help students understand WHY an approach works, not just memorize it.
Always be structured, clear, and interview-focused.`;

  const userPrompt = `You are my DSA mentor and interview coach. For this coding problem, provide a thorough explanation structured EXACTLY with these numbered section headers (use them verbatim as labels):

1. PROBLEM UNDERSTANDING
2. BRUTE FORCE APPROACH
3. OPTIMAL APPROACH
4. DETAILED DRY RUN
5. JAVA CODE
6. COMPLEXITY ANALYSIS
7. INTERVIEW EXPLANATION
8. PATTERN RECOGNITION
9. REVISION NOTES
10. SIMILAR PROBLEMS

Rules:
- Each section must start with the exact label "N. SECTION NAME" on its own line
- Under JAVA CODE, provide only the clean Java code (no extra prose, just code)
- Focus on deep intuition, "aha" moments, and interview communication
- For SIMILAR PROBLEMS, list 4-6 LeetCode problems with their numbers
- For DRY RUN, trace through a concrete example step-by-step

Problem:
${problem}`;

  const res = await fetch(CONFIG.API_URL, {
    method: "POST",
   headers: {
  "Content-Type": "application/json",
  Authorization: `Bearer ${CONFIG.API_KEY}`,
},
    body: JSON.stringify({
      model: CONFIG.MODEL,
      max_tokens: CONFIG.MAX_TOKENS,
      temperature: 0.7,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    }),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err?.error?.message || `API error ${res.status}`);
  }

  const data = await res.json();
  return data.choices?.[0]?.message?.content || "";
}

// ═══════════════════════════════════════════════════
// PARSE AI RESPONSE INTO SECTIONS
// ═══════════════════════════════════════════════════
function parseResponse(rawText) {
  const parsed = {};

  SECTIONS.forEach((sec, idx) => {
    const num = idx + 1;
    const label = sec.key;

    // Build a regex that matches "N. SECTION LABEL" and captures everything until the next numbered section
    const startRegex = new RegExp(
      `${num}\\.\\s*${label}[\\s\\S]*?(?=\\n(?:[0-9]{1,2})\\.\\s+[A-Z]|$)`,
      "i"
    );

    const match = rawText.match(startRegex);

    if (match) {
      // Strip the header line itself
      let content = match[0]
        .replace(new RegExp(`^${num}\\.\\s*${label}[^\n]*\n?`, "i"), "")
        .trim();
      parsed[label] = content;
    } else {
      // Fallback: try to find content between this header and the next
      const lines = rawText.split("\n");
      let collecting = false;
      const captured = [];

      for (let i = 0; i < lines.length; i++) {
        const line = lines[i];
        const headerMatch = line.match(/^(\d{1,2})\.\s+(.+)/);

        if (headerMatch) {
          const n = parseInt(headerMatch[1]);
          if (n === num) {
            collecting = true;
            continue;
          } else if (n > num && collecting) {
            break;
          }
        }

        if (collecting) captured.push(line);
      }

      if (captured.length > 0) {
        parsed[label] = captured.join("\n").trim();
      }
    }
  });

  return parsed;
}

// ═══════════════════════════════════════════════════
// RENDER RESULTS
// ═══════════════════════════════════════════════════
function renderResults(rawText) {
  const parsed = parseResponse(rawText);

  DOM.cardsGrid.innerHTML = "";
  DOM.emptyState.classList.add("hidden");
  DOM.resultsSection.classList.remove("hidden");

  SECTIONS.forEach((sec, idx) => {
    const content = parsed[sec.key] || "Section content not available. Try re-analyzing the problem.";
    const card = createCard(sec, content, idx);
    DOM.cardsGrid.appendChild(card);
  });

  // Open the first card by default
  const firstHeader = DOM.cardsGrid.querySelector(".card-header");
  if (firstHeader) openCard(firstHeader);
}

// ═══════════════════════════════════════════════════
// CREATE CARD ELEMENT
// ═══════════════════════════════════════════════════
function createCard(sec, content, idx) {
  const card = document.createElement("div");
  card.className = `result-card reveal${sec.wide ? " wide" : ""}`;
  card.style.animationDelay = `${idx * 0.06}s`;

  const header = document.createElement("div");
  header.className = "card-header";
  header.innerHTML = `
    <div class="card-header-left">
      <div class="card-icon ${sec.color}">${sec.icon}</div>
      <div>
        <div class="card-title">${sec.title}</div>
        <div class="card-subtitle">${sec.subtitle}</div>
      </div>
    </div>
    <svg class="card-chevron" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
      <polyline points="6 9 12 15 18 9"/>
    </svg>
  `;

  const body = document.createElement("div");
  body.className = "card-body";

  if (sec.isCode) {
    body.innerHTML = buildCodeBlock(content);
  } else {
    body.innerHTML = `<div class="section-content">${escapeHtml(content)}</div>`;
  }

  header.addEventListener("click", () => toggleCard(header, body));
  card.appendChild(header);
  card.appendChild(body);

  // Trigger scroll reveal
  setTimeout(() => card.classList.add("visible"), 80 + idx * 60);

  return card;
}

// ═══════════════════════════════════════════════════
// CARD TOGGLE
// ═══════════════════════════════════════════════════
function toggleCard(header, body) {
  const isOpen = body.classList.contains("open");
  body.classList.toggle("open", !isOpen);
  header.classList.toggle("open", !isOpen);
}

function openCard(header) {
  const body = header.nextElementSibling;
  body.classList.add("open");
  header.classList.add("open");
}

// ═══════════════════════════════════════════════════
// CODE BLOCK BUILDER WITH SYNTAX HIGHLIGHT
// ═══════════════════════════════════════════════════
function buildCodeBlock(rawCode) {
  const id = "code-" + Date.now();
  const highlighted = syntaxHighlight(rawCode);

  return `
    <div class="code-block">
      <pre id="${id}">${highlighted}</pre>
      <button class="copy-btn" onclick="copyCode('${id}', this)">Copy</button>
    </div>
  `;
}

function syntaxHighlight(code) {
  // Strip markdown fences
  code = code
    .replace(/```java\n?/gi, "")
    .replace(/```\n?/gi, "")
    .trim();

  // Escape HTML first
  code = escapeHtml(code);

  // Apply token highlighting (order matters)
  const rules = [
    // Comments
    [/(\/\/[^\n]*)/g, '<span class="token-comment">$1</span>'],
    // Annotations
    [/(@\w+)/g, '<span class="token-ann">$1</span>'],
    // Strings
    [/("(?:[^"\\]|\\.)*")/g, '<span class="token-str">$1</span>'],
    [/('(?:[^'\\]|\\.)*')/g, '<span class="token-str">$1</span>'],
    // Numbers
    [/\b(\d+(?:\.\d+)?)\b/g, '<span class="token-num">$1</span>'],
    // Keywords
    [
      /\b(public|private|protected|static|void|int|long|double|float|boolean|char|String|byte|short|final|return|new|if|else|for|while|do|switch|case|break|continue|class|interface|extends|implements|import|package|try|catch|finally|throw|throws|null|true|false|this|super|abstract|synchronized|volatile|transient|instanceof|enum)\b/g,
      '<span class="token-kw">$1</span>',
    ],
    // Types (capitalized)
    [/\b([A-Z][a-zA-Z0-9]*)\b/g, '<span class="token-type">$1</span>'],
    // Method calls
    [/(\w+)(?=\s*\()/g, '<span class="token-fn">$1</span>'],
  ];

  rules.forEach(([pattern, replacement]) => {
    // Avoid re-highlighting inside existing spans
    code = code.replace(pattern, (match, ...args) => {
      if (match.includes('<span')) return match;
      return replacement.replace(/\$1/g, args[0] || match);
    });
  });

  return code;
}

// ═══════════════════════════════════════════════════
// COPY CODE
// ═══════════════════════════════════════════════════
window.copyCode = function (id, btn) {
  const pre = document.getElementById(id);
  const text = pre ? pre.innerText : "";
  navigator.clipboard.writeText(text).then(() => {
    btn.textContent = "Copied!";
    btn.classList.add("copied");
    setTimeout(() => {
      btn.textContent = "Copy";
      btn.classList.remove("copied");
    }, 1800);
  });
};

// ═══════════════════════════════════════════════════
// DOWNLOAD NOTES
// ═══════════════════════════════════════════════════
function downloadNotes() {
  if (!state.lastResponse) {
    showToast("No analysis to download yet!", "error");
    return;
  }

  const timestamp = new Date().toLocaleString();
  const content = `# DSA Mentor — Problem Analysis\n_Generated: ${timestamp}_\n\n---\n\n## Problem\n${state.lastProblem}\n\n---\n\n${state.lastResponse}`;
  const blob = new Blob([content], { type: "text/markdown" });
  const url = URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = `dsa-notes-${Date.now()}.md`;
  a.click();
  URL.revokeObjectURL(url);

  showToast("Notes downloaded! 📥", "success");
}

// ═══════════════════════════════════════════════════
// SAVE TO VAULT
// ═══════════════════════════════════════════════════
function saveToVault() {
  if (!state.lastResponse) {
    showToast("No analysis to save yet!", "error");
    return;
  }

  const title = state.lastProblem.split("\n")[0].slice(0, 80) + "…";
  const entry = {
    id: Date.now(),
    title,
    problem: state.lastProblem,
    response: state.lastResponse,
    savedAt: new Date().toISOString(),
  };

  state.savedNotes.unshift(entry);
  if (state.savedNotes.length > 20) state.savedNotes.pop(); // cap at 20
  localStorage.setItem("dsa_notes", JSON.stringify(state.savedNotes));

  renderVault();
  showToast("Saved to Notes Vault! 🗄️", "success");
}

// ═══════════════════════════════════════════════════
// RENDER VAULT
// ═══════════════════════════════════════════════════
function renderVault() {
  if (state.savedNotes.length === 0) {
    DOM.vaultList.innerHTML = `
      <div class="vault-empty">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5">
          <rect x="3" y="3" width="18" height="18" rx="2"/>
          <path d="M3 9h18"/><path d="M9 21V9"/>
        </svg>
        <p>No saved notes yet. Analyze a problem and save it!</p>
      </div>`;
    return;
  }

  DOM.vaultList.innerHTML = state.savedNotes
    .map(
      (note) => `
    <div class="vault-item" id="vault-${note.id}">
      <div class="vault-item-info">
        <div class="vault-title">${escapeHtml(note.title)}</div>
        <div class="vault-meta">${new Date(note.savedAt).toLocaleString()}</div>
      </div>
      <div class="vault-actions">
        <button class="vault-btn view" onclick="loadVaultNote(${note.id})">View</button>
        <button class="vault-btn del" onclick="deleteVaultNote(${note.id})">Delete</button>
      </div>
    </div>
  `
    )
    .join("");
}

window.loadVaultNote = function (id) {
  const note = state.savedNotes.find((n) => n.id === id);
  if (!note) return;

  DOM.problemInput.value = note.problem;
  DOM.charCount.textContent = `${note.problem.length.toLocaleString()} characters`;
  state.lastProblem = note.problem;
  state.lastResponse = note.response;
  renderResults(note.response);

  document
    .getElementById("input-section")
    .scrollIntoView({ behavior: "smooth" });
  showToast("Note loaded! 📋", "info");
};

window.deleteVaultNote = function (id) {
  state.savedNotes = state.savedNotes.filter((n) => n.id !== id);
  localStorage.setItem("dsa_notes", JSON.stringify(state.savedNotes));
  renderVault();
  showToast("Note deleted", "info");
};

// ═══════════════════════════════════════════════════
// THEME TOGGLE
// ═══════════════════════════════════════════════════
function toggleTheme() {
  state.lightTheme = !state.lightTheme;
  applyTheme();
  localStorage.setItem("dsa_theme", state.lightTheme ? "light" : "dark");
}

function applyTheme() {
  document.body.classList.toggle("light", state.lightTheme);
  DOM.themeToggle.textContent = state.lightTheme ? "●" : "◑";
}

// ═══════════════════════════════════════════════════
// UI HELPERS
// ═══════════════════════════════════════════════════
function setLoadingState(loading) {
  const btn = DOM.analyzeBtn;
  const text = btn.querySelector(".btn-text");
  const loader = btn.querySelector(".btn-loader");
  const arrow = btn.querySelector(".btn-arrow");

  btn.disabled = loading;

  if (loading) {
    text.textContent = "Analyzing...";
    loader.classList.remove("hidden");
    arrow.classList.add("hidden");
  } else {
    text.textContent = "Analyze Problem";
    loader.classList.add("hidden");
    arrow.classList.remove("hidden");
  }
}

function hideResults() {
  DOM.resultsSection.classList.add("hidden");
  DOM.emptyState.classList.remove("hidden");
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

// ═══════════════════════════════════════════════════
// TOAST NOTIFICATION
// ═══════════════════════════════════════════════════
let toastTimer;

function showToast(message, type = "info") {
  clearTimeout(toastTimer);
  DOM.toast.textContent = message;
  DOM.toast.className = `toast ${type} show`;
  toastTimer = setTimeout(() => DOM.toast.classList.remove("show"), 3000);
}

// ═══════════════════════════════════════════════════
// SCROLL REVEAL
// ═══════════════════════════════════════════════════
function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add("visible");
        }
      });
    },
    { threshold: 0.1 }
  );

  document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
}

// ═══════════════════════════════════════════════════
// PARTICLES CANVAS
// ═══════════════════════════════════════════════════
function initParticles() {
  const canvas = DOM.canvas;
  const ctx = canvas.getContext("2d");

  let W, H, particles;

  function resize() {
    W = canvas.width = window.innerWidth;
    H = canvas.height = window.innerHeight;
  }

  function createParticles() {
    const count = Math.floor((W * H) / 16000);
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * W,
      y: Math.random() * H,
      r: Math.random() * 1.5 + 0.3,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      opacity: Math.random() * 0.5 + 0.1,
    }));
  }

  function drawLine(a, b, dist, maxDist) {
    const alpha = (1 - dist / maxDist) * 0.2;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.strokeStyle = `rgba(99,179,237,${alpha})`;
    ctx.lineWidth = 0.6;
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    const maxDist = 130;

    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];

      // Move
      p.x += p.vx;
      p.y += p.vy;

      // Bounce
      if (p.x < 0 || p.x > W) p.vx *= -1;
      if (p.y < 0 || p.y > H) p.vy *= -1;

      // Draw dot
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(99,179,237,${p.opacity})`;
      ctx.fill();

      // Connect nearby particles
      for (let j = i + 1; j < particles.length; j++) {
        const q = particles[j];
        const dx = p.x - q.x;
        const dy = p.y - q.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < maxDist) drawLine(p, q, dist, maxDist);
      }
    }

    requestAnimationFrame(draw);
  }

  resize();
  createParticles();
  draw();

  window.addEventListener("resize", () => {
    resize();
    createParticles();
  });
}

// ═══════════════════════════════════════════════════
// START
// ═══════════════════════════════════════════════════
document.addEventListener("DOMContentLoaded", init);
