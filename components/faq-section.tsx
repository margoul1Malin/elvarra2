import { ChevronDown } from "lucide-react";

interface FAQItem {
  question: string;
  answer: string;
}

interface FAQSectionProps {
  faq: FAQItem[];
}

export default function FAQSection({ faq }: FAQSectionProps) {
  // Générer le JSON-LD pour Schema.org
  const generateJsonLd = () => {
    const jsonLd = {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": faq.map((item) => ({
        "@type": "Question",
        "name": item.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": item.answer
        }
      }))
    };

    return jsonLd;
  };

  return (
    <>
      {/* JSON-LD Schema.org pour Google */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(generateJsonLd()) }}
      />

      {/* Section FAQ visible */}
      <section className="mt-16 max-w-7xl mx-auto px-4">
        <div className="text-center mb-10">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4 text-slate-900 dark:text-white">
            Questions Fréquentes
          </h2>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Trouvez rapidement des réponses aux questions les plus courantes sur notre blog psychologique.
          </p>
        </div>
        
        {/* FAQ avec balises details/summary pour Google - Pur CSS */}
        <div className="faq-container grid gap-4 sm:grid-cols-1 lg:grid-cols-2">
          {faq.map((item, index) => (
            <details key={index} className="faq-item">
              <summary className="faq-summary">
                <span className="flex-1 pr-2">{item.question}</span>
                <ChevronDown className="faq-icon" />
              </summary>
              <div className="faq-content">
                {item.answer}
              </div>
            </details>
          ))}
        </div>
      </section>
    </>
  );
} 