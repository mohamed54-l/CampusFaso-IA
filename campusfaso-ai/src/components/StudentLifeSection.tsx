import { useState } from "react";
import {
  ArrowUpRight,
  CheckSquare,
  ChevronDown,
  Search,
  X,
} from "lucide-react";
import type {
  FaqItem,
  StudentLifeArticle,
  StudentLifeTheme,
} from "../types/knowledge";
import {
  STUDENT_LIFE_THEMES,
  filterArticlesByTheme,
  filterFaqsByQuery,
  isSafeHttpUrl,
} from "../utils/knowledge";

interface StudentLifeSectionProps {
  articles: StudentLifeArticle[];
  faqs: FaqItem[];
  onAskAi: (question: string) => void;
}

export function StudentLifeSection({
  articles,
  faqs,
  onAskAi,
}: StudentLifeSectionProps) {
  const [selectedTheme, setSelectedTheme] = useState<StudentLifeTheme | "Toutes">("Toutes");
  const [articleSearch, setArticleSearch] = useState("");
  const [activeArticle, setActiveArticle] = useState<StudentLifeArticle | null>(null);

  const [faqSearch, setFaqSearch] = useState("");
  const [openFaqId, setOpenFaqId] = useState<string | null>(faqs[0]?.id || null);

  const filteredArticles = filterArticlesByTheme(
    articles,
    selectedTheme,
    articleSearch,
  );
  const filteredFaqs = filterFaqsByQuery(faqs, faqSearch);

  return (
    <section
      id="vie-etudiante"
      className="border-b border-stone-200 bg-stone-50/40 py-12 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header + Controls */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-medium text-[#007A38]">
              Vie Estudiantine au Burkina Faso
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl text-balance">
              Fiches pratiques pour réussir votre parcours universitaire
            </h2>
            <p className="mt-2 text-base leading-relaxed text-stone-600">
              Choix de filière selon votre série du Bac, démarches LMD, logement
              universitaire, bourses FONER et équipement numérique.
            </p>
          </div>

          <div className="w-full lg:w-72">
            <label htmlFor="article-search" className="sr-only">
              Rechercher une fiche pratique
            </label>
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400"
                aria-hidden="true"
              />
              <input
                id="article-search"
                type="search"
                value={articleSearch}
                onChange={(e) => setArticleSearch(e.target.value)}
                placeholder="Filtrer (FONER, cité, Bac D...)"
                className="min-h-[42px] w-full rounded-lg border border-stone-300 bg-white pr-3 pl-9 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/20"
              />
            </div>
          </div>
        </div>

        {/* Interactive Theme Filter Bar (Functional Buttons) */}
        <div
          role="group"
          aria-label="Filtrer par thème de vie estudiantine"
          className="mt-6 flex flex-wrap gap-1.5 rounded-xl border border-stone-200 bg-stone-100/80 p-1.5"
        >
          {(["Toutes", ...STUDENT_LIFE_THEMES] as const).map((theme) => {
            const active = selectedTheme === theme;
            return (
              <button
                key={theme}
                type="button"
                onClick={() => setSelectedTheme(theme)}
                className={`min-h-[38px] rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? "bg-white text-stone-900 shadow-xs"
                    : "text-stone-600 hover:text-stone-900"
                }`}
              >
                {theme}
              </button>
            );
          })}
        </div>

        {/* Articles Grid */}
        {filteredArticles.length === 0 ? (
          <div className="mt-8 rounded-2xl border border-stone-200 bg-white p-8 text-center">
            <p className="text-base font-medium text-stone-900">
              Aucune fiche ne correspond à votre recherche.
            </p>
            <p className="mt-1 text-sm text-stone-600">
              Essayez un autre thème ou posez directement votre question à CampusFaso AI.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedTheme("Toutes");
                setArticleSearch("");
              }}
              className="mt-4 rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 hover:bg-stone-50"
            >
              Réinitialiser les filtres
            </button>
          </div>
        ) : (
          <div
            data-testid="articles-grid"
            className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
          >
            {filteredArticles.map((article) => (
              <article
                key={article.id}
                className="flex flex-col overflow-hidden rounded-2xl border border-stone-200 bg-white transition-colors hover:border-stone-300"
              >
                {article.imageUrl && (
                  <div className="aspect-[4/3] w-full overflow-hidden border-b border-stone-100 bg-stone-100">
                    <img
                      src={article.imageUrl}
                      alt={article.title}
                      referrerPolicy="no-referrer"
                      className="h-full w-full object-cover"
                    />
                  </div>
                )}

                <div className="flex flex-1 flex-col p-5">
                  {/* Zero-pill clean metadata */}
                  <div className="flex items-center gap-2 text-xs text-stone-500 tabular-nums">
                    <span className="font-medium text-[#007A38]">{article.theme}</span>
                    <span aria-hidden="true">·</span>
                    <span>{article.readingMinutes} min de lecture</span>
                  </div>

                  <h3 className="mt-2 text-lg font-semibold leading-snug text-stone-900">
                    {article.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-stone-600">
                    {article.summary}
                  </p>

                  <div className="mt-5 flex items-center justify-between gap-3 border-t border-stone-100 pt-4">
                    <button
                      type="button"
                      onClick={() => setActiveArticle(article)}
                      className="inline-flex min-h-[40px] items-center rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-stone-800 whitespace-nowrap"
                    >
                      Lire la fiche
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onAskAi(`Donne-moi des conseils pratiques sur : ${article.title}`)
                      }
                      className="text-xs font-medium text-[#007A38] underline decoration-emerald-800/30 underline-offset-4 hover:text-emerald-950 whitespace-nowrap"
                    >
                      Poser une question
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* FAQ Explorer integrated below articles */}
        <div id="faq" className="mt-14 border-t border-stone-200 pt-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-medium text-[#007A38]">
                Base de connaissances vérifiée
              </p>
              <h3 className="mt-1 text-xl font-bold text-stone-900 sm:text-2xl">
                Questions fréquentes (FAQ)
              </h3>
            </div>
            <div className="w-full sm:w-72">
              <label htmlFor="faq-search" className="sr-only">
                Rechercher dans la FAQ
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-stone-400"
                  aria-hidden="true"
                />
                <input
                  id="faq-search"
                  type="search"
                  value={faqSearch}
                  onChange={(e) => setFaqSearch(e.target.value)}
                  placeholder="Rechercher une question..."
                  className="min-h-[42px] w-full rounded-lg border border-stone-300 bg-white pr-3 pl-9 text-sm text-stone-900 placeholder:text-stone-400 focus:border-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-800/20"
                />
              </div>
            </div>
          </div>

          <div
            data-testid="faq-list"
            className="mt-6 divide-y divide-stone-200 rounded-2xl border border-stone-200 bg-white"
          >
            {filteredFaqs.length === 0 ? (
              <p className="p-6 text-sm text-stone-600">
                Aucune question trouvée. Posez directement votre question dans
                l'Assistant IA en haut de page.
              </p>
            ) : (
              filteredFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div key={faq.id} className="px-5 py-4">
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="flex w-full items-center justify-between gap-4 text-left"
                    >
                      <div>
                        <span className="text-xs text-stone-500">
                          {faq.category} · Mis à jour le {faq.updatedAt}
                        </span>
                        <h4 className="mt-0.5 text-base font-semibold text-stone-900">
                          {faq.question}
                        </h4>
                      </div>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-stone-500 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>

                    {isOpen && (
                      <div className="mt-3 border-t border-stone-100 pt-3 text-sm leading-relaxed text-stone-700">
                        <p>{faq.answer}</p>
                        {faq.officialLink && isSafeHttpUrl(faq.officialLink) && (
                          <a
                            href={faq.officialLink}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-flex items-center gap-1 font-medium text-emerald-900 underline underline-offset-4"
                          >
                            <span>Vérifier sur le portail officiel</span>
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Accessible Reading Modal for Student Life Article */}
      {activeArticle && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="article-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/50 p-4 backdrop-blur-xs"
        >
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-stone-200 bg-white p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-stone-200 pb-4">
              <div>
                <p className="text-xs font-medium text-emerald-900 tabular-nums">
                  {activeArticle.theme} · {activeArticle.readingMinutes} min de lecture
                </p>
                <h3
                  id="article-modal-title"
                  className="mt-1 text-xl font-bold text-stone-900"
                >
                  {activeArticle.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                aria-label="Fermer la fiche pratique"
                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-stone-200 text-stone-600 hover:bg-stone-50"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            <p className="mt-4 text-base leading-relaxed text-stone-700">
              {activeArticle.summary}
            </p>

            <div className="mt-6">
              <h4 className="text-sm font-semibold text-stone-900">
                Démarche étape par étape
              </h4>
              <ol className="mt-3 list-decimal space-y-2.5 pl-5 text-sm leading-relaxed text-stone-700">
                {activeArticle.steps.map((step, idx) => (
                  <li key={idx}>{step}</li>
                ))}
              </ol>
            </div>

            {activeArticle.checklist.length > 0 && (
              <div className="mt-6 rounded-xl border border-stone-200 bg-stone-50 p-4">
                <h4 className="text-sm font-semibold text-stone-900">
                  Pièces et points de contrôle
                </h4>
                <ul className="mt-2.5 space-y-2">
                  {activeArticle.checklist.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2 text-sm text-stone-700"
                    >
                      <CheckSquare
                        className="mt-0.5 h-4 w-4 shrink-0 text-emerald-800"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-stone-200 pt-4">
              <div className="flex flex-wrap gap-2">
                {activeArticle.officialUrls
                  .filter((u) => isSafeHttpUrl(u.url))
                  .map((link) => (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-emerald-900 px-4 py-2 text-xs font-medium text-white hover:bg-emerald-800"
                    >
                      <span>{link.label}</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  ))}
              </div>
              <button
                type="button"
                onClick={() => setActiveArticle(null)}
                className="min-h-[40px] rounded-lg border border-stone-300 px-4 py-2 text-xs font-medium text-stone-800 hover:bg-stone-50"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
