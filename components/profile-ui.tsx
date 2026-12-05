'use client';

import type { ReactNode } from 'react';

/**
 * Éléments d'interface partagés par les pages /profile, /profile/security,
 * /profile/notifications et par leur layout.
 * Palette du site : marine #071A31 et crème #FCFBF8, sans dégradés.
 */

/* ───────── Titres de page ───────── */

export const pageTitle = 'text-3xl font-extrabold tracking-tight sm:text-4xl';
export const pageLead = 'mt-2 max-w-2xl text-base text-[#071A31]/75';

/* ───────── Boutons (à utiliser sur <button> comme sur <Link>) ───────── */

const btn =
  'inline-flex items-center justify-center rounded-md px-4 py-2.5 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31] disabled:cursor-not-allowed disabled:opacity-50';

export const btnPrimary = `${btn} bg-[#071A31] text-[#FCFBF8] hover:bg-[#0d2a4d]`;
export const btnOutline = `${btn} border border-[#071A31]/30 text-[#071A31] hover:border-[#071A31] hover:bg-[#071A31]/5`;
export const btnDanger = `${btn} bg-red-700 text-white hover:bg-red-800`;
export const btnDangerOutline = `${btn} border border-red-700/40 text-red-700 hover:border-red-700 hover:bg-red-50`;
/** Petit lien d'action en texte (historique, listes) */
export const textAction =
  'rounded px-1 py-1 text-xs font-semibold underline underline-offset-2 transition hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#071A31] disabled:opacity-50';

/* ───────── Champs de formulaire ───────── */

export const field =
  'w-full rounded-md border border-[#071A31]/25 bg-white px-4 py-3 text-base text-[#071A31] placeholder:text-[#071A31]/40 focus:border-[#071A31] focus:outline-none focus:ring-2 focus:ring-[#071A31]/25';
export const label = 'block text-sm font-semibold text-[#071A31]';

/* ───────── Carte / section ───────── */

interface PanelProps {
  title: string;
  description?: string;
  /** Bouton ou lien affiché à droite du titre (sous le titre sur mobile) */
  action?: ReactNode;
  children: ReactNode;
  /** Titre de niveau 2 (défaut) ou plus discret pour les cartes de la colonne latérale */
  compact?: boolean;
}

export function Panel({ title, description, action, children, compact = false }: PanelProps) {
  return (
    <section className="min-w-0 rounded-xl border border-[#071A31]/15 bg-white">
      <div className="flex flex-col gap-3 p-5 pb-0 sm:flex-row sm:items-start sm:justify-between sm:p-6 sm:pb-0">
        <div className="min-w-0">
          <h2 className={compact ? 'text-lg font-bold' : 'text-xl font-bold'}>{title}</h2>
          {description && <p className="mt-1 text-sm text-[#071A31]/70">{description}</p>}
        </div>
        {action && <div className="shrink-0">{action}</div>}
      </div>
      <div className="min-w-0 p-5 sm:p-6">{children}</div>
    </section>
  );
}

/* ───────── Pastille ───────── */

const TAG_TONES = {
  solid: 'border-[#071A31] bg-[#071A31] text-[#FCFBF8]',
  outline: 'border-[#071A31]/30 text-[#071A31]/80',
  soft: 'border-[#071A31]/10 bg-[#071A31]/5 text-[#071A31]',
  success: 'border-green-700/30 bg-green-50 text-green-800',
  warning: 'border-amber-600/40 bg-amber-50 text-amber-900',
  danger: 'border-red-700/30 bg-red-50 text-red-700',
  info: 'border-blue-700/30 bg-blue-50 text-blue-800',
};

export type TagTone = keyof typeof TAG_TONES;

export function Tag({ tone = 'outline', children }: { tone?: TagTone; children: ReactNode }) {
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${TAG_TONES[tone]}`}
    >
      {children}
    </span>
  );
}

/* ───────── Interrupteur (remplace le Switch de la bibliothèque) ───────── */

interface ToggleProps {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
  /** Nom lu par les lecteurs d'écran */
  label: string;
}

export function Toggle({ checked, onCheckedChange, label }: ToggleProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onCheckedChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full border transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#071A31] ${
        checked ? 'border-[#071A31] bg-[#071A31]' : 'border-[#071A31]/30 bg-[#071A31]/10'
      }`}
    >
      <span
        aria-hidden="true"
        className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  );
}

/* ───────── Ligne « libellé / valeur » ───────── */

export function Row({ label: text, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <span>{text}</span>
      <span className="text-right">{children}</span>
    </div>
  );
}

/* ───────── Encadré d'information ───────── */

export function Callout({
  tone = 'info',
  title,
  children,
}: {
  tone?: 'info' | 'warning';
  title?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`rounded-r-md border-l-4 p-4 text-sm ${
        tone === 'warning' ? 'border-red-700 bg-red-50/60' : 'border-[#071A31] bg-[#FCFBF8]'
      }`}
    >
      {title && <p className="mb-1 font-semibold">{title}</p>}
      <div className="text-[#071A31]/85">{children}</div>
    </div>
  );
}

/* ───────── Liste de conseils (puces carrées du site) ───────── */

export function Tips({ items }: { items: { text: string; warning?: boolean }[] }) {
  return (
    <ul className="space-y-3">
      {items.map((item) => (
        <li key={item.text} className="flex items-start gap-3 text-sm">
          <span
            aria-hidden="true"
            className={`mt-1.5 h-2 w-2 shrink-0 rounded-sm ${item.warning ? 'bg-red-700' : 'bg-[#071A31]'}`}
          />
          <span>{item.text}</span>
        </li>
      ))}
    </ul>
  );
}

/* ───────── Pastille d'initiale ───────── */

export function Initial({ name, size = 'md' }: { name: string; size?: 'md' | 'lg' }) {
  return (
    <span
      aria-hidden="true"
      className={`darkbg flex shrink-0 items-center justify-center rounded-full font-bold text-[#FCFBF8] ${
        size === 'lg' ? 'h-20 w-20 text-3xl' : 'h-11 w-11 text-lg'
      }`}
    >
      {name.charAt(0).toUpperCase()}
    </span>
  );
}