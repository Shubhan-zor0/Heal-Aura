import { HEALTH_TOPICS } from "./data.js";

const EMERGENCY_PATTERNS = [
  /can't breathe|cannot breathe|severe breathing|not breathing normally/i,
  /severe chest pain|crushing chest pain/i,
  /unconscious|not waking|unresponsive|collapsed/i,
  /severe bleeding|bleeding heavily/i,
  /sudden weakness on one side|face drooping|sudden trouble speaking/i
];

export function answerQuestion(question) {
  const text = String(question || "").trim();
  if (!text) return { kind: "fallback", title: "What would you like to learn about?", content: "Try asking about sleep, hydration, digestion, the heart, breathing, medicine labels or another topic in the Health Library." };

  if (EMERGENCY_PATTERNS.some((pattern) => pattern.test(text))) {
    return {
      kind: "emergency",
      title: "Please get emergency help now",
      content: "This may describe a medical emergency. Do not wait for an app response. Call your local emergency number now, tell the dispatcher your location and what is happening, and follow their instructions. If you are with someone, ask a nearby trusted adult to help."
    };
  }

  const normalised = text.toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ").trim();
  const ranked = HEALTH_TOPICS.map((topic) => {
    const phrases = [topic.title, ...topic.tags].map((item) => item.toLowerCase());
    const score = phrases.reduce((total, phrase) => {
      if (normalised.includes(phrase)) return total + (phrase.includes(" ") ? 3 : 2);
      return total;
    }, 0);
    return { topic, score };
  }).sort((a, b) => b.score - a.score);

  if (ranked[0]?.score > 0) {
    const topic = ranked[0].topic;
    return { kind: "education", title: topic.title, content: topic.detail, sourceTitle: "HealAura Health Library", category: topic.category };
  }

  return {
    kind: "fallback",
    title: "I don't have a dependable offline reference for that yet",
    content: "This version uses a small, built-in educational library and does not connect to a live AI model or the internet. Try a broader topic from the Health Library, or ask a qualified healthcare professional about a personal health concern."
  };
}

const UNIT_GROUPS = {
  length: { m: 1, km: 1000, cm: 0.01, mm: 0.001, mi: 1609.344, ft: 0.3048 },
  mass: { kg: 1, g: 0.001, mg: 0.000001, lb: 0.45359237 },
  volume: { L: 1, mL: 0.001, cup: 0.2365882365, floz: 0.0295735296 }
};

export function convertUnit(value, from, to, group) {
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  if (from === to) return number;
  if (group === "temperature") {
    let celsius;
    if (from === "C") celsius = number;
    else if (from === "F") celsius = (number - 32) * 5 / 9;
    else if (from === "K") celsius = number - 273.15;
    else return null;
    if (to === "C") return celsius;
    if (to === "F") return celsius * 9 / 5 + 32;
    if (to === "K") return celsius + 273.15;
    return null;
  }
  const groupUnits = UNIT_GROUPS[group];
  if (!groupUnits || !(from in groupUnits) || !(to in groupUnits)) return null;
  return number * groupUnits[from] / groupUnits[to];
}

export function formatNumber(value) {
  if (value === null || !Number.isFinite(value)) return "—";
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 5 }).format(value);
}
