import { prisma } from './prisma';
import { sendEmail } from './email';
import { COLORS, escapeHtml, layout, greeting, paragraph, panel, signature } from './email-template';
import crypto from 'crypto';
import { scheduleCodeCleanup } from './2fa-cleanup';

export interface TwoFactorCode {
  id: string;
  userId: string;
  code: string;
  type: 'LOGIN' | 'SETUP' | 'RESET';
  expiresAt: Date;
  used: boolean;
  attempts: number;
}

export interface TwoFactorSession {
  id: string;
  userId: string;
  sessionId: string;
  deviceName?: string | null;
  ip: string | null;
  userAgent: string | null;
  lastUsed: Date;
  expiresAt: Date;
  isActive: boolean;
}

/**
 * Génère un code de vérification à 6 chiffres
 */
export function generateVerificationCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

/**
 * Crée un nouveau code de vérification 2FA
 */
export async function createTwoFactorCode(
  userId: string,
  type: 'LOGIN' | 'SETUP' | 'RESET',
  expiresInMinutes: number = 10
): Promise<TwoFactorCode> {
  // Supprimer les anciens codes expirés
  await prisma.twoFactorCode.deleteMany({
    where: {
      userId,
      type,
      OR: [
        { expiresAt: { lt: new Date() } },
        { used: true }
      ]
    }
  });

  const code = generateVerificationCode();
  const expiresAt = new Date(Date.now() + expiresInMinutes * 60 * 1000);

  const twoFactorCode = await prisma.twoFactorCode.create({
    data: {
      userId,
      code,
      type,
      expiresAt,
      used: false,
      attempts: 0
    }
  });

  // Programmer la suppression automatique du code
  scheduleCodeCleanup(twoFactorCode.id, expiresAt);

  return twoFactorCode;
}

/**
 * Vérifie un code de vérification 2FA
 */
export async function verifyTwoFactorCode(
  userId: string,
  code: string,
  type: 'LOGIN' | 'SETUP' | 'RESET'
): Promise<{ success: boolean; message: string; codeId?: string }> {
  const twoFactorCode = await prisma.twoFactorCode.findFirst({
    where: {
      userId,
      code,
      type,
      used: false,
      expiresAt: { gt: new Date() }
    }
  });

  if (!twoFactorCode) {
    return {
      success: false,
      message: 'Code de vérification invalide ou expiré'
    };
  }

  // Vérifier le nombre de tentatives
  if (twoFactorCode.attempts >= 5) {
    await prisma.twoFactorCode.update({
      where: { id: twoFactorCode.id },
      data: { used: true }
    });
    return {
      success: false,
      message: 'Trop de tentatives. Le code a été invalidé.'
    };
  }

  // Marquer le code comme utilisé
  await prisma.twoFactorCode.update({
    where: { id: twoFactorCode.id },
    data: { used: true }
  });

  return {
    success: true,
    message: 'Code de vérification valide',
    codeId: twoFactorCode.id
  };
}

/**
 * Envoie un code de vérification par email
 */
export async function sendTwoFactorCode(
  userId: string,
  type: 'LOGIN' | 'SETUP' | 'RESET'
): Promise<{ success: boolean; message: string }> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId }
    });

    if (!user) {
      return {
        success: false,
        message: 'Utilisateur non trouvé'
      };
    }

    // Créer le code de vérification
    const twoFactorCode = await createTwoFactorCode(userId, type);

    // Préparer l'email
    const subject = getTwoFactorEmailSubject(type, twoFactorCode.code);
    const htmlContent = generateTwoFactorEmailHTML(user.username, twoFactorCode.code, type);

    // Envoyer l'email
    await sendEmail({
      to: user.email,
      subject,
      html: htmlContent
    });

    return {
      success: true,
      message: 'Code de vérification envoyé avec succès'
    };
  } catch (error) {
    console.error('Erreur lors de l\'envoi du code 2FA:', error);
    return {
      success: false,
      message: 'Erreur lors de l\'envoi du code de vérification'
    };
  }
}

/**
 * Active la 2FA pour un utilisateur
 */
export async function enableTwoFactor(userId: string): Promise<{ success: boolean; message: string }> {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        twoFactorEnabled: true,
        twoFactorSecret: crypto.randomBytes(32).toString('hex')
      }
    });

    return {
      success: true,
      message: '2FA activée avec succès'
    };
  } catch (error) {
    console.error('Erreur lors de l\'activation de la 2FA:', error);
    return {
      success: false,
      message: 'Erreur lors de l\'activation de la 2FA'
    };
  }
}

/**
 * Désactive la 2FA pour un utilisateur
 */
export async function disableTwoFactor(userId: string): Promise<{ success: boolean; message: string }> {
  try {
    await prisma.user.update({
      where: { id: userId },
      data: {
        twoFactorEnabled: false,
        twoFactorSecret: null
      }
    });

    // Supprimer tous les codes 2FA de l'utilisateur
    await prisma.twoFactorCode.deleteMany({
      where: { userId }
    });

    return {
      success: true,
      message: '2FA désactivée avec succès'
    };
  } catch (error) {
    console.error('Erreur lors de la désactivation de la 2FA:', error);
    return {
      success: false,
      message: 'Erreur lors de la désactivation de la 2FA'
    };
  }
}

/**
 * Crée une nouvelle session 2FA
 */
export async function createTwoFactorSession(
  userId: string,
  sessionId: string,
  ip: string,
  userAgent: string,
  deviceName?: string
): Promise<TwoFactorSession> {
  const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 jours

  const session = await prisma.twoFactorSession.create({
    data: {
      userId,
      sessionId,
      deviceName,
      ip,
      userAgent,
      lastUsed: new Date(),
      expiresAt,
      isActive: true
    }
  });

  return session;
}

/**
 * Vérifie si une session 2FA est valide
 */
export async function validateTwoFactorSession(
  userId: string,
  sessionId: string
): Promise<{ valid: boolean; session?: TwoFactorSession }> {
  const session = await prisma.twoFactorSession.findFirst({
    where: {
      userId,
      sessionId,
      isActive: true,
      expiresAt: { gt: new Date() }
    }
  });

  if (!session) {
    return { valid: false };
  }

  // Mettre à jour la dernière utilisation
  await prisma.twoFactorSession.update({
    where: { id: session.id },
    data: { lastUsed: new Date() }
  });

  return { valid: true, session };
}

/**
 * Révoque une session 2FA
 */
export async function revokeTwoFactorSession(sessionId: string): Promise<{ success: boolean; message: string }> {
  try {
    await prisma.twoFactorSession.update({
      where: { sessionId },
      data: { isActive: false }
    });

    return {
      success: true,
      message: 'Session révoquée avec succès'
    };
  } catch (error) {
    console.error('Erreur lors de la révocation de la session:', error);
    return {
      success: false,
      message: 'Erreur lors de la révocation de la session'
    };
  }
}

/**
 * Révoque toutes les sessions d'un utilisateur
 */
export async function revokeAllUserSessions(userId: string): Promise<{ success: boolean; message: string }> {
  try {
    await prisma.twoFactorSession.updateMany({
      where: { userId },
      data: { isActive: false }
    });

    return {
      success: true,
      message: 'Toutes les sessions ont été révoquées'
    };
  } catch (error) {
    console.error('Erreur lors de la révocation des sessions:', error);
    return {
      success: false,
      message: 'Erreur lors de la révocation des sessions'
    };
  }
}

/**
 * Nettoie les sessions et codes expirés
 */
export async function cleanupExpiredTwoFactorData(): Promise<void> {
  try {
    // Supprimer les codes expirés
    await prisma.twoFactorCode.deleteMany({
      where: {
        OR: [
          { expiresAt: { lt: new Date() } },
          { used: true }
        ]
      }
    });

    // Désactiver les sessions expirées
    await prisma.twoFactorSession.updateMany({
      where: {
        expiresAt: { lt: new Date() }
      },
      data: { isActive: false }
    });
  } catch (error) {
    console.error('Erreur lors du nettoyage des données 2FA:', error);
  }
}

// Fonctions utilitaires pour les emails
function getTwoFactorEmailSubject(type: 'LOGIN' | 'SETUP' | 'RESET', code: string): string {
  switch (type) {
    case 'LOGIN':
      return `Code de vérification ${code} pour votre connexion - ELVARRA`;
    case 'SETUP':
      return `Code de vérification ${code} pour activer la 2FA - ELVARRA`;
    case 'RESET':
      return `Code de vérification ${code} pour réinitialiser la 2FA - ELVARRA`;
    default:
      return `Code de vérification ${code} - ELVARRA`;
  }
}

export function generateTwoFactorEmailHTML(username: string, code: string, type: 'LOGIN' | 'SETUP' | 'RESET'): string {
  // actionText est un texte fixe défini plus bas : il n'a pas besoin d'être échappé
  const actionText = getActionText(type);

  const codeBox = `
    <div style="margin: 24px 0; padding: 22px; text-align: center; background: ${COLORS.cream}; border: 1px solid ${COLORS.border}; border-radius: 8px;">
      <div style="font-family: 'SF Mono', Menlo, Consolas, monospace; font-size: 34px; font-weight: 800; letter-spacing: 8px; color: ${COLORS.navy};">${escapeHtml(code)}</div>
    </div>`;

  const notice = panel(`
      <p style="margin: 0 0 8px 0; color: ${COLORS.text}; font-size: 14px;"><strong>Important</strong></p>
      <ul style="margin: 0; padding-left: 18px; color: ${COLORS.muted}; font-size: 14px; line-height: 1.7;">
        <li>Ce code expire dans 10 minutes.</li>
        <li>Ne le communiquez jamais, à personne.</li>
        <li>Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail.</li>
      </ul>`);

  return layout(
    'Vérification en deux étapes',
    `
      ${greeting(username)}
      ${paragraph(`Vous avez demandé ${actionText}. Voici votre code de vérification à 6 chiffres :`)}
      ${codeBox}
      ${notice}
      ${paragraph('Une difficulté ? Écrivez-nous à <a href="mailto:hello@elvarra.fr" style="color: ' + COLORS.navy + ';">hello@elvarra.fr</a>.')}
      ${signature()}
    `,
    'Cet e-mail a été envoyé automatiquement.'
  );
}

function getActionText(type: 'LOGIN' | 'SETUP' | 'RESET'): string {
  switch (type) {
    case 'LOGIN':
      return 'de vous connecter à votre compte';
    case 'SETUP':
      return 'd\'activer l\'authentification à deux facteurs sur votre compte';
    case 'RESET':
      return 'de réinitialiser l\'authentification à deux facteurs sur votre compte';
    default:
      return 'cette action';
  }
}