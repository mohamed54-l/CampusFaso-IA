import fs from "fs";
import path from "path";
import { DEFAULT_KNOWLEDGE_BASE } from "../src/data/defaultKnowledge";
import type { KnowledgeBase } from "../src/types/knowledge";

const DATA_DIR = path.resolve(process.cwd(), "data");
const KNOWLEDGE_FILE = path.join(DATA_DIR, "knowledge.json");

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadKnowledgeBase(): KnowledgeBase {
  ensureDataDir();
  if (!fs.existsSync(KNOWLEDGE_FILE)) {
    saveKnowledgeBase(DEFAULT_KNOWLEDGE_BASE);
    return structuredClone(DEFAULT_KNOWLEDGE_BASE);
  }
  try {
    const raw = fs.readFileSync(KNOWLEDGE_FILE, "utf8");
    const parsed = JSON.parse(raw) as Partial<KnowledgeBase>;
    return {
      campaignTitle: parsed.campaignTitle || DEFAULT_KNOWLEDGE_BASE.campaignTitle,
      disclaimer: parsed.disclaimer || DEFAULT_KNOWLEDGE_BASE.disclaimer,
      faqs: Array.isArray(parsed.faqs) ? parsed.faqs : DEFAULT_KNOWLEDGE_BASE.faqs,
      campaignDates: Array.isArray(parsed.campaignDates)
        ? parsed.campaignDates
        : DEFAULT_KNOWLEDGE_BASE.campaignDates,
      articles: Array.isArray(parsed.articles)
        ? parsed.articles
        : DEFAULT_KNOWLEDGE_BASE.articles,
      rubriques: Array.isArray(parsed.rubriques)
        ? parsed.rubriques
        : DEFAULT_KNOWLEDGE_BASE.rubriques,
      contacts: parsed.contacts || DEFAULT_KNOWLEDGE_BASE.contacts,
    };
  } catch {
    saveKnowledgeBase(DEFAULT_KNOWLEDGE_BASE);
    return structuredClone(DEFAULT_KNOWLEDGE_BASE);
  }
}

export function saveKnowledgeBase(kb: KnowledgeBase): void {
  ensureDataDir();
  const tmpPath = `${KNOWLEDGE_FILE}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(kb, null, 2), "utf8");
  fs.renameSync(tmpPath, KNOWLEDGE_FILE);
}

export function resetKnowledgeBase(): KnowledgeBase {
  const fresh = structuredClone(DEFAULT_KNOWLEDGE_BASE);
  saveKnowledgeBase(fresh);
  return fresh;
}
