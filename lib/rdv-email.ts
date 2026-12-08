import transporter, { sendEmail } from './email';
import { COLORS, escapeHtml, layout, greeting, paragraph, panel, signature } from './email-template';
import { MODE_LABEL, OFFICE_ADDRESS, formatRdvDateTime, type AppointmentMode } from './rdv';

// E-mails liés aux rendez-vous. Mêmes variables d'environnement que les autres e-mails :
// SMTP_HOST / SMTP_PORT / EMAIL_SECURE / SMTP_USER / SMTP_PASS / SMTP_FROM_NAME
// et CONTACT_NOTIFICATION_EMAIL (sinon SMTP_USER, sinon hello@elvarra.fr) pour la notification interne.

export type AppointmentEmailKind = 'created' | 'rescheduled' | 'mode_changed' | 'cancelled';

export interface AppointmentEmailData {
  name: string;
  email: string;
  phone?: string | null;
  company?: string | null;
  requestType?: string | null;
  location?: string | null;
  startsAt: Date;
  mode: AppointmentMode;
  previousStartsAt?: Date;
  previousMode?: AppointmentMode;
}

const FROM = `"${process.env.SMTP_FROM_NAME || 'ELVARRA'}" <${process.env.SMTP_USER}>`;

const row = (label: string, value: string, strike = false) => `
  <tr>
    <td style="padding: 8px 12px 8px 0; color: ${COLORS.muted}; font-size: 14px; vertical-align: top; white-space: nowrap;">${escapeHtml(label)}</td>
    <td style="padding: 8px 0; color: ${COLORS.text}; font-size: 14px; font-weight: 600;${strike ? ' text-decoration: line-through;' : ''}">${escapeHtml(value)}</td>
  </tr>`;

function rdvTable(d: AppointmentEmailData, kind: AppointmentEmailKind, internal: boolean): string {
  const rows: string[] = [];
  if (internal) {
    rows.push(row('Nom', d.name), row('E-mail', d.email));
    if (d.phone) rows.push(row('Téléphone', d.phone));
    if (d.company) rows.push(row('Entreprise', d.company));
    if (d.requestType) rows.push(row('Type de demande', d.requestType));
    if (d.location) rows.push(row('Localisation', d.location));
  }
  if (d.previousStartsAt && kind === 'rescheduled') {
    rows.push(row('Ancien créneau', formatRdvDateTime(d.previousStartsAt), true));
  }
  rows.push(row(kind === 'cancelled' ? 'Créneau annulé' : 'Date et heure', formatRdvDateTime(d.startsAt), kind === 'cancelled'));
  if (kind !== 'cancelled') {
    rows.push(row('Modalité', MODE_LABEL[d.mode]));
    rows.push(
      row(
        d.mode === 'PHONE' ? 'Contact' : 'Lieu',
        d.mode === 'PHONE'
          ? d.phone
            ? `Nous vous appellerons au ${d.phone}`
            : 'Nous vous contacterons par téléphone'
          : OFFICE_ADDRESS
      )
    );
  }
  return `<table role="presentation" style="border-collapse: collapse; width: 100%;">${rows.join('')}</table>`;
}

const VISITOR_COPY: Record<AppointmentEmailKind, { subject: string; title: string; intro: string }> = {
  created: {
    subject: 'Confirmation de votre rendez-vous - ELVARRA',
    title: 'Confirmation de votre rendez-vous',
    intro: 'Votre rendez-vous avec ELVARRA est confirmé. Voici le récapitulatif :',
  },
  rescheduled: {
    subject: 'Votre rendez-vous a été déplacé - ELVARRA',
    title: 'Votre rendez-vous a été déplacé',
    intro: 'Nous avons dû modifier la date ou l\'heure de votre rendez-vous. Voici le nouveau créneau :',
  },
  mode_changed: {
    subject: 'Modalité de votre rendez-vous modifiée - ELVARRA',
    title: 'Modalité de votre rendez-vous',
    intro: 'La modalité de votre rendez-vous a été modifiée. Voici le récapitulatif à jour :',
  },
  cancelled: {
    subject: 'Votre rendez-vous a été annulé - ELVARRA',
    title: 'Annulation de votre rendez-vous',
    intro: 'Votre rendez-vous a été annulé. Si vous souhaitez en fixer un nouveau, répondez simplement à cet e-mail ou appelez-nous au 01 85 09 97 48.',
  },
};

const INTERNAL_TITLE: Record<AppointmentEmailKind, string> = {
  created: 'Nouveau rendez-vous',
  rescheduled: 'Rendez-vous déplacé',
  mode_changed: 'Modalité de rendez-vous modifiée',
  cancelled: 'Rendez-vous annulé',
};

/**
 * Envoie l'e-mail au visiteur (si notifyVisitor) et la notification interne.
 * Ne lève jamais d'erreur : un échec d'envoi ne doit pas bloquer l'action.
 */
export async function sendAppointmentEmails(
  kind: AppointmentEmailKind,
  data: AppointmentEmailData,
  notifyVisitor = true
): Promise<void> {
  const copy = VISITOR_COPY[kind];
  const internalTo =
    process.env.CONTACT_NOTIFICATION_EMAIL || process.env.SMTP_USER || 'hello@elvarra.fr';

  const visitorHtml = layout(
    copy.title,
    `${greeting(data.name)}${paragraph(escapeHtml(copy.intro))}${panel(rdvTable(data, kind, false))}${signature()}`
  );
  const internalHtml = layout(INTERNAL_TITLE[kind], panel(rdvTable(data, kind, true)));

  const tasks: Array<Promise<unknown>> = [
    transporter.sendMail({
      from: FROM,
      to: internalTo,
      replyTo: `"${data.name.replace(/["\r\n]/g, '')}" <${data.email}>`,
      subject: `${INTERNAL_TITLE[kind]} : ${data.name} - ${formatRdvDateTime(data.startsAt)}`,
      html: internalHtml,
    }),
  ];
  if (notifyVisitor) {
    tasks.push(sendEmail({ to: data.email, subject: copy.subject, html: visitorHtml }));
  }

  const results = await Promise.allSettled(tasks);
  results.forEach((r, i) => {
    const label = i === 0 ? 'interne' : 'visiteur';
    if (r.status === 'rejected') {
      console.error(`Erreur e-mail rendez-vous (${label}):`, r.reason);
    } else if (i === 1 && !(r.value as { success?: boolean }).success) {
      console.error(`Erreur e-mail rendez-vous (${label}):`, (r.value as { error?: string }).error);
    }
  });
}