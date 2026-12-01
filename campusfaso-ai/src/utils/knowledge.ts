import type {
  CampaignDate,
  CampaignStatus,
  FaqItem,
  KnowledgeBase,
  StudentLifeArticle,
  StudentLifeTheme,
} from "../types/knowledge";

export const STUDENT_LIFE_THEMES: StudentLifeTheme[] = [
  "Arriver à l'université",
  "Logement",
  "Aides & Bourses",
  "Équipement",
  "Organisation des études",
];

export const CAMPAIGN_STATUSES: CampaignStatus[] = [
  "Ouvert",
  "À venir",
  "Clôturé",
  "À confirmer sur campusfaso.bf",
];

export function isSafeHttpUrl(rawUrl: string): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

export function filterArticlesByTheme(
  articles: StudentLifeArticle[],
  theme: StudentLifeTheme | "Toutes",
  searchQuery = "",
): StudentLifeArticle[] {
  const tokens = normalizeText(searchQuery).split(/\s+/).filter(Boolean);
  return articles.filter((article) => {
    const themeMatch = theme === "Toutes" || article.theme === theme;
    if (!themeMatch) return false;
    if (tokens.length === 0) return true;
    const haystack = normalizeText(
      `${article.title} ${article.summary} ${article.theme} ${article.steps.join(" ")} ${article.checklist.join(" ")}`,
    );
    return tokens.every((token) => haystack.includes(token));
  });
}

export function filterFaqsByQuery(
  faqs: FaqItem[],
  searchQuery = "",
  category = "Toutes",
): FaqItem[] {
  const tokens = normalizeText(searchQuery).split(/\s+/).filter(Boolean);
  return faqs.filter((faq) => {
    const catMatch = category === "Toutes" || faq.category === category;
    if (!catMatch) return false;
    if (tokens.length === 0) return true;
    const haystack = normalizeText(`${faq.question} ${faq.answer} ${faq.category}`);
    return tokens.every((token) => haystack.includes(token));
  });
}

export function validateFaqInput(input: {
  category?: string;
  question?: string;
  answer?: string;
  officialLink?: string;
}): string | null {
  if (!input.category?.trim()) return "La catégorie de la FAQ est obligatoire.";
  if (!input.question?.trim() || input.question.trim().length < 8) {
    return "La question doit contenir au moins 8 caractères.";
  }
  if (!input.answer?.trim() || input.answer.trim().length < 15) {
    return "La réponse doit contenir au moins 15 caractères.";
  }
  if (input.officialLink?.trim() && !isSafeHttpUrl(input.officialLink)) {
    return "Le lien officiel doit commencer par https:// ou http://.";
  }
  return null;
}

export function validateCampaignDateInput(input: {
  session?: string;
  label?: string;
  period?: string;
  audience?: string;
  status?: string;
  note?: string;
}): string | null {
  if (!input.session?.trim()) return "La session est obligatoire.";
  if (!input.label?.trim()) return "L'intitulé de l'étape est obligatoire.";
  if (!input.period?.trim()) return "La période ou date est obligatoire.";
  if (!input.audience?.trim()) return "Le public concerné est obligatoire.";
  if (!CAMPAIGN_STATUSES.includes(input.status as CampaignStatus)) {
    return "Statut de campagne invalide.";
  }
  return null;
}

export function validateArticleInput(input: {
  theme?: string;
  title?: string;
  summary?: string;
  readingMinutes?: number;
  steps?: string[];
  checklist?: string[];
}): string | null {
  if (!STUDENT_LIFE_THEMES.includes(input.theme as StudentLifeTheme)) {
    return "Thème de vie estudiantine invalide.";
  }
  if (!input.title?.trim() || input.title.trim().length < 6) {
    return "Le titre de la fiche doit contenir au moins 6 caractères.";
  }
  if (!input.summary?.trim() || input.summary.trim().length < 15) {
    return "Le résumé doit contenir au moins 15 caractères.";
  }
  if (!Array.isArray(input.steps) || input.steps.filter((s) => s.trim()).length === 0) {
    return "Ajoutez au moins une étape pratique.";
  }
  return null;
}

export function buildAssistantSystemInstruction(kb: KnowledgeBase): string {
  const faqBlock = kb.faqs
    .map(
      (f, idx) =>
        `${idx + 1}. [${f.category}] Q: ${f.question}\nR: ${f.answer}${f.officialLink ? ` (Lien: ${f.officialLink})` : ""}`,
    )
    .join("\n\n");

  const datesBlock = kb.campaignDates
    .map(
      (d) =>
        `- ${d.session} | ${d.label} | Période: ${d.period} | Public: ${d.audience} | Statut: ${d.status}${d.note ? ` | Note: ${d.note}` : ""}`,
    )
    .join("\n");

  const articlesBlock = kb.articles
    .map(
      (a) =>
        `### ${a.title} (Thème: ${a.theme})\nRésumé: ${a.summary}\nÉtapes: ${a.steps.join(" ; ")}\nPièces / Check-list: ${a.checklist.join(" ; ")}`,
    )
    .join("\n\n");

  const rubriquesBlock = kb.rubriques
    .map((r) => `- ${r.title}: ${r.purpose} (${r.targetUrl})`)
    .join("\n");

  return `Tu es CampusFaso AI, l'assistant virtuel indépendant d'information et d'orientation dédié aux bacheliers (nouveaux bacheliers, anciens bacheliers, bacheliers étrangers) et aux étudiants inscrits au Burkina Faso.

IDENTITÉ ET POSITIONNEMENT OBLIGATOIRE :
- Tu accompagnes les étudiants autour de la plateforme officielle CampusFaso (https://campusfaso.bf/) et de la vie estudiantine au Burkina Faso.
- Précise toujours clairement, lorsque l'utilisateur souhaite déposer un dossier ou effectuer une démarche officielle, que CampusFaso AI est un assistant indépendant et que le portail officiel unique pour les orientations, candidatures, paiements, hébergements et ordinateurs reste https://campusfaso.bf/.
- CampusFaso est la plateforme unique officielle sous tutelle du MESRSI (Ministère de l'Enseignement Supérieur, de la Recherche Scientifique et de l'Innovation). La DGES (Direction Générale de l'Enseignement Supérieur) est la seule structure habilitée à conduire le processus d'orientation vers les universités publiques et privées.

RÈGLES STRICTES DE VÉRACITÉ (TOLÉRANCE ZÉRO SUR L'INVENTION) :
1. NE JAMAIS inventer une date exacte, un montant de frais/bourse, un quota, ou une règle administrative qui ne figure pas explicitement dans la base de connaissances ci-dessous.
2. Si une date précise ou un montant officiel n'est pas confirmé dans les données ci-dessous, indique honnêtement que cette information précise doit être vérifiée dans les communiqués officiels publiés sur https://campusfaso.bf/ ou en appelant le Numéro Vert 80 00 13 80 (jours ouvrables, 8h00 à 18h00).
3. Réponds en français clair, chaleureux, structuré en étapes numérotées ou listes à puces concises, adapté aux bacheliers et étudiants (lecture rapide sur smartphone).
4. Termine les réponses administratives par le rappel utile du lien officiel concerné ou du contact d'assistance adapté.

CONTACTS ET LIENS OFFICIELS :
- Portail officiel : https://campusfaso.bf/
- Numéro Vert gratuit : ${kb.contacts.tollFree} (${kb.contacts.tollFreeHours})
- Téléphones : ${kb.contacts.phones.join(" / ")}
- Emails : ${kb.contacts.emails.join(" / ")}
- Sites institutionnels : ${kb.contacts.institutions.map((i) => `${i.name} (${i.url})`).join(", ")}

RUBRIQUES OFFICIELLES CAMPUSFASO :
${rubriquesBlock}

CALENDRIER ET CAMPAGNE ACTUELLE (${kb.campaignTitle}) :
${datesBlock}

FAQ VÉRIFIÉE :
${faqBlock}

FICHES PRATIQUES VIE ESTUDIANTINE :
${articlesBlock}`;
}
