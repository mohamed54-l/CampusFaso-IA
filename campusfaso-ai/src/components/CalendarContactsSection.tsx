import { ArrowUpRight, Mail, Phone } from "lucide-react";
import type { CampaignDate, OfficialContacts } from "../types/knowledge";
import { isSafeHttpUrl } from "../utils/knowledge";

interface CalendarContactsSectionProps {
  campaignTitle: string;
  dates: CampaignDate[];
  contacts: OfficialContacts;
}

export function CalendarContactsSection({
  campaignTitle,
  dates,
  contacts,
}: CalendarContactsSectionProps) {
  return (
    <section id="calendrier" className="border-b border-stone-200 bg-white py-12 sm:py-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Campaign Schedule Table */}
        <div>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-xs font-semibold text-[#007A38]">
                Calendrier &amp; Campagnes
              </p>
              <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl text-balance">
                {campaignTitle}
              </h2>
            </div>
            <p className="text-xs text-stone-600 sm:max-w-sm sm:text-right">
              Vérifiez systématiquement les communiqués officiels publiés sur{" "}
              <a
                href="https://campusfaso.bf/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-[#007A38] underline underline-offset-2"
              >
                campusfaso.bf
              </a>{" "}
              en cas de prolongation ou mise à jour.
            </p>
          </div>

          <div className="mt-6 overflow-x-auto rounded-2xl border border-stone-200 bg-white">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-stone-200 bg-stone-50 text-xs font-semibold text-stone-700">
                  <th className="px-4 py-3.5">Session / Volet</th>
                  <th className="px-4 py-3.5">Opération</th>
                  <th className="px-4 py-3.5">Période indicative</th>
                  <th className="px-4 py-3.5">Public concerné</th>
                  <th className="px-4 py-3.5">Statut</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200" data-testid="campaign-dates-body">
                {dates.map((item) => (
                  <tr key={item.id} className="align-top hover:bg-stone-50/50">
                    <td className="px-4 py-4 font-medium text-stone-900">
                      {item.session}
                    </td>
                    <td className="px-4 py-4 text-stone-700">
                      <p className="font-medium text-stone-900">{item.label}</p>
                      {item.note && (
                        <p className="mt-1 text-xs text-stone-500">{item.note}</p>
                      )}
                    </td>
                    <td className="px-4 py-4 text-stone-700 tabular-nums">
                      {item.period}
                    </td>
                    <td className="px-4 py-4 text-stone-600">{item.audience}</td>
                    <td className="px-4 py-4 font-medium tabular-nums">
                      <span
                        className={
                          item.status === "Ouvert"
                            ? "text-[#007A38]"
                            : item.status === "Clôturé"
                              ? "text-stone-500"
                              : "text-amber-900"
                        }
                      >
                        {item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Official Contacts ("Besoin d'aide ?" Red Block inspired by campusfaso.bf) & Institutional Links */}
        <div
          id="contacts"
          className="mt-14 grid grid-cols-1 gap-8 border-t border-stone-200 pt-12 lg:grid-cols-12"
        >
          {/* Crimson Red Support Card matching campusfaso.bf */}
          <div className="rounded-2xl bg-[#C81E28] p-6 text-white lg:col-span-6">
            <p className="text-xs font-medium text-white/85">
              Assistance officielle CampusFaso
            </p>
            <h3 className="mt-1 text-2xl font-bold text-white">
              Besoin d&apos;aide ?
            </h3>

            <div className="mt-5 divide-y divide-white/20">
              <div className="pb-4">
                <p className="text-xs font-medium text-white/85">
                  Numéro Vert (Appel gratuit)
                </p>
                <a
                  href={`tel:${contacts.tollFree.replace(/\s+/g, "")}`}
                  className="mt-1 inline-flex items-center gap-2 font-mono text-2xl font-bold text-white tabular-nums hover:underline"
                >
                  <Phone className="h-5 w-5" aria-hidden="true" />
                  <span>{contacts.tollFree}</span>
                </a>
                <p className="mt-1 text-xs italic text-white/90">
                  {contacts.tollFreeHours}
                </p>
              </div>

              <div className="grid grid-cols-1 gap-4 py-4 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium text-white/85">
                    Lignes téléphoniques
                  </p>
                  <ul className="mt-1.5 space-y-1 font-mono text-sm font-medium text-white tabular-nums">
                    {contacts.phones.map((phone) => (
                      <li key={phone}>
                        <a
                          href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                          className="hover:underline"
                        >
                          {phone}
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <p className="text-xs font-medium text-white/85">
                    Courriels officiels
                  </p>
                  <ul className="mt-1.5 space-y-1 text-sm font-medium text-white">
                    {contacts.emails.map((email) => (
                      <li key={email}>
                        <a
                          href={`mailto:${email}`}
                          className="inline-flex items-center gap-1.5 break-all hover:underline"
                        >
                          <Mail className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                          <span>{email}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="pt-4">
                <p className="text-xs font-medium text-white/85">
                  Sur les réseaux sociaux
                </p>
                <div className="mt-2 flex flex-wrap gap-3 text-sm">
                  {contacts.socials
                    .filter((s) => isSafeHttpUrl(s.url))
                    .map((social) => (
                      <a
                        key={social.label}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-medium text-white underline decoration-white/40 underline-offset-4 hover:decoration-white"
                      >
                        <span>{social.label}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    ))}
                </div>
              </div>
            </div>
          </div>

          {/* Institutional Ecosystem */}
          <div className="rounded-2xl border border-stone-200 bg-stone-50/60 p-6 lg:col-span-6">
            <p className="text-xs font-semibold text-[#007A38]">
              Écosystème institutionnel
            </p>
            <h3 className="mt-1.5 text-xl font-bold text-stone-900">
              Liens utiles au Burkina Faso
            </h3>
            <p className="mt-2 text-sm text-stone-600">
              Sites de référence pour vérifier les communiqués ministériels, les
              orientations, les bourses et le prêt FONER.
            </p>

            <ul className="mt-5 divide-y divide-stone-200 border-t border-stone-200">
              {contacts.institutions
                .filter((inst) => isSafeHttpUrl(inst.url))
                .map((inst) => (
                  <li key={inst.name} className="py-3.5">
                    <a
                      href={inst.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex items-start justify-between gap-4"
                    >
                      <div>
                        <p className="text-sm font-semibold text-stone-900 group-hover:text-[#007A38]">
                          {inst.name}
                        </p>
                        <p className="mt-0.5 text-xs text-stone-600">{inst.role}</p>
                      </div>
                      <span className="inline-flex items-center gap-1 font-mono text-xs font-medium text-[#007A38] whitespace-nowrap shrink-0 group-hover:underline">
                        <span>{inst.url.replace(/^https?:\/\//, "").replace(/\/$/, "")}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </a>
                  </li>
                ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
