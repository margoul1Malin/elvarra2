
import ContactForm from "@/components/contact-form";


/**
 * Agenda de prise de rendez-vous (Calendly, Cal.com, etc.)
 * Ajoutez NEXT_PUBLIC_BOOKING_URL dans votre .env pour afficher la section.
 */
const bookingUrl = process.env.NEXT_PUBLIC_BOOKING_URL;

const questions = [
  "Vous recherchez un renfort opérationnel pour piloter vos chantiers ?",
  "Vous souhaitez externaliser votre conduite de travaux ou votre gestion d'affaires ?",
  "Vous préparez une consultation ou une mission d'assistance technique ?",
];

const linkClass =
  "font-semibold underline underline-offset-4 hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FCFBF8]";

export default function ContactPage() {
  return (
    <div className="clearbg text-[#071A31] pt-24">
      <section className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        {/* ───────── Colonne sombre : message + coordonnées ───────── */}
        <div className="darkbg text-[#FCFBF8] lg:rounded-tr-3xl">
          <div className="ml-auto max-w-xl px-6 py-16 lg:px-12 lg:py-24">
            <h1 className="text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Parlons de votre besoin.
            </h1>

            <ul className="mt-10 text-lg text-[#FCFBF8]/90">
              {questions.map((q) => (
                <li key={q} className="border-t border-[#FCFBF8]/20 py-4">
                  {q}
                </li>
              ))}
            </ul>

            <p className="border-t border-[#FCFBF8]/20 pt-6 text-lg">
              Présentez-nous votre situation afin que nous puissions identifier les modalités
              d&apos;intervention adaptées à votre besoin.
            </p>

            <div className="mt-14">
              <h2 className="text-2xl font-bold">Coordonnées</h2>

              <address className="mt-5 not-italic leading-relaxed text-[#FCFBF8]/90">
                <strong className="text-[#FCFBF8]">ELVARRA</strong>
                <br />
                47 rue Marcel Dassault
                <br />
                92100 Boulogne-Billancourt
              </address>

              <dl className="mt-6 grid gap-x-6 gap-y-3 sm:grid-cols-[auto_1fr]">
                <dt className="text-[#FCFBF8]/70">Téléphone</dt>
                <dd>
                  <a href="tel:+33185099748" className={linkClass}>
                    +33 (0)1 85 09 97 48
                  </a>
                </dd>

                <dt className="text-[#FCFBF8]/70">E-mail</dt>
                <dd>
                  <a href="mailto:hello@elvarra.fr" className={linkClass}>
                    hello@elvarra.fr
                  </a>
                </dd>

                <dt className="text-[#FCFBF8]/70">Site internet</dt>
                <dd>
                  <a href="https://elvarra.fr" className={linkClass}>
                    elvarra.fr
                  </a>
                </dd>

                <dt className="text-[#FCFBF8]/70">Zone d&apos;intervention</dt>
                <dd>Paris et Île-de-France</dd>
              </dl>
            </div>
          </div>
        </div>

        {/* ───────── Colonne claire : formulaire ───────── */}
        <div>
          <div className="mr-auto px-6 py-16 lg:px-12 lg:py-24">
            <h2 className="sr-only">Formulaire de contact</h2>
            <ContactForm variant="full" source="contact" submitLabel="Envoyer ma demande" />
          </div>
        </div>
      </section>

      {/* ───────── Agenda de prise de rendez-vous (optionnel) ───────── */}
      {bookingUrl && (
        <section className="border-t border-[#071A31]/10 bg-white py-20 sm:py-24">
          <div className="mx-auto w-full max-w-6xl px-6">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Vous préférez réserver un créneau ?
            </h2>
            <iframe
              src={bookingUrl}
              title="Prise de rendez-vous en ligne avec ELVARRA"
              className="mt-10 h-[700px] w-full rounded-xl border border-[#071A31]/20"
              loading="lazy"
            />
          </div>
        </section>
      )}
    </div>
  );
}