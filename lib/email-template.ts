// Gabarit commun à tous les e-mails ELVARRA (contact, 2FA, notifications…).
// Un seul endroit à modifier pour changer l'allure de tous les e-mails.
// Toutes les mises en forme sont en styles inline (seule méthode fiable dans les messageries).

export const COLORS = {
    navy: '#071A31',
    cream: '#FCFBF8',
    text: '#071A31',
    muted: '#5b6675',
    border: '#e3e0d8',
  };
  
  // Les valeurs saisies par les visiteurs, ou issues de la base (noms, titres, commentaires)
  // sont insérées dans du HTML : on les échappe toujours.
  export function escapeHtml(value: string): string {
    return value
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  
  // URL publique du site, pour les liens des e-mails (sans slash final)
  export function appUrl(): string {
    const url =
      process.env.NEXT_PUBLIC_APP_URL || process.env.NEXT_PUBLIC_SITE_URL || 'https://www.elvarra.fr';
    return url.replace(/\/+$/, '');
  }
  
  // ───────────── Gabarit général ─────────────
  
  // `footerNote` : HTML de confiance (jamais de saisie utilisateur), affiché au-dessus des coordonnées
  export function layout(title: string, content: string, footerNote = ''): string {
    return `
      <div style="background: ${COLORS.cream}; padding: 24px 12px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;">
        <div style="max-width: 600px; margin: 0 auto;">
          <div style="background: ${COLORS.navy}; padding: 28px 30px; border-radius: 10px 10px 0 0;">
            <h1 style="margin: 0; font-size: 26px; font-weight: 800; letter-spacing: 0.5px; color: ${COLORS.cream};">ELVARRA</h1>
            <p style="margin: 8px 0 0 0; font-size: 14px; color: ${COLORS.cream}; opacity: 0.8;">${escapeHtml(title)}</p>
          </div>
  
          <div style="background: #ffffff; padding: 30px; border: 1px solid ${COLORS.border}; border-top: none; border-radius: 0 0 10px 10px;">
            ${content}
          </div>
  
          <div style="text-align: center; margin-top: 18px; color: ${COLORS.muted}; font-size: 12px; line-height: 1.6;">
            ${footerNote ? `<p style="margin: 0 0 12px 0;">${footerNote}</p>` : ''}
            <p style="margin: 0;">ELVARRA - Pilotage &amp; conduite de travaux externalisés</p>
            <p style="margin: 0;">47 rue Marcel Dassault, 92100 Boulogne-Billancourt</p>
            <p style="margin: 0;">01 85 09 97 48 - hello@elvarra.fr</p>
          </div>
        </div>
      </div>`;
  }
  
  // ───────────── Briques réutilisables ─────────────
  
  // « Bonjour Nom, »
  export function greeting(name: string): string {
    return `
      <p style="margin: 0 0 18px 0; color: ${COLORS.text}; font-size: 16px;">
        Bonjour <strong>${escapeHtml(name)}</strong>,
      </p>`;
  }
  
  // Paragraphe courant. `html` est de confiance : échapper en amont toute donnée variable.
  export function paragraph(html: string): string {
    return `<p style="margin: 0 0 20px 0; color: ${COLORS.muted}; font-size: 14px; line-height: 1.6;">${html}</p>`;
  }
  
  // Encadré crème avec filet marine à gauche (réponse, message, alerte…)
  export function panel(html: string): string {
    return `
      <div style="margin: 20px 0; padding: 18px 20px; background: ${COLORS.cream}; border-left: 4px solid ${COLORS.navy}; border-radius: 0 6px 6px 0;">
        ${html}
      </div>`;
  }
  
  // Bouton d'action
  export function button(href: string, label: string): string {
    return `
      <p style="margin: 24px 0;">
        <a href="${escapeHtml(href)}" style="display: inline-block; background: ${COLORS.navy}; color: ${COLORS.cream}; text-decoration: none; padding: 13px 26px; border-radius: 6px; font-size: 15px; font-weight: 600;">${escapeHtml(label)}</a>
      </p>`;
  }
  
  // Signature
  export function signature(name = "L'équipe ELVARRA"): string {
    return `
      <p style="margin: 24px 0 0 0; color: ${COLORS.muted}; font-size: 14px; line-height: 1.6;">
        Cordialement,<br>
        <strong style="color: ${COLORS.text};">${escapeHtml(name)}</strong>
      </p>`;
  }