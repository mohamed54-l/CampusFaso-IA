import { useEffect, useState } from "react";
import { Lock, LogOut, Plus, RotateCcw, Trash2, X } from "lucide-react";
import type {
  CampaignStatus,
  KnowledgeBase,
  StudentLifeTheme,
} from "../types/knowledge";
import {
  CAMPAIGN_STATUSES,
  STUDENT_LIFE_THEMES,
} from "../utils/knowledge";

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  knowledge: KnowledgeBase;
  onKnowledgeUpdated: (updated: KnowledgeBase) => void;
}

type AdminTab = "faqs" | "dates" | "articles";

export function AdminPanel({
  isOpen,
  onClose,
  knowledge,
  onKnowledgeUpdated,
}: AdminPanelProps) {
  const [authStatus, setAuthStatus] = useState<{
    configured: boolean;
    mode: "env" | "claimed" | "unclaimed";
  } | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [passcode, setPasscode] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>("faqs");
  const [actionError, setActionError] = useState<string | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Campaign title edit
  const [campaignTitleDraft, setCampaignTitleDraft] = useState(knowledge.campaignTitle);

  // FAQ form state
  const [faqCategory, setFaqCategory] = useState("Compte & Connexion");
  const [faqQuestion, setFaqQuestion] = useState("");
  const [faqAnswer, setFaqAnswer] = useState("");
  const [faqLink, setFaqLink] = useState("https://campusfaso.bf/");

  // Campaign date form state
  const [dateSession, setDateSession] = useState("");
  const [dateLabel, setDateLabel] = useState("");
  const [datePeriod, setDatePeriod] = useState("");
  const [dateAudience, setDateAudience] = useState("");
  const [dateStatus, setDateStatus] = useState<CampaignStatus>("À confirmer sur campusfaso.bf");
  const [dateNote, setDateNote] = useState("");

  // Student life article form state
  const [artTheme, setArtTheme] = useState<StudentLifeTheme>("Arriver à l'université");
  const [artTitle, setArtTitle] = useState("");
  const [artSummary, setArtSummary] = useState("");
  const [artMinutes, setArtMinutes] = useState(4);
  const [artStepsText, setArtStepsText] = useState("");
  const [artChecklistText, setArtChecklistText] = useState("");

  useEffect(() => {
    setCampaignTitleDraft(knowledge.campaignTitle);
  }, [knowledge.campaignTitle]);

  useEffect(() => {
    if (!isOpen) return;
    fetch("/api/admin/status")
      .then((res) => res.json())
      .then((data) => setAuthStatus(data))
      .catch(() => setAuthError("Impossible de vérifier le statut administrateur."));
  }, [isOpen]);

  if (!isOpen) return null;

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthLoading(true);
    try {
      const endpoint =
        authStatus?.mode === "unclaimed" ? "/api/admin/claim" : "/api/admin/login";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json()) as { token?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || "Échec de l'authentification.");
      }
      setToken(data.token);
      setPasscode("");
      setAuthStatus({ configured: true, mode: authStatus?.mode === "unclaimed" ? "claimed" : authStatus?.mode || "claimed" });
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Erreur d'authentification.");
    } finally {
      setAuthLoading(false);
    }
  };

  const authedRequest = async (
    url: string,
    method: "POST" | "PUT" | "DELETE",
    body?: unknown,
  ) => {
    if (!token) return;
    setActionError(null);
    setActionSuccess(null);
    setSaving(true);
    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: body ? JSON.stringify(body) : undefined,
      });
      const data = (await res.json()) as KnowledgeBase & { error?: string };
      if (!res.ok) {
        if (res.status === 401) setToken(null);
        throw new Error(data.error || "Opération refusée.");
      }
      onKnowledgeUpdated(data);
      setActionSuccess("Base de connaissances mise à jour (site et mémoire de l'IA synchronisés).");
      return true;
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Erreur serveur.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleCreateFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await authedRequest("/api/admin/faqs", "POST", {
      category: faqCategory,
      question: faqQuestion,
      answer: faqAnswer,
      officialLink: faqLink,
    });
    if (ok) {
      setFaqQuestion("");
      setFaqAnswer("");
    }
  };

  const handleCreateDate = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await authedRequest("/api/admin/dates", "POST", {
      session: dateSession,
      label: dateLabel,
      period: datePeriod,
      audience: dateAudience,
      status: dateStatus,
      note: dateNote,
    });
    if (ok) {
      setDateSession("");
      setDateLabel("");
      setDatePeriod("");
      setDateAudience("");
      setDateNote("");
    }
  };

  const handleCreateArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    const steps = artStepsText
      .split("\n")
      .map((s) => s.trim())
      .filter(Boolean);
    const checklist = artChecklistText
      .split("\n")
      .map((c) => c.trim())
      .filter(Boolean);

    const ok = await authedRequest("/api/admin/articles", "POST", {
      theme: artTheme,
      title: artTitle,
      summary: artSummary,
      readingMinutes: artMinutes,
      steps,
      checklist,
    });
    if (ok) {
      setArtTitle("");
      setArtSummary("");
      setArtStepsText("");
      setArtChecklistText("");
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-dialog-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-xl">
        {/* Top Modal Header */}
        <div className="flex items-center justify-between gap-4 border-b border-stone-200 px-6 py-4">
          <div>
            <h2 id="admin-dialog-title" className="text-lg font-bold text-stone-900">
              Espace d'administration CampusFaso AI
            </h2>
            <p className="text-xs text-stone-500">
              Actualisez les FAQ, dates de campagne et fiches pratiques utilisées par l'assistant IA.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {token && (
              <button
                type="button"
                onClick={() => {
                  setToken(null);
                  setActionSuccess(null);
                }}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-stone-200 px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Déconnexion</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Fermer l'espace d'administration"
              className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6">
          {!token ? (
            <form
              onSubmit={handleAuthSubmit}
              className="mx-auto max-w-md rounded-xl border border-stone-200 bg-stone-50/70 p-6"
            >
              <div className="flex items-center gap-2 text-emerald-900">
                <Lock className="h-5 w-5" aria-hidden="true" />
                <h3 className="text-base font-semibold text-stone-900">
                  {authStatus?.mode === "unclaimed"
                    ? "Configuration initiale du mot de passe admin"
                    : "Connexion administrateur"}
                </h3>
              </div>

              <p className="mt-2 text-sm text-stone-600">
                {authStatus?.mode === "unclaimed"
                  ? "Aucun mot de passe n'est encore défini. Choisissez un mot de passe (6 caractères minimum) pour verrouiller l'édition de la base de connaissances."
                  : "Saisissez le mot de passe administrateur pour gérer les FAQ, dates et fiches pratiques."}
              </p>

              <div className="mt-4">
                <label
                  htmlFor="admin-passcode-input"
                  className="block text-xs font-medium text-stone-700"
                >
                  Mot de passe administrateur
                </label>
                <input
                  id="admin-passcode-input"
                  type="password"
                  required
                  minLength={6}
                  value={passcode}
                  onChange={(e) => setPasscode(e.target.value)}
                  placeholder="••••••••"
                  className="mt-1.5 min-h-[42px] w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/20"
                />
              </div>

              {authError && (
                <p role="alert" className="mt-3 text-xs font-medium text-red-700">
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="mt-5 min-h-[44px] w-full rounded-lg bg-emerald-900 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-emerald-800 disabled:opacity-50"
              >
                {authLoading
                  ? "Vérification..."
                  : authStatus?.mode === "unclaimed"
                    ? "Créer l'accès administrateur"
                    : "Se connecter"}
              </button>
            </form>
          ) : (
            <div className="space-y-6">
              {actionError && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
                >
                  {actionError}
                </div>
              )}
              {actionSuccess && (
                <div className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900">
                  {actionSuccess}
                </div>
              )}

              {/* Campaign Title + Reset */}
              <div className="flex flex-col gap-3 rounded-xl border border-stone-200 bg-stone-50/60 p-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex-1">
                  <label
                    htmlFor="campaign-title-input"
                    className="block text-xs font-medium text-stone-700"
                  >
                    Intitulé de la campagne active
                  </label>
                  <div className="mt-1.5 flex gap-2">
                    <input
                      id="campaign-title-input"
                      type="text"
                      value={campaignTitleDraft}
                      onChange={(e) => setCampaignTitleDraft(e.target.value)}
                      className="min-h-[40px] flex-1 rounded-lg border border-stone-300 bg-white px-3 text-sm text-stone-900"
                    />
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() =>
                        void authedRequest("/api/admin/campaign-meta", "PUT", {
                          campaignTitle: campaignTitleDraft,
                        })
                      }
                      className="min-h-[40px] rounded-lg bg-stone-900 px-4 text-xs font-medium text-white hover:bg-stone-800 whitespace-nowrap"
                    >
                      Enregistrer
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void authedRequest("/api/admin/reset", "POST")}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3.5 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Réinitialiser par défaut</span>
                </button>
              </div>

              {/* Tabs */}
              <div className="flex flex-wrap gap-1.5 rounded-xl border border-stone-200 bg-stone-100 p-1">
                {(
                  [
                    { id: "faqs", label: `FAQ (${knowledge.faqs.length})` },
                    { id: "dates", label: `Calendrier (${knowledge.campaignDates.length})` },
                    { id: "articles", label: `Fiches Vie Estudiantine (${knowledge.articles.length})` },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`min-h-[38px] rounded-lg px-4 py-1.5 text-xs font-medium transition-colors ${
                      activeTab === tab.id
                        ? "bg-white text-stone-900 shadow-xs"
                        : "text-stone-600 hover:text-stone-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Tab 1: FAQs */}
              {activeTab === "faqs" && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <form
                    onSubmit={handleCreateFaq}
                    className="space-y-3 rounded-xl border border-stone-200 p-4 lg:col-span-5"
                  >
                    <h3 className="text-sm font-semibold text-stone-900">
                      Ajouter une FAQ
                    </h3>
                    <div>
                      <label htmlFor="faq-cat" className="block text-xs text-stone-600">
                        Catégorie
                      </label>
                      <input
                        id="faq-cat"
                        type="text"
                        required
                        value={faqCategory}
                        onChange={(e) => setFaqCategory(e.target.value)}
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="faq-q" className="block text-xs text-stone-600">
                        Question
                      </label>
                      <input
                        id="faq-q"
                        type="text"
                        required
                        value={faqQuestion}
                        onChange={(e) => setFaqQuestion(e.target.value)}
                        placeholder="Ex. : Quel document fournir pour..."
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="faq-a" className="block text-xs text-stone-600">
                        Réponse officielle
                      </label>
                      <textarea
                        id="faq-a"
                        rows={4}
                        required
                        value={faqAnswer}
                        onChange={(e) => setFaqAnswer(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-stone-300 p-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="faq-url" className="block text-xs text-stone-600">
                        Lien officiel (optionnel)
                      </label>
                      <input
                        id="faq-url"
                        type="url"
                        value={faqLink}
                        onChange={(e) => setFaqLink(e.target.value)}
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-900 px-4 text-xs font-medium text-white hover:bg-emerald-800"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Publier la FAQ</span>
                    </button>
                  </form>

                  <div className="space-y-2.5 lg:col-span-7">
                    {knowledge.faqs.map((faq) => (
                      <div
                        key={faq.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-stone-200 p-3.5"
                      >
                        <div>
                          <p className="text-xs text-stone-500">{faq.category}</p>
                          <p className="mt-0.5 text-sm font-semibold text-stone-900">
                            {faq.question}
                          </p>
                          <p className="mt-1 text-xs leading-relaxed text-stone-600">
                            {faq.answer}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Supprimer FAQ ${faq.question}`}
                          disabled={saving}
                          onClick={() =>
                            void authedRequest(`/api/admin/faqs/${faq.id}`, "DELETE")
                          }
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-200 text-stone-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 2: Campaign Dates */}
              {activeTab === "dates" && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <form
                    onSubmit={handleCreateDate}
                    className="space-y-3 rounded-xl border border-stone-200 p-4 lg:col-span-5"
                  >
                    <h3 className="text-sm font-semibold text-stone-900">
                      Ajouter une date de campagne
                    </h3>
                    <div>
                      <label htmlFor="date-session" className="block text-xs text-stone-600">
                        Session / Volet
                      </label>
                      <input
                        id="date-session"
                        type="text"
                        required
                        value={dateSession}
                        onChange={(e) => setDateSession(e.target.value)}
                        placeholder="Ex. : Bacheliers étrangers"
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="date-label" className="block text-xs text-stone-600">
                        Opération
                      </label>
                      <input
                        id="date-label"
                        type="text"
                        required
                        value={dateLabel}
                        onChange={(e) => setDateLabel(e.target.value)}
                        placeholder="Ex. : Dépôt des dossiers d'équivalence"
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="date-period" className="block text-xs text-stone-600">
                        Période / Date
                      </label>
                      <input
                        id="date-period"
                        type="text"
                        required
                        value={datePeriod}
                        onChange={(e) => setDatePeriod(e.target.value)}
                        placeholder="Ex. : Août - Septembre 2026"
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="date-audience" className="block text-xs text-stone-600">
                        Public concerné
                      </label>
                      <input
                        id="date-audience"
                        type="text"
                        required
                        value={dateAudience}
                        onChange={(e) => setDateAudience(e.target.value)}
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="date-status" className="block text-xs text-stone-600">
                        Statut
                      </label>
                      <select
                        id="date-status"
                        value={dateStatus}
                        onChange={(e) => setDateStatus(e.target.value as CampaignStatus)}
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-stone-300 bg-white px-3 text-sm"
                      >
                        {CAMPAIGN_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="date-note" className="block text-xs text-stone-600">
                        Note (optionnelle)
                      </label>
                      <input
                        id="date-note"
                        type="text"
                        value={dateNote}
                        onChange={(e) => setDateNote(e.target.value)}
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-900 px-4 text-xs font-medium text-white hover:bg-emerald-800"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Ajouter au calendrier</span>
                    </button>
                  </form>

                  <div className="space-y-2.5 lg:col-span-7">
                    {knowledge.campaignDates.map((d) => (
                      <div
                        key={d.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-stone-200 p-3.5"
                      >
                        <div>
                          <p className="text-xs text-stone-500">
                            {d.session} · {d.status}
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-stone-900">
                            {d.label}
                          </p>
                          <p className="mt-0.5 text-xs text-stone-700 tabular-nums">
                            {d.period} — {d.audience}
                          </p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Supprimer date ${d.label}`}
                          disabled={saving}
                          onClick={() =>
                            void authedRequest(`/api/admin/dates/${d.id}`, "DELETE")
                          }
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-200 text-stone-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 3: Student Life Articles */}
              {activeTab === "articles" && (
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                  <form
                    onSubmit={handleCreateArticle}
                    className="space-y-3 rounded-xl border border-stone-200 p-4 lg:col-span-5"
                  >
                    <h3 className="text-sm font-semibold text-stone-900">
                      Ajouter une fiche Vie Estudiantine
                    </h3>
                    <div>
                      <label htmlFor="art-theme" className="block text-xs text-stone-600">
                        Thème
                      </label>
                      <select
                        id="art-theme"
                        value={artTheme}
                        onChange={(e) => setArtTheme(e.target.value as StudentLifeTheme)}
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-stone-300 bg-white px-3 text-sm"
                      >
                        {STUDENT_LIFE_THEMES.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor="art-title" className="block text-xs text-stone-600">
                        Titre
                      </label>
                      <input
                        id="art-title"
                        type="text"
                        required
                        value={artTitle}
                        onChange={(e) => setArtTitle(e.target.value)}
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="art-summary" className="block text-xs text-stone-600">
                        Résumé
                      </label>
                      <textarea
                        id="art-summary"
                        rows={2}
                        required
                        value={artSummary}
                        onChange={(e) => setArtSummary(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-stone-300 p-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="art-minutes" className="block text-xs text-stone-600">
                        Temps de lecture (min)
                      </label>
                      <input
                        id="art-minutes"
                        type="number"
                        min={1}
                        max={30}
                        value={artMinutes}
                        onChange={(e) => setArtMinutes(Number(e.target.value))}
                        className="mt-1 min-h-[38px] w-full rounded-lg border border-stone-300 px-3 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="art-steps" className="block text-xs text-stone-600">
                        Étapes (une par ligne)
                      </label>
                      <textarea
                        id="art-steps"
                        rows={3}
                        required
                        value={artStepsText}
                        onChange={(e) => setArtStepsText(e.target.value)}
                        placeholder="Étape 1...&#10;Étape 2..."
                        className="mt-1 w-full rounded-lg border border-stone-300 p-2.5 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="art-check" className="block text-xs text-stone-600">
                        Check-list / pièces (une par ligne)
                      </label>
                      <textarea
                        id="art-check"
                        rows={2}
                        value={artChecklistText}
                        onChange={(e) => setArtChecklistText(e.target.value)}
                        className="mt-1 w-full rounded-lg border border-stone-300 p-2.5 text-sm"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={saving}
                      className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg bg-emerald-900 px-4 text-xs font-medium text-white hover:bg-emerald-800"
                    >
                      <Plus className="h-4 w-4" aria-hidden="true" />
                      <span>Publier la fiche</span>
                    </button>
                  </form>

                  <div className="space-y-2.5 lg:col-span-7">
                    {knowledge.articles.map((art) => (
                      <div
                        key={art.id}
                        className="flex items-start justify-between gap-3 rounded-xl border border-stone-200 p-3.5"
                      >
                        <div>
                          <p className="text-xs text-stone-500">
                            {art.theme} · {art.readingMinutes} min
                          </p>
                          <p className="mt-0.5 text-sm font-semibold text-stone-900">
                            {art.title}
                          </p>
                          <p className="mt-1 text-xs text-stone-600">{art.summary}</p>
                        </div>
                        <button
                          type="button"
                          aria-label={`Supprimer fiche ${art.title}`}
                          disabled={saving}
                          onClick={() =>
                            void authedRequest(`/api/admin/articles/${art.id}`, "DELETE")
                          }
                          className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-stone-200 text-stone-500 hover:border-red-200 hover:bg-red-50 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
