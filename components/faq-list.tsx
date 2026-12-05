import type { ReactNode } from "react";

export interface FaqItem {
  question: string;
  answer: ReactNode;
}

/** Questions fréquentes : blocs dépliables natifs (accessibles au clavier, sans JavaScript) */
export default function FaqList({ items }: { items: FaqItem[] }) {
  return (
    <div className="divide-y divide-[#071A31]/15 border-y border-[#071A31]/15">
      {items.map((item) => (
        <details key={item.question} className="group py-1">
          <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-lg font-semibold leading-snug marker:hidden focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31] [&::-webkit-details-marker]:hidden">
            <h3 className="min-w-0 text-lg font-semibold leading-snug">{item.question}</h3>
            <span
              aria-hidden="true"
              className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-[#071A31]/30 text-lg leading-none transition group-open:rotate-45"
            >
              +
            </span>
          </summary>
          <div className="max-w-3xl pb-6 text-lg leading-relaxed text-[#071A31]/85">{item.answer}</div>
        </details>
      ))}
    </div>
  );
}