import nodemailer from 'nodemailer';
import { COLORS, escapeHtml, layout } from './email-template';

// Configuration du transporteur email (OVH)
// EMAIL_SECURE est une chaîne dans le .env : on la compare explicitement.
// Port 587 + EMAIL_SECURE=false => STARTTLS | Port 465 + EMAIL_SECURE=true => TLS direct
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587', 10),
  secure: process.env.EMAIL_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

const FROM_NAME = process.env.SMTP_FROM_NAME || 'ELVARRA';
const FROM = `"${FROM_NAME}" <${process.env.SMTP_USER}>`;

// Interface pour les données de contact
interface ContactData {
  name: string;
  email: string;
  subject: string;
  message: string;
  // Champs optionnels du formulaire ELVARRA
  company?: string;
  phone?: string;
  requestType?: string;
  location?: string;
  frequency?: string;
  startDate?: string; // déjà formatée (ex. 15/01/2027)
}

// Interface pour les données de réponse
interface ReplyData {
  content: string;
  adminName: string;
}

// Interface pour les notifications
interface NotificationEmailData {
  to: string;
  subject: string;
  html: string;
}

// ───────────── Helpers ─────────────

function nowFr(): string {
  return new Date().toLocaleString('fr-FR', { timeZone: 'Europe/Paris' });
}

// Lignes du récapitulatif (uniquement les champs renseignés)
function detailRows(c: ContactData): string {
  const rows: Array<[string, string | undefined]> = [
    ['Entreprise ou organisation', c.company],
    ['Téléphone', c.phone],
    ['Type de demande', c.requestType],
    ['Localisation des opérations', c.location],
    ["Fréquence d'intervention envisagée", c.frequency],
    ['Date de démarrage souhaitée', c.startDate],
  ];

  return rows
    .filter(([, value]) => value)
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding: 8px 12px 8px 0; color: ${COLORS.muted}; font-size: 14px; vertical-align: top; white-space: nowrap;">${escapeHtml(label)}</td>
          <td style="padding: 8px 0; color: ${COLORS.text}; font-size: 14px; font-weight: 600;">${escapeHtml(value as string)}</td>
        </tr>`
    )
    .join('');
}

function messageBox(label: string, message: string): string {
  return `
    <div style="margin-top: 20px; padding: 16px 18px; background: ${COLORS.cream}; border-left: 4px solid ${COLORS.navy}; border-radius: 0 6px 6px 0;">
      <p style="margin: 0 0 8px 0; color: ${COLORS.muted}; font-size: 13px;"><strong>${escapeHtml(label)}</strong></p>
      <p style="margin: 0; color: ${COLORS.text}; font-size: 14px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(message)}</p>
    </div>`;
}

// ───────────── Envois ─────────────

// Fonction pour envoyer un email de réponse
export async function sendReplyEmail(
  contactData: ContactData,
  replyData: ReplyData
) {
  try {
    const html = layout(
      'Réponse à votre demande de contact',
      `
        <p style="margin: 0 0 18px 0; color: ${COLORS.text}; font-size: 16px;">
          Bonjour <strong>${escapeHtml(contactData.name)}</strong>,
        </p>

        <p style="margin: 0 0 20px 0; color: ${COLORS.muted}; font-size: 14px; line-height: 1.6;">
          Suite à votre demande : <strong style="color: ${COLORS.text};">${escapeHtml(contactData.subject)}</strong>
        </p>

        <div style="padding: 18px 20px; background: ${COLORS.cream}; border-left: 4px solid ${COLORS.navy}; border-radius: 0 6px 6px 0;">
          <p style="margin: 0; color: ${COLORS.text}; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(replyData.content)}</p>
        </div>

        <p style="margin: 24px 0 0 0; color: ${COLORS.muted}; font-size: 14px; line-height: 1.6;">
          Cordialement,<br>
          <strong style="color: ${COLORS.text};">${escapeHtml(replyData.adminName)}</strong><br>
          ELVARRA
        </p>

        <hr style="border: none; border-top: 1px solid ${COLORS.border}; margin: 28px 0 20px 0;">

        <div style="font-size: 12px; color: ${COLORS.muted};">
          <p style="margin: 0 0 8px 0;"><strong>Votre message d'origine :</strong></p>
          <p style="margin: 0; line-height: 1.5; white-space: pre-wrap;">${escapeHtml(contactData.message)}</p>
        </div>
      `
    );

    const info = await transporter.sendMail({
      from: FROM,
      to: contactData.email,
      subject: `Réponse à votre demande : ${contactData.subject}`,
      html,
    });

    console.log('Email envoyé:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Erreur lors de l\'envoi de l\'email:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Erreur inconnue' };
  }
}

// Fonction pour envoyer un email de confirmation de contact (au visiteur)
export async function sendContactConfirmationEmail(contactData: ContactData) {
  try {
    const rows = detailRows(contactData);

    const html = layout(
      'Confirmation de votre demande',
      `
        <p style="margin: 0 0 18px 0; color: ${COLORS.text}; font-size: 16px;">
          Bonjour <strong>${escapeHtml(contactData.name)}</strong>,
        </p>

        <p style="margin: 0 0 20px 0; color: ${COLORS.muted}; font-size: 14px; line-height: 1.6;">
          Nous avons bien reçu votre demande et nous vous en remercions. Nous reviendrons vers vous
          dans les meilleurs délais pour échanger sur votre besoin.
        </p>

        <p style="margin: 0 0 8px 0; color: ${COLORS.text}; font-size: 14px;"><strong>Récapitulatif de votre demande</strong></p>
        <table role="presentation" style="border-collapse: collapse; width: 100%;">
          <tr>
            <td style="padding: 8px 12px 8px 0; color: ${COLORS.muted}; font-size: 14px; vertical-align: top; white-space: nowrap;">Objet</td>
            <td style="padding: 8px 0; color: ${COLORS.text}; font-size: 14px; font-weight: 600;">${escapeHtml(contactData.subject)}</td>
          </tr>
          ${rows}
          <tr>
            <td style="padding: 8px 12px 8px 0; color: ${COLORS.muted}; font-size: 14px; vertical-align: top; white-space: nowrap;">Envoyée le</td>
            <td style="padding: 8px 0; color: ${COLORS.text}; font-size: 14px; font-weight: 600;">${escapeHtml(nowFr())}</td>
          </tr>
        </table>

        ${messageBox('Description du besoin', contactData.message)}

        <p style="margin: 24px 0 0 0; color: ${COLORS.muted}; font-size: 14px; line-height: 1.6;">
          Cordialement,<br>
          <strong style="color: ${COLORS.text};">L'équipe ELVARRA</strong>
        </p>
      `
    );

    const info = await transporter.sendMail({
      from: FROM,
      to: contactData.email,
      subject: 'Confirmation de votre demande - ELVARRA',
      html,
    });

    console.log('Email de confirmation envoyé:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Erreur lors de l\'envoi de l\'email de confirmation:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Erreur inconnue' };
  }
}

// Notification interne : prévient ELVARRA qu'une nouvelle demande est arrivée
// Destinataire : CONTACT_NOTIFICATION_EMAIL, sinon la boîte SMTP_USER.
// "Répondre" dans la messagerie écrit directement au visiteur (replyTo).
export async function sendContactNotificationEmail(contactData: ContactData) {
  try {
    const to = process.env.CONTACT_NOTIFICATION_EMAIL || process.env.SMTP_USER;

    const html = layout(
      'Nouvelle demande de contact',
      `
        <table role="presentation" style="border-collapse: collapse; width: 100%;">
          <tr>
            <td style="padding: 8px 12px 8px 0; color: ${COLORS.muted}; font-size: 14px; vertical-align: top; white-space: nowrap;">Nom</td>
            <td style="padding: 8px 0; color: ${COLORS.text}; font-size: 14px; font-weight: 600;">${escapeHtml(contactData.name)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 12px 8px 0; color: ${COLORS.muted}; font-size: 14px; vertical-align: top; white-space: nowrap;">E-mail</td>
            <td style="padding: 8px 0; font-size: 14px; font-weight: 600;"><a href="mailto:${escapeHtml(contactData.email)}" style="color: ${COLORS.navy};">${escapeHtml(contactData.email)}</a></td>
          </tr>
          ${detailRows(contactData)}
          <tr>
            <td style="padding: 8px 12px 8px 0; color: ${COLORS.muted}; font-size: 14px; vertical-align: top; white-space: nowrap;">Reçue le</td>
            <td style="padding: 8px 0; color: ${COLORS.text}; font-size: 14px; font-weight: 600;">${escapeHtml(nowFr())}</td>
          </tr>
        </table>

        ${messageBox('Description du besoin', contactData.message)}
      `
    );

    const info = await transporter.sendMail({
      from: FROM,
      to,
      replyTo: `"${contactData.name.replace(/["\r\n]/g, '')}" <${contactData.email}>`,
      subject: `Nouvelle demande : ${contactData.subject}`,
      html,
    });

    console.log('Email de notification interne envoyé:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Erreur lors de l\'envoi de la notification interne:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Erreur inconnue' };
  }
}

// Fonction générique pour envoyer des emails de notification
export async function sendEmail(emailData: NotificationEmailData) {
  try {
    const info = await transporter.sendMail({
      from: FROM,
      to: emailData.to,
      subject: emailData.subject,
      html: emailData.html,
    });

    console.log('Email de notification envoyé:', info.messageId);
    return { success: true, messageId: info.messageId };
  } catch (error) {
    console.error('Erreur lors de l\'envoi de l\'email de notification:', error);
    return { success: false, error: error instanceof Error ? error.message : 'Erreur inconnue' };
  }
}

export default transporter;