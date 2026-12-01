export type StudentLifeTheme =
  | "Arriver à l'université"
  | "Logement"
  | "Aides & Bourses"
  | "Équipement"
  | "Organisation des études";

export type CampaignStatus =
  | "Ouvert"
  | "À venir"
  | "Clôturé"
  | "À confirmer sur campusfaso.bf";

export interface FaqItem {
  id: string;
  category: string;
  question: string;
  answer: string;
  officialLink?: string;
  updatedAt: string;
}

export interface CampaignDate {
  id: string;
  session: string;
  label: string;
  period: string;
  audience: string;
  status: CampaignStatus;
  note: string;
}

export interface OfficialLink {
  label: string;
  url: string;
}

export interface StudentLifeArticle {
  id: string;
  theme: StudentLifeTheme;
  title: string;
  summary: string;
  readingMinutes: number;
  steps: string[];
  checklist: string[];
  officialUrls: OfficialLink[];
  imageUrl?: string;
  updatedAt: string;
}

export interface RubriqueGuide {
  id: string;
  indexLabel: string;
  title: string;
  shortDesc: string;
  purpose: string;
  steps: string[];
  targetUrl: string;
  ctaLabel: string;
  featuredImage?: string;
}

export interface OfficialContacts {
  phones: string[];
  tollFree: string;
  tollFreeHours: string;
  emails: string[];
  socials: { label: string; handle: string; url: string }[];
  institutions: { name: string; role: string; url: string }[];
}

export interface KnowledgeBase {
  campaignTitle: string;
  disclaimer: string;
  faqs: FaqItem[];
  campaignDates: CampaignDate[];
  articles: StudentLifeArticle[];
  rubriques: RubriqueGuide[];
  contacts: OfficialContacts;
}

export interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  timestamp: string;
  error?: boolean;
}
