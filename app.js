import { MODULES, HEALTH_TOPICS, FIRST_AID, MEDICINE_SAFETY, BODY_SYSTEMS, QUIZ_QUESTIONS, REGIONAL_CONTACTS, DUBAI_RESOURCES } from "./data.js";
import { answerQuestion, convertUnit, formatNumber } from "./core.js";

const STORAGE = { messages: "healaura.ai.messages.v1", history: "healaura.ai.history.v1", settings: "healaura.ai.settings.v1" };
const safeRead = (key, fallback) => { try { const value = JSON.parse(localStorage.getItem(key)); return value ?? fallback; } catch { return fallback; } };
const initialMessages = [{ role: "assistant", content: "Marhaba. I'm HealAura A.I, your offline health education guide. Ask me about a topic such as sleep, hydration, digestion or the human body. I cannot diagnose or replace professional care.", title: "Welcome" }];
const state = {
  view: "home", sidebarOpen: false, modal: null, toast: "", messages: safeRead(STORAGE.messages, initialMessages),
  history: safeRead(STORAGE.history, []), settings: safeRead(STORAGE.settings, { theme: "dark", font: "standard", reduceMotion: false }),
  isTyping: false, librarySearch: "", libraryCategory: "All topics", selectedBody: "nervous", quizIndex: 0, quizAnswers: {},
  converterGroup: "length", converterValue: "1", converterFrom: "km", converterTo: "mi", symptomResult: "", emergencyRegion: "india"
};
if (!Array.isArray(state.messages) || !state.messages.length) state.messages = [...initialMessages];
if (!Array.isArray(state.history)) state.history = [];
const root = document.getElementById("app");
let toastTimer;

function persist() {
  try {
    localStorage.setItem(STORAGE.messages, JSON.stringify(state.messages.slice(-80)));
    localStorage.setItem(STORAGE.history, JSON.stringify(state.history.slice(0, 30)));
    localStorage.setItem(STORAGE.settings, JSON.stringify(state.settings));
  } catch { /* The app remains usable if browser storage is unavailable. */ }
}
function esc(value) { return String(value ?? "").replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]); }
function showToast(message) { state.toast = message; renderToast(); clearTimeout(toastTimer); toastTimer = setTimeout(() => { state.toast = ""; renderToast(); }, 2600); }
function renderToast() { const current = document.querySelector(".toast"); if (current) current.remove(); if (state.toast) { const node = document.createElement("div"); node.className = "toast"; node.setAttribute("role", "status"); node.textContent = state.toast; document.body.append(node); } }
function navButton(id, icon, label, active = false, note = "") { return `<button class="nav-item ${active ? "active" : ""}" data-view="${id}" ${active ? 'aria-current="page"' : ""}><span class="nav-icon" aria-hidden="true">${icon}</span><span>${label}</span>${note ? `<span class="nav-note">${note}</span>` : ""}</button>`; }
function renderSidebar() {
  return `<aside class="sidebar ${state.sidebarOpen ? "open" : ""}" aria-label="Main navigation">
    <div class="brand"><img class="brand-mark" src="./assets/healaura-mark.svg" alt=""><div><span class="brand-name">HealAura <span>A.I</span></span><span class="brand-sub">Health, made clearer</span></div></div>
    <div class="nav-label">Workspace</div><nav class="nav-list">
      ${navButton("home", "⌂", "Home", state.view === "home")}
      ${navButton("chat", "✦", "AI Health Guide", state.view === "chat")}
      ${navButton("history", "◷", "Recent Questions", state.view === "history", state.history.length ? String(state.history.length) : "")}
      ${navButton("library", "▤", "Health Library", state.view === "library", "60")}
    </nav>
    <div class="nav-label">Explore</div><nav class="nav-list">
      ${navButton("first-aid", "♡", "First Aid", state.view === "first-aid")}
      ${navButton("medicine", "✚", "Medicine Centre", state.view === "medicine")}
      ${navButton("body", "⌘", "Body Explorer", state.view === "body")}
      ${navButton("emergency", "◎", "Emergency Centre", state.view === "emergency")}
      ${navButton("academy", "♙", "Health Academy", state.view === "academy")}
      ${navButton("dubai", "⌖", "Dubai Health", state.view === "dubai")}
    </nav>
    <div class="nav-label">Tools</div><nav class="nav-list">
      ${navButton("converter", "⇄", "Unit Converter", state.view === "converter")}
      ${navButton("symptom", "◉", "Symptom Check-in", state.view === "symptom")}
      ${navButton("settings", "⚙", "Settings", state.view === "settings")}
      ${navButton("about", "ⓘ", "About HealAura", state.view === "about")}
      <button class="nav-item" data-action="clear-session"><span class="nav-icon" aria-hidden="true">⌫</span><span>Clear Session</span></button>
    </nav>
    <div class="sidebar-bottom"><div class="offline-card"><div class="offline-row"><span class="status-dot"></span> Offline knowledge mode</div><p>No live medical feed or remote AI connection. Your saved chat stays in this browser.</p></div><div class="sidebar-footer">HealAura A.I · Educational use only<br>Not a medical service or emergency tool.</div></div>
  </aside>`;
}
function shell(content) {
  document.body.classList.toggle("light-theme", state.settings.theme === "light");
  document.body.classList.toggle("reduce-motion", !!state.settings.reduceMotion);
  document.documentElement.style.setProperty("--font-scale", state.settings.font === "small" ? ".94" : state.settings.font === "large" ? "1.08" : "1");
  return `<div class="app-shell">${renderSidebar()}<div class="mobile-overlay ${state.sidebarOpen ? "visible" : ""}" data-action="close-sidebar" aria-hidden="true"></div><div class="workspace"><header class="topbar"><div class="topbar-left"><button class="icon-button" data-action="toggle-sidebar" aria-label="Open navigation" aria-expanded="${state.sidebarOpen}">☰</button><div class="mobile-brand"><img src="./assets/healaura-mark.svg" alt=""><span>HealAura <span style="color:var(--cyan)">A.I</span></span></div><span class="topbar-context">${pageContext()}</span></div><div class="topbar-right"><span class="topbar-time">${new Intl.DateTimeFormat(undefined, { weekday: "short", month: "short", day: "numeric" }).format(new Date())}</span><span class="status-pill"><span class="status-dot"></span> Offline mode</span><button class="icon-button" data-action="theme-toggle" aria-label="Switch colour theme">${state.settings.theme === "dark" ? "☼" : "☾"}</button></div></header><main id="main-content" tabindex="-1">${content}<p class="footer-note">HealAura A.I provides general health education only. It does not diagnose, prescribe, monitor emergencies or replace a qualified healthcare professional.</p></main></div></div>${state.modal ? renderModal() : ""}`;
}
function pageContext() { const current = [...MODULES, { id: "home", name: "Home" }, { id: "history", name: "Recent Questions" }, { id: "converter", name: "Unit Converter" }, { id: "symptom", name: "Symptom Check-in" }, { id: "settings", name: "Settings" }, { id: "about", name: "About HealAura" }].find((item) => item.id === state.view); return current?.name || "Health workspace"; }
function pageHead(eyebrow, title, subtitle) { return `<div class="page-head"><span class="eyebrow">${eyebrow}</span><h1>${title}</h1><p class="lead">${subtitle}</p></div>`; }
function moduleCard(module) { return `<button class="module-card" data-view="${module.id}" data-tint="${module.tint}"><span class="module-icon" aria-hidden="true">${module.icon}</span><strong>${module.name}</strong><small>${module.description}</small><span class="card-arrow" aria-hidden="true">↗</span></button>`; }
function renderHome() {
  const cards = MODULES.map(moduleCard).join("");
  return `<section class="hero"><div class="hero-content"><span class="eyebrow">Your personal health learning space</span><h1>Health information, <span class="gradient-text">made clearer.</span></h1><p class="lead">A calmer place to understand your health, explore how the body works and learn everyday safety basics — with clear limits and privacy built in.</p><div class="hero-actions"><button class="button" data-view="chat">Start with the Health Guide <span aria-hidden="true">→</span></button><button class="button secondary" data-view="library">Explore the library</button></div><div class="privacy-note"><span class="status-dot"></span> Works offline · No account · Chat history stays on this device</div></div></section>
  <div class="section-head"><div><h2>Your health workspace</h2><p>Eight tools for learning, exploring and staying informed.</p></div><span class="eyebrow">08 modules</span></div><section class="module-grid" aria-label="HealAura modules">${cards}</section>
  <section class="dashboard-lower"><div class="panel panel-pad"><div class="panel-top"><h3>Ask HealAura A.I</h3><span>Offline guide</span></div><p class="lead" style="font-size:.82rem;margin-bottom:15px">Start with a general health topic. Answers come from the built-in learning library, not a live medical AI service.</p><div class="prompt-chips"><button class="prompt-chip" data-prompt="Why is sleep important?">Why is sleep important?</button><button class="prompt-chip" data-prompt="How does the heart work?">How does the heart work?</button><button class="prompt-chip" data-prompt="What is hydration?">What is hydration?</button></div><form class="quick-input" id="quick-chat-form"><input id="quick-chat-input" aria-label="Ask HealAura" placeholder="Ask a general health question…" autocomplete="off"><button class="button" type="submit" aria-label="Send question">Send <span aria-hidden="true">→</span></button></form><p class="privacy-note">⌑ Personal medical concerns should be discussed with a qualified professional.</p></div><div class="panel panel-pad"><div class="panel-top"><h3>At a glance</h3><span>Built for clarity</span></div><div class="stat-stack"><div class="stat-row"><span class="stat-icon">▤</span><div><strong>${HEALTH_TOPICS.length} learning topics</strong><small>Searchable health education library</small></div></div><div class="stat-row"><span class="stat-icon">⌘</span><div><strong>9 body systems</strong><small>Interactive anatomy overview</small></div></div><div class="stat-row"><span class="stat-icon">◷</span><div><strong>${state.history.length} recent questions</strong><small>Stored locally in this browser</small></div></div></div></div></section>`;
}
function renderMessage(message, index) {
  const assistant = message.role === "assistant";
  return `<article class="message ${assistant ? "assistant" : "user"}"><div class="message-meta"><span>${assistant ? "✦ HealAura A.I" : "You"}</span>${message.title && assistant ? `· ${esc(message.title)}` : ""}</div><div class="message-bubble">${esc(message.content)}</div>${assistant ? `<div class="message-tools"><button data-action="copy-message" data-index="${index}" aria-label="Copy response">▣ Copy response</button></div>` : ""}</article>`;
}
function renderChat() {
  return `<div class="chat-layout">${pageHead("AI HEALTH GUIDE", "Ask with confidence.", "Explore general health topics in plain language. This offline guide retrieves from its built-in educational library; it is not a live AI model and cannot assess personal symptoms.")}
    <section class="chat-panel"><div class="chat-panel-head"><div class="assistant-profile"><span class="assistant-avatar">✦</span><div><strong>HealAura A.I Guide</strong><small><span class="status-dot" style="display:inline-block;vertical-align:middle;margin-right:5px"></span> Offline knowledge library</small></div></div><button class="button subtle" data-action="clear-chat">Clear conversation</button></div>
    <div class="chat-stream" id="chat-stream" aria-live="polite">${state.messages.map(renderMessage).join("")}${state.isTyping ? `<div class="message assistant"><div class="message-meta">✦ HealAura A.I · Thinking</div><div class="typing" aria-label="Preparing a response"><i></i><i></i><i></i></div></div>` : ""}</div>
    <div class="chat-suggestions"><button class="prompt-chip" data-prompt="What does the heart do?">What does the heart do?</button><button class="prompt-chip" data-prompt="Why do we need sleep?">Why do we need sleep?</button><button class="prompt-chip" data-prompt="How can I read a medicine label?">How do I read a medicine label?</button></div>
    <div class="chat-composer"><form id="chat-form"><textarea id="chat-input" rows="1" aria-label="Write a health education question" placeholder="Ask a general health question…"></textarea><button class="button" type="submit" aria-label="Send message" ${state.isTyping ? "disabled" : ""}>➤</button></form><p class="chat-disclaimer">Educational information only. For personal medical advice, contact a qualified professional. In an emergency, call your local emergency number instead of waiting for an app response.</p></div></section>
  </div>`;
}
function renderFirstAid() {
  const cards = FIRST_AID.map((item, i) => `<article class="info-card"><span class="mini-icon">${item.icon}</span><h3>${item.title}</h3><p>${item.summary}</p><button class="text-button" data-first-aid="${i}">Read safety note →</button></article>`).join("");
  return `${pageHead("FIRST AID", "Know the basics. Act safely.", "Learn general first-aid awareness. This module is not a substitute for accredited practical training or emergency services.")}<div class="notice" style="margin-bottom:17px"><span class="notice-symbol">!</span><div><strong>Emergencies come first</strong><p>If someone may be in immediate danger, call your local emergency number. Do not delay to search for instructions here.</p></div></div><section class="content-grid">${cards}</section>`;
}
function renderLibrary() {
  const categories = ["All topics", ...new Set(HEALTH_TOPICS.map((topic) => topic.category))];
  const filtered = HEALTH_TOPICS.filter((topic) => (state.libraryCategory === "All topics" || topic.category === state.libraryCategory) && `${topic.title} ${topic.summary} ${topic.tags.join(" ")}`.toLowerCase().includes(state.librarySearch.toLowerCase()));
  return `${pageHead("HEALTH LIBRARY", `${HEALTH_TOPICS.length} ways to learn more.`, "Search concise, plain-language explainers across body systems, prevention, everyday wellbeing, symptoms and medicine literacy.")}
    <div class="search-row"><input class="field-input" id="library-search" type="search" value="${esc(state.librarySearch)}" placeholder="Search a topic, body system or keyword…" aria-label="Search health topics"></div>
    <div class="filter-row">${categories.map((category) => `<button class="filter-chip ${state.libraryCategory === category ? "active" : ""}" data-category="${esc(category)}">${esc(category)}</button>`).join("")}</div>
    <p class="privacy-note" style="margin:0 0 14px">Showing ${filtered.length} of ${HEALTH_TOPICS.length} topics · Educational summaries only</p>
    <section class="content-grid" id="topic-grid">${filtered.length ? filtered.map((topic) => `<button class="topic-card" data-topic="${esc(topic.title)}"><small>${esc(topic.category)}</small><strong>${esc(topic.title)}</strong><p>${esc(topic.summary)}</p></button>`).join("") : `<div class="empty-state" style="grid-column:1/-1"><div class="empty-icon">⌕</div><h3>No matching topics</h3><p>Try another keyword or choose a different category.</p></div>`}</section>`;
}
function renderMedicine() {
  return `${pageHead("MEDICINE CENTRE", "Understand medicines. Stay safe.", "A medicine-literacy space covering labels, storage, interactions and when to ask a pharmacist or prescriber.")}
    <div class="notice" style="margin-bottom:17px"><span class="notice-symbol">✚</span><div><strong>No dosing or prescribing advice</strong><p>Do not use this app to select a medicine, calculate a personal dose or change a prescribed plan. A pharmacist or prescriber can check what is right for an individual.</p></div></div>
    <section class="content-grid">${MEDICINE_SAFETY.map((item) => `<article class="info-card"><span class="mini-icon">${item.icon}</span><h3>${item.title}</h3><p>${item.text}</p></article>`).join("")}</section>
    <section class="panel panel-pad" style="margin-top:16px;max-width:800px"><div class="panel-top"><h3>Need help understanding a label?</h3><span>Educational only</span></div><p class="lead" style="font-size:.82rem">Use the exact product packaging and ask a pharmacist about active ingredients, directions, warnings, expiry dates or possible interactions.</p><button class="button secondary" data-view="chat" data-prompt="How do I read a medicine label?">Ask the Health Guide</button></section>`;
}
function renderBody() {
  const selected = BODY_SYSTEMS.find((item) => item.id === state.selectedBody) || BODY_SYSTEMS[0];
  return `${pageHead("BODY EXPLORER", "A closer look at you.", "Select a body system to learn its main role. This is a simplified educational overview, not a medical assessment.")}
    <div class="anatomy-layout"><div class="anatomy-list" role="group" aria-label="Choose a body system">${BODY_SYSTEMS.map((item) => `<button class="anatomy-choice ${item.id === selected.id ? "active" : ""}" data-body="${item.id}" aria-pressed="${item.id === selected.id}"><span>${item.icon}</span><div><strong>${item.name}</strong><small>${item.role}</small></div></button>`).join("")}</div>
    <article class="panel anatomy-detail"><div class="anatomy-visual"><span>${selected.icon}</span></div><span class="eyebrow">${selected.role}</span><h2 style="margin-top:10px">${selected.name}</h2><p class="lead" style="font-size:.9rem">${selected.details}</p><p class="privacy-note">Body systems work together. These summaries simplify complex biology for learning.</p></article></div>`;
}
function renderEmergency() {
  const contact = REGIONAL_CONTACTS[state.emergencyRegion] || REGIONAL_CONTACTS.india;
  return `${pageHead("EMERGENCY CENTRE", "Real emergencies need real help.", "Use official emergency services for urgent situations. HealAura A.I is an educational app and is not monitored by emergency responders.")}
    <section class="emergency-box"><div class="notice-symbol" style="font-size:1.5rem;color:#ff9da5">!</div><h2 style="margin:8px 0">Do not wait for an app reply.</h2><p class="lead" style="font-size:.86rem;color:#d9b8c0">For severe or sudden symptoms, call the emergency service in your current location. Tell the dispatcher where you are and follow their instructions.</p>
    <label class="region-select">Select your current region<select id="emergency-region"><option value="india" ${state.emergencyRegion === "india" ? "selected" : ""}>India</option><option value="uae" ${state.emergencyRegion === "uae" ? "selected" : ""}>United Arab Emirates</option><option value="other">Other location</option></select></label>
    ${contact ? `<div class="emergency-numbers"><div class="emergency-number"><small>${contact.mainLabel}</small><strong>${contact.main}</strong><a href="tel:${contact.main}">Call ${contact.main} ↗</a></div>${contact.secondary ? `<div class="emergency-number"><small>${contact.secondaryLabel}</small><strong>${contact.secondary}</strong><a href="tel:${contact.secondary}">Call ${contact.secondary} ↗</a></div>` : ""}</div><p class="privacy-note">${contact.note} <a href="${contact.source}" target="_blank" rel="noopener noreferrer">Official source ↗</a></p>` : `<div class="symptom-result urgent">Use the emergency number officially recognised where you are. If you are unsure, ask a nearby trusted adult or local authority to help you contact emergency services.</div>`}
    </section><section class="content-grid" style="margin-top:16px"><article class="info-card"><span class="mini-icon">◎</span><h3>Call for urgent help</h3><p>Examples include severe breathing difficulty, collapse, severe bleeding or severe chest pain. This is not a complete list.</p></article><article class="info-card"><span class="mini-icon">⌖</span><h3>Share your location</h3><p>Tell the dispatcher your exact location, nearby landmarks and a callback number if requested.</p></article><article class="info-card"><span class="mini-icon">♧</span><h3>Get a trusted adult</h3><p>If you are a young person or are unsure what to do, ask a nearby trusted adult to assist while emergency services are contacted.</p></article></section>`;
}
function renderAcademy() {
  const finished = state.quizIndex >= QUIZ_QUESTIONS.length;
  const index = Math.min(state.quizIndex, QUIZ_QUESTIONS.length - 1);
  const q = QUIZ_QUESTIONS[index];
  const selected = state.quizAnswers[index];
  const score = Object.entries(state.quizAnswers).filter(([i, choice]) => QUIZ_QUESTIONS[Number(i)]?.answer === choice).length;
  if (finished) return `${pageHead("HEALTH ACADEMY", "Learning grows one answer at a time.", "A short knowledge check. This quiz is for learning, not for assessing anyone's health.")}<section class="panel quiz-card"><div class="empty-state"><div class="empty-icon">✦</div><h2>Quiz complete</h2><p>You answered ${Object.keys(state.quizAnswers).length} questions and got ${score} correct. Review any topic in the Health Library to keep learning.</p><div class="hero-actions" style="justify-content:center"><button class="button" data-action="restart-quiz">Try again</button><button class="button secondary" data-view="library">Open Health Library</button></div></div></section>`;
  return `${pageHead("HEALTH ACADEMY", "Small lessons. Stronger understanding.", "Answer a few general health-literacy questions and see a short explanation after each choice.")}
    <section class="panel quiz-card"><div class="quiz-progress"><span>Question ${index + 1} of ${QUIZ_QUESTIONS.length}</span><div class="progress-track"><span style="width:${(index / QUIZ_QUESTIONS.length) * 100}%"></span></div><span>${score} correct</span></div><h2 style="font-size:1.2rem;line-height:1.45">${q.question}</h2><div class="quiz-options">${q.options.map((option, i) => `<button class="quiz-option ${selected !== undefined && i === q.answer ? "correct" : selected === i ? "incorrect" : ""}" data-quiz-answer="${i}" ${selected !== undefined ? "disabled" : ""}><span class="option-letter">${String.fromCharCode(65 + i)}</span>${option}</button>`).join("")}</div>${selected !== undefined ? `<div class="quiz-feedback" role="status"><strong>${selected === q.answer ? "Correct." : "Not quite."}</strong> ${q.why}</div><button class="button" data-action="next-quiz">${index === QUIZ_QUESTIONS.length - 1 ? "See results" : "Next question →"}</button>` : `<p class="privacy-note">Choose the best answer. You can review the explanation before moving on.</p>`}</section>`;
}
function renderDubai() {
  return `${pageHead("DUBAI HEALTH", "Regional resources, from official sources.", "A starting point for Dubai and UAE healthcare information. These links open external official websites; HealAura does not receive live updates from them.")}
    <div class="notice" style="margin-bottom:17px"><span class="notice-symbol">⌖</span><div><strong>Dubai Health and DHA have different roles</strong><p>Dubai Health operates a network of healthcare institutions. The Dubai Health Authority is the emirate's healthcare regulator. Use the relevant official organisation for the service or information you need.</p></div></div>
    <section class="resource-list">${DUBAI_RESOURCES.map((item) => `<a class="resource-link" href="${item.url}" target="_blank" rel="noopener noreferrer"><span class="resource-icon">↗</span><span><strong>${item.title}</strong><small>${item.description}</small></span><span class="external">Open ↗</span></a>`).join("")}</section>
    <p class="footer-note">For an ambulance in the UAE, the UAE Government lists 998. For other emergencies, consult the current official emergency contacts page or call the appropriate local service.</p>`;
}
function renderHistory() {
  return `${pageHead("RECENT QUESTIONS", "Pick up where you left off.", "Your recent prompts are kept locally in this browser. Clear your session to remove the saved conversation history.")}
    ${state.history.length ? `<div class="history-list">${state.history.map((item, i) => `<div class="history-item"><span class="history-icon">◷</span><button data-history-index="${i}">${esc(item.question)}</button><small>${esc(item.date)}</small></div>`).join("")}</div><div class="hero-actions"><button class="button danger" data-action="clear-history">Clear question history</button><button class="button secondary" data-view="chat">Open assistant</button></div>` : `<div class="panel empty-state"><div class="empty-icon">◷</div><h3>No recent questions yet</h3><p>Questions you ask in the Health Guide will appear here, stored only on this device.</p><div class="hero-actions" style="justify-content:center"><button class="button" data-view="chat">Ask your first question</button></div></div>`}`;
}
function renderConverter() {
  const units = {
    length: [["m", "Metres (m)"], ["km", "Kilometres (km)"], ["cm", "Centimetres (cm)"], ["mm", "Millimetres (mm)"], ["mi", "Miles (mi)"], ["ft", "Feet (ft)"]],
    mass: [["kg", "Kilograms (kg)"], ["g", "Grams (g)"], ["mg", "Milligrams (mg)"], ["lb", "Pounds (lb)"]],
    volume: [["L", "Litres (L)"], ["mL", "Millilitres (mL)"], ["cup", "US cups"], ["floz", "US fluid ounces"]],
    temperature: [["C", "Celsius (°C)"], ["F", "Fahrenheit (°F)"], ["K", "Kelvin (K)"]]
  };
  const options = units[state.converterGroup] || units.length;
  if (!options.some(([unit]) => unit === state.converterFrom)) state.converterFrom = options[0][0];
  if (!options.some(([unit]) => unit === state.converterTo)) state.converterTo = options[1]?.[0] || options[0][0];
  const result = convertUnit(state.converterValue, state.converterFrom, state.converterTo, state.converterGroup);
  const optionHtml = (selected) => options.map(([unit, label]) => `<option value="${unit}" ${selected === unit ? "selected" : ""}>${label}</option>`).join("");
  return `${pageHead("UNIT CONVERTER", "Make everyday conversions simple.", "Convert common length, mass, volume and temperature units. This is a general-purpose converter, not a medical dosing tool.")}
    <section class="panel panel-pad" style="max-width:800px"><div class="form-field" style="max-width:320px;margin-bottom:18px"><label for="converter-group">Conversion type</label><select id="converter-group"><option value="length" ${state.converterGroup === "length" ? "selected" : ""}>Length</option><option value="mass" ${state.converterGroup === "mass" ? "selected" : ""}>Mass</option><option value="volume" ${state.converterGroup === "volume" ? "selected" : ""}>Volume</option><option value="temperature" ${state.converterGroup === "temperature" ? "selected" : ""}>Temperature</option></select></div>
    <div class="converter-grid"><div class="form-field"><label for="converter-value">Value</label><input id="converter-value" class="field-input" type="number" step="any" value="${esc(state.converterValue)}"></div><div class="form-field"><label for="converter-from">From</label><select id="converter-from">${optionHtml(state.converterFrom)}</select></div><div class="form-field"><label for="converter-to">To</label><select id="converter-to">${optionHtml(state.converterTo)}</select></div></div>
    <div class="result-box"><small>Converted value</small><strong id="converter-result">${formatNumber(result)} ${esc(state.converterTo)}</strong></div><p class="privacy-note">Conversions are mathematical estimates. Do not use this tool to calculate medicine doses or treatment amounts.</p></section>`;
}
function renderSymptom() {
  const flags = ["Severe difficulty breathing", "Severe chest pain", "Unconsciousness, collapse or not waking normally", "Severe bleeding", "Sudden weakness on one side or sudden trouble speaking"];
  return `${pageHead("SYMPTOM CHECK-IN", "Pause. Notice. Get the right support.", "A non-diagnostic check-in to help you decide when an app is not enough. Your answers are not saved.")}
    <section class="panel panel-pad" style="max-width:790px"><div class="notice"><span class="notice-symbol">!</span><div><strong>This does not diagnose or triage.</strong><p>For an immediate medical emergency, contact emergency services now. Do not complete this form before seeking urgent help.</p></div></div>
    <form id="symptom-form"><h3 style="margin:23px 0 7px">Is any of this happening right now?</h3><p class="lead" style="font-size:.78rem">Select any that apply. These are examples of emergency warning signs, not a complete list.</p><div class="check-list">${flags.map((flag, i) => `<label class="check-option"><input type="checkbox" name="redflag" value="${i}"><span>${flag}</span></label>`).join("")}</div><button class="button" type="submit">Show safety guidance</button></form>${state.symptomResult ? `<div class="symptom-result ${state.symptomResult === "urgent" ? "urgent" : ""}" role="status">${state.symptomResult === "urgent" ? "One or more emergency warning signs were selected. Call your local emergency number now. Ask a nearby trusted adult to help and follow the emergency dispatcher's instructions. Do not rely on this app." : "No listed emergency warning sign was selected. This does not rule out a medical problem. If symptoms are new, worsening, persistent or worrying, tell a trusted adult and contact a qualified healthcare professional. If the situation becomes severe or urgent, call emergency services."}</div>` : ""}</section>`;
}
function renderSettings() {
  return `${pageHead("SETTINGS", "Make HealAura comfortable to use.", "Adjust the appearance and accessibility of this browser experience. Preferences are stored locally on this device.")}
    <section class="settings-grid"><article class="panel panel-pad"><h3>Appearance</h3><div class="setting-row"><div><strong>Colour theme</strong><small>Switch between dark and light modes.</small></div><button class="button secondary" data-action="theme-toggle">${state.settings.theme === "dark" ? "Dark mode" : "Light mode"} · Switch</button></div><div class="setting-row"><div><strong>Text size</strong><small>Choose a comfortable reading size.</small></div><select id="font-setting"><option value="small" ${state.settings.font === "small" ? "selected" : ""}>Compact</option><option value="standard" ${state.settings.font === "standard" ? "selected" : ""}>Standard</option><option value="large" ${state.settings.font === "large" ? "selected" : ""}>Large</option></select></div><div class="setting-row"><div><strong>Reduce motion</strong><small>Minimise animated effects.</small></div><button class="toggle" data-action="motion-toggle" aria-label="Toggle reduced motion" aria-pressed="${!!state.settings.reduceMotion}"></button></div></article>
    <article class="panel panel-pad"><h3>Privacy and keyboard</h3><div class="setting-row"><div><strong>Local conversation storage</strong><small>History stays in this browser's local storage.</small></div><span class="status-pill">On device</span></div><div class="setting-row"><div><strong>Focus search or chat</strong><small>Use / or Ctrl + K.</small></div><span class="nav-note">⌨</span></div><div class="setting-row"><div><strong>Close an open panel</strong><small>Press Escape.</small></div><span class="nav-note">Esc</span></div><button class="button danger" data-action="clear-session">Clear saved session</button></article></section>`;
}
function renderAbout() {
  return `${pageHead("ABOUT HEALAURA", "A clear guide, with clear limits.", "HealAura A.I is an independent, offline-first educational interface designed to make health information easier to explore.")}
    <section class="panel panel-pad" style="max-width:850px"><div class="brand" style="padding:0 0 20px"><img class="brand-mark" src="./assets/healaura-mark.svg" alt=""><div><span class="brand-name">HealAura <span>A.I</span></span><span class="brand-sub">Health, made clearer</span></div></div><h2>What this version does</h2><p class="lead" style="font-size:.87rem">It offers a curated health-education library, a deterministic offline question matcher, interactive anatomy and quiz modules, basic unit conversions, and links to official regional resources.</p><h3 style="margin-top:24px">What this version does not do</h3><p class="lead" style="font-size:.87rem">It does not run a language model, connect to a clinical database, browse for live updates, diagnose conditions, recommend treatments, prescribe medicines or monitor emergencies. An offline answer may be incomplete; do not treat it as personalised medical guidance.</p><div class="notice" style="margin-top:20px"><span class="notice-symbol">ⓘ</span><div><strong>Medical safety</strong><p>For a personal health concern, contact a qualified healthcare professional. For an emergency, call your local emergency service immediately.</p></div></div></section>`;
}
function renderPage() {
  switch (state.view) {
    case "home": return renderHome(); case "chat": return renderChat(); case "first-aid": return renderFirstAid(); case "library": return renderLibrary(); case "medicine": return renderMedicine(); case "body": return renderBody(); case "emergency": return renderEmergency(); case "academy": return renderAcademy(); case "dubai": return renderDubai(); case "history": return renderHistory(); case "converter": return renderConverter(); case "symptom": return renderSymptom(); case "settings": return renderSettings(); case "about": return renderAbout(); default: state.view = "home"; return renderHome();
  }
}
function renderModal() {
  const modal = state.modal;
  const actions = modal.confirmClear
    ? `<button class="button secondary" data-action="close-modal">Cancel</button><button class="button danger" data-action="confirm-clear">Clear session</button>`
    : `<button class="button secondary" data-action="close-modal">Close</button>`;
  return `<div class="modal-backdrop" data-action="backdrop-close"><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div class="modal-head"><div><span class="modal-category">${esc(modal.category || "HEALTH EDUCATION")}</span><h2 id="modal-title">${esc(modal.title)}</h2></div><button class="icon-button" data-action="close-modal" aria-label="Close dialog">×</button></div><p>${esc(modal.detail || modal.content || "")}</p><div class="modal-actions">${actions}</div></section></div>`;
}
function render() { root.innerHTML = shell(renderPage()); renderToast(); if (state.view === "chat") { const stream = document.getElementById("chat-stream"); if (stream) stream.scrollTop = stream.scrollHeight; } }
function go(view) { state.view = view; state.sidebarOpen = false; state.modal = null; render(); window.scrollTo({ top: 0, behavior: state.settings.reduceMotion ? "auto" : "smooth" }); }
function addHistory(question) {
  state.history = [{ question, date: new Intl.DateTimeFormat(undefined, { month: "short", day: "numeric" }).format(new Date()) }, ...state.history.filter((item) => item.question !== question)].slice(0, 30); persist();
}
function sendMessage(raw) {
  const question = String(raw || "").trim(); if (!question || state.isTyping) return;
  state.messages.push({ role: "user", content: question }); addHistory(question); state.isTyping = true; persist(); if (state.view !== "chat") state.view = "chat"; state.sidebarOpen = false; render();
  window.setTimeout(() => {
    const result = answerQuestion(question);
    state.messages.push({ role: "assistant", content: `${result.title}\n\n${result.content}`, title: result.title, kind: result.kind });
    state.isTyping = false; persist(); render();
  }, 520);
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); showToast("Response copied."); }
  catch { const box = document.createElement("textarea"); box.value = text; document.body.append(box); box.select(); const ok = document.execCommand("copy"); box.remove(); showToast(ok ? "Response copied." : "Copy is not available in this browser."); }
}
function openTopic(title) { const topic = HEALTH_TOPICS.find((item) => item.title === title); if (topic) state.modal = { title: topic.title, category: topic.category, detail: topic.detail }; render(); }
function resetChat() { state.messages = [...initialMessages]; state.history = []; persist(); state.isTyping = false; showToast("Conversation and recent questions cleared."); render(); }
function handleAction(action, element, clickEvent) {
  switch (action) {
    case "toggle-sidebar": state.sidebarOpen = !state.sidebarOpen; render(); break;
    case "close-sidebar": state.sidebarOpen = false; render(); break;
    case "theme-toggle": state.settings.theme = state.settings.theme === "dark" ? "light" : "dark"; persist(); render(); break;
    case "clear-session": state.modal = { title: "Clear this session?", category: "LOCAL DATA", detail: "This removes the saved conversation and recent question history from this browser. Your settings and the built-in health library will remain." }; state.modal.confirmClear = true; render(); break;
    case "confirm-clear": resetChat(); state.modal = null; render(); break;
    case "clear-chat": state.messages = [...initialMessages]; persist(); render(); showToast("Conversation cleared."); break;
    case "clear-history": state.history = []; persist(); render(); showToast("Recent questions cleared."); break;
    case "copy-message": { const message = state.messages[Number(element.dataset.index)]; if (message) copyText(message.content); break; }
    case "close-modal": state.modal = null; render(); break;
    case "backdrop-close": if (element === clickEvent?.target) { state.modal = null; render(); } break;
    case "motion-toggle": state.settings.reduceMotion = !state.settings.reduceMotion; persist(); render(); break;
    case "restart-quiz": state.quizIndex = 0; state.quizAnswers = {}; render(); break;
    case "next-quiz": state.quizIndex += 1; render(); break;
    default: break;
  }
}

root.addEventListener("click", (event) => {
  const actionEl = event.target.closest("[data-action]");
  const viewEl = event.target.closest("[data-view]");
  const promptEl = event.target.closest("[data-prompt]");
  const topicEl = event.target.closest("[data-topic]");
  const categoryEl = event.target.closest("[data-category]");
  const aidEl = event.target.closest("[data-first-aid]");
  const bodyEl = event.target.closest("[data-body]");
  const quizEl = event.target.closest("[data-quiz-answer]");
  const historyEl = event.target.closest("[data-history-index]");
  if (actionEl) { handleAction(actionEl.dataset.action, actionEl, event); return; }
  if (promptEl) { sendMessage(promptEl.dataset.prompt); return; }
  if (topicEl) { openTopic(topicEl.dataset.topic); return; }
  if (categoryEl) { state.libraryCategory = categoryEl.dataset.category; render(); return; }
  if (aidEl) { const item = FIRST_AID[Number(aidEl.dataset.firstAid)]; if (item) { state.modal = { title: item.title, category: "FIRST-AID EDUCATION", detail: item.detail }; render(); } return; }
  if (bodyEl) { state.selectedBody = bodyEl.dataset.body; render(); return; }
  if (quizEl) { if (state.quizAnswers[state.quizIndex] === undefined) { state.quizAnswers[state.quizIndex] = Number(quizEl.dataset.quizAnswer); render(); } return; }
  if (historyEl) { const item = state.history[Number(historyEl.dataset.historyIndex)]; if (item) sendMessage(item.question); return; }
  if (viewEl) { const view = viewEl.dataset.view; const prompt = viewEl.dataset.prompt; go(view); if (prompt) sendMessage(prompt); return; }
});

root.addEventListener("submit", (event) => {
  if (event.target.id === "quick-chat-form") { event.preventDefault(); const input = document.getElementById("quick-chat-input"); sendMessage(input?.value); }
  if (event.target.id === "chat-form") { event.preventDefault(); const input = document.getElementById("chat-input"); sendMessage(input?.value); }
  if (event.target.id === "symptom-form") {
    event.preventDefault(); const checked = [...event.target.querySelectorAll('input[name="redflag"]:checked')]; state.symptomResult = checked.length ? "urgent" : "non-urgent"; render();
  }
});
root.addEventListener("input", (event) => {
  if (event.target.id === "library-search") { state.librarySearch = event.target.value; const cursor = event.target.selectionStart; render(); const next = document.getElementById("library-search"); next?.focus(); next?.setSelectionRange(cursor, cursor); }
  if (event.target.id === "converter-value") { state.converterValue = event.target.value; updateConverterResult(); }
});
root.addEventListener("change", (event) => {
  if (event.target.id === "font-setting") { state.settings.font = event.target.value; persist(); render(); }
  if (event.target.id === "converter-group") { state.converterGroup = event.target.value; state.converterFrom = ""; state.converterTo = ""; render(); }
  if (event.target.id === "converter-from") { state.converterFrom = event.target.value; updateConverterResult(); }
  if (event.target.id === "converter-to") { state.converterTo = event.target.value; updateConverterResult(); }
  if (event.target.id === "emergency-region") { state.emergencyRegion = event.target.value; render(); }
});
function updateConverterResult() { const output = document.getElementById("converter-result"); if (output) { const value = convertUnit(state.converterValue, state.converterFrom, state.converterTo, state.converterGroup); output.textContent = `${formatNumber(value)} ${state.converterTo}`; } }
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") { if (state.modal) { state.modal = null; render(); } else if (state.sidebarOpen) { state.sidebarOpen = false; render(); } }
  if ((event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k")) {
    event.preventDefault(); if (state.view !== "chat") go("chat"); requestAnimationFrame(() => document.getElementById("chat-input")?.focus());
  }
});

render();
