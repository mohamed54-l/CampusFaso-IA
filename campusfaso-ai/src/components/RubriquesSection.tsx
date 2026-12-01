import { useState } from "react";
import { ArrowUpRight, CheckCircle2 } from "lucide-react";
import type { RubriqueGuide } from "../types/knowledge";

interface RubriquesSectionProps {
  rubriques: RubriqueGuide[];
  onAskAi: (question: string) => void;
}

export function RubriquesSection({ rubriques, onAskAi }: RubriquesSectionProps) {
  const [selectedId, setSelectedId] = useState<string>(rubriques[0]?.id || "");
  const [imgError, setImgError] = useState(false);

  const selected = rubriques.find((r) => r.id === selectedId) || rubriques[0];
  const featuredImage = rubriques.find((r) => r.featuredImage)?.featuredImage;

  return (
    <section id="rubriques" className="border-b border-stone-200 bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold text-[#007A38]">
            Procédures d&apos;orientation · Guides &amp; Rubriques CampusFaso
          </p>
          <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl text-balance">
            Comprendre chaque service de la plateforme officielle
          </h2>
          <p className="mt-2 text-base leading-relaxed text-stone-600">
            Sélectionnez une rubrique officielle de campusfaso.bf pour consulter son
            rôle, les étapes à suivre et accéder directement au portail.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
          {/* Left: Interactive Rubriques Directory */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
            {rubriques.map((rubrique) => {
              const isSelected = rubrique.id === selected?.id;
              return (
                <button
                  key={rubrique.id}
                  type="button"
                  onClick={() => setSelectedId(rubrique.id)}
                  className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors ${
                    isSelected
                      ? "border-[#007A38] bg-[#007A38]/5"
                      : "border-stone-200 bg-white hover:border-stone-300 hover:bg-stone-50/60"
                  }`}
                >
                  <span className="text-xs font-medium text-stone-500 tabular-nums">
                    {rubrique.indexLabel}
                  </span>
                  <h3 className="mt-1 text-base font-semibold text-stone-900">
                    {rubrique.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">
                    {rubrique.shortDesc}
                  </p>
                </button>
              );
            })}
          </div>

          {/* Right: Selected Rubrique Detailed Guide Panel */}
          {selected && (
            <div className="rounded-2xl border border-stone-200 bg-stone-50/60 p-6 lg:sticky lg:top-24 lg:col-span-5">
              {featuredImage && !imgError && (
                <div className="mb-5 overflow-hidden rounded-xl border border-stone-200 bg-white">
                  <img
                    src={featuredImage}
                    alt="Étudiante travaillant sur ordinateur portable pour son dossier CampusFaso"
                    referrerPolicy="no-referrer"
                    onError={() => setImgError(true)}
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
              )}

              <p className="text-xs font-semibold text-[#007A38] tabular-nums">
                {selected.indexLabel}
              </p>
              <h3 className="mt-1 text-xl font-bold text-stone-900">
                {selected.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-stone-700">
                {selected.purpose}
              </p>

              <div className="mt-5 border-t border-stone-200 pt-4">
                <h4 className="text-xs font-semibold text-stone-900">
                  Étapes recommandées
                </h4>
                <ul className="mt-3 space-y-2.5">
                  {selected.steps.map((step, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-2.5 text-sm leading-relaxed text-stone-700"
                    >
                      <CheckCircle2
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#007A38]"
                        aria-hidden="true"
                      />
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
                <a
                  href={selected.targetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#FBD400] px-4 py-2 text-sm font-semibold text-stone-950 transition-colors hover:bg-[#eac500]"
                >
                  <span className="truncate">{selected.ctaLabel}</span>
                  <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                </a>
                <button
                  type="button"
                  onClick={() =>
                    onAskAi(
                      `Explique-moi en détail comment utiliser la rubrique « ${selected.title} » sur CampusFaso.`,
                    )
                  }
                  className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-800 transition-colors hover:border-[#007A38] hover:text-[#007A38] whitespace-nowrap"
                >
                  Demander à l&apos;IA
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
