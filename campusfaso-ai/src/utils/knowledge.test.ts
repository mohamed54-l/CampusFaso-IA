import test from "node:test";
import assert from "node:assert/strict";
import {
  buildAssistantSystemInstruction,
  filterArticlesByTheme,
  filterFaqsByQuery,
  isSafeHttpUrl,
  validateArticleInput,
  validateCampaignDateInput,
  validateFaqInput,
} from "./knowledge";
import { DEFAULT_KNOWLEDGE_BASE } from "../data/defaultKnowledge";

test("isSafeHttpUrl accepts https/http and blocks unsafe schemes", () => {
  assert.equal(isSafeHttpUrl("https://campusfaso.bf/"), true);
  assert.equal(isSafeHttpUrl("http://foner.bf"), true);
  assert.equal(isSafeHttpUrl("javascript:alert(1)"), false);
  assert.equal(isSafeHttpUrl("data:text/html,<script>"), false);
  assert.equal(isSafeHttpUrl(""), false);
});

test("filterArticlesByTheme filters by theme and accent-insensitive query", () => {
  const logementArticles = filterArticlesByTheme(
    DEFAULT_KNOWLEDGE_BASE.articles,
    "Logement",
  );
  assert.ok(logementArticles.length >= 1);
  assert.equal(logementArticles.every((a) => a.theme === "Logement"), true);

  const fonerSearch = filterArticlesByTheme(
    DEFAULT_KNOWLEDGE_BASE.articles,
    "Toutes",
    "bourse foner",
  );
  assert.ok(fonerSearch.length >= 1);
});

test("filterFaqsByQuery matches questions without strict accents", () => {
  const results = filterFaqsByQuery(DEFAULT_KNOWLEDGE_BASE.faqs, "filiere");
  assert.ok(results.length >= 1);
});

test("validators reject invalid entries and accept valid ones", () => {
  assert.ok(validateFaqInput({ category: "", question: "abc", answer: "123" }));
  assert.equal(
    validateFaqInput({
      category: "Compte",
      question: "Comment réinitialiser mon mot de passe ?",
      answer: "Utilisez le lien Mot de passe oublié sur campusfaso.bf.",
      officialLink: "https://campusfaso.bf/",
    }),
    null,
  );
  assert.ok(
    validateFaqInput({
      category: "Compte",
      question: "Lien dangereux ?",
      answer: "Réponse suffisamment longue pour passer la validation.",
      officialLink: "javascript:alert(1)",
    }),
  );

  assert.ok(validateCampaignDateInput({ session: "", label: "X", period: "Y", audience: "Z", status: "Ouvert" }));
  assert.equal(
    validateCampaignDateInput({
      session: "1ère Session",
      label: "Dépôt des choix",
      period: "À confirmer sur campusfaso.bf",
      audience: "Nouveaux bacheliers",
      status: "À confirmer sur campusfaso.bf",
      note: "Vérifier communiqué",
    }),
    null,
  );

  assert.ok(validateArticleInput({ theme: "Invalid", title: "Test", summary: "Test" }));
});

test("buildAssistantSystemInstruction embeds live FAQs, contacts, and anti-hallucination rule", () => {
  const prompt = buildAssistantSystemInstruction(DEFAULT_KNOWLEDGE_BASE);
  assert.match(prompt, /80 00 13 80/);
  assert.match(prompt, /campusfaso\.bf/);
  assert.match(prompt, /MESRSI/);
  assert.match(prompt, /DGES/);
  assert.match(prompt, /NE JAMAIS inventer/);
});
