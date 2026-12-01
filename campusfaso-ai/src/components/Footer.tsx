interface FooterProps {
  onNavigate: (id: string) => void;
  onOpenAdmin: () => void;
}

export function Footer({ onNavigate, onOpenAdmin }: FooterProps) {
  return (
    <footer className="bg-stone-100 py-10 text-sm text-stone-700">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 gap-8 border-b border-stone-200 pb-8 md:grid-cols-12">
          <div className="md:col-span-5">
            <p className="font-display text-base font-bold tracking-tight">
              <span className="text-stone-900">CAMPUS</span>
              <span className="text-[#007A38]">FASO</span>{" "}
              <span className="text-[#C81E28]">AI</span>
            </p>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              Burkina Faso · Accompagnement indépendant autour de la plateforme
              officielle du Ministère de l&apos;Enseignement Supérieur, de la
              Recherche Scientifique et de l&apos;Innovation (MESRSI / DGES).
            </p>
            <p className="mt-2 text-xs leading-relaxed text-stone-600">
              Le dépôt officiel des dossiers s&apos;effectue exclusivement sur{" "}
              <a
                href="https://campusfaso.bf/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[#007A38] underline underline-offset-2"
              >
                campusfaso.bf
              </a>
              .
            </p>
          </div>

          <div className="md:col-span-4">
            <p className="text-xs font-semibold text-stone-900">
              Navigation du guide
            </p>
            <ul className="mt-2.5 grid grid-cols-2 gap-y-2 text-xs font-medium text-stone-700">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("assistant")}
                  className="hover:text-[#007A38]"
                >
                  Assistant IA
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("rubriques")}
                  className="hover:text-[#007A38]"
                >
                  Rubriques CampusFaso
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("vie-etudiante")}
                  className="hover:text-[#007A38]"
                >
                  Vie étudiante &amp; FAQ
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate("calendrier")}
                  className="hover:text-[#007A38]"
                >
                  Calendrier &amp; Contacts
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenAdmin}
                  className="hover:text-[#007A38]"
                >
                  Administration
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="text-xs font-semibold text-stone-900">
              Assistance officielle
            </p>
            <p className="mt-2 font-mono text-sm font-bold text-[#C81E28] tabular-nums">
              Numéro Vert : 80 00 13 80
            </p>
            <p className="mt-1 text-xs text-stone-600">
              Jours ouvrables · 8h00 à 18h00
            </p>
            <p className="mt-1.5 text-xs text-stone-600">
              orientation@campusfaso.bf
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-2 text-xs text-stone-500 sm:flex-row sm:items-center sm:justify-between">
          <p>CampusFaso AI · Portail indépendant d&apos;information étudiante</p>
          <p className="font-mono tabular-nums">
            Portail officiel : https://campusfaso.bf/
          </p>
        </div>
      </div>
    </footer>
  );
}
