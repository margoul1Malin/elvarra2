import { prisma } from './prisma';
import { sendEmail } from './email';
import {
  COLORS,
  appUrl,
  escapeHtml,
  layout,
  greeting,
  paragraph,
  panel,
  button,
  signature,
} from './email-template';

export interface ArticleNotificationData {
  articleId: string;
  articleTitle: string;
  articleSlug: string;
  categoryIds: string[];
  authorUsername: string;
}

/**
 * Envoie des notifications à tous les utilisateurs abonnés à une catégorie
 * quand un nouvel article est publié
 */
export async function notifyArticlePublished(articleData: ArticleNotificationData): Promise<void> {
  try {
    console.log('🔔 [NOTIFICATIONS] Début notification article:', articleData.articleTitle);
    console.log('🔔 [NOTIFICATIONS] Catégories:', articleData.categoryIds);
    
    // Récupérer tous les utilisateurs abonnés aux catégories de l'article
    const subscriptions = await prisma.categorySubscription.findMany({
      where: {
        categoryId: { in: articleData.categoryIds },
        notifyOnPublish: true,
        frequency: { not: 'NEVER' }
      },
      include: {
        user: {
          include: {
            notificationSettings: {
              include: {
                emailNotifications: true
              }
            }
          }
        },
        category: true
      }
    });

    console.log('🔔 [NOTIFICATIONS] Abonnements trouvés:', subscriptions.length);

    // Grouper les utilisateurs par ID pour éviter les doublons
    const uniqueUsers = new Map();
    subscriptions.forEach(subscription => {
      if (!uniqueUsers.has(subscription.userId)) {
        uniqueUsers.set(subscription.userId, {
          user: subscription.user,
          categories: []
        });
      }
      uniqueUsers.get(subscription.userId).categories.push(subscription.category);
    });

    console.log('🔔 [NOTIFICATIONS] Utilisateurs uniques:', uniqueUsers.size);

    // Envoyer les notifications à chaque utilisateur
    for (const [userId, data] of uniqueUsers) {
      const { user, categories } = data;
      
      console.log(`🔔 [NOTIFICATIONS] Traitement utilisateur: ${user.username} (${user.email})`);
      
      // Vérifier si l'utilisateur veut des notifications par email
      const wantsEmailNotifications = user.notificationSettings?.emailNotifications?.articlePublished;
      const wantsInAppNotifications = user.notificationSettings?.inAppNotifications !== false; // Par défaut true

      console.log(`🔔 [NOTIFICATIONS] Préférences - Email: ${wantsEmailNotifications}, In-app: ${wantsInAppNotifications}`);

      if (wantsEmailNotifications) {
        console.log(`🔔 [NOTIFICATIONS] Envoi email à ${user.email}`);
        await sendArticlePublishedEmail(user, articleData, categories);
      }

      if (wantsInAppNotifications) {
        console.log(`🔔 [NOTIFICATIONS] Création notification in-app pour ${user.username}`);
        await createInAppNotification(userId, articleData, categories);
      }
    }

    console.log(`✅ [NOTIFICATIONS] Notifications envoyées pour l'article: ${articleData.articleTitle}`);
  } catch (error) {
    console.error('❌ [NOTIFICATIONS] Erreur lors de l\'envoi des notifications d\'article:', error);
  }
}

/**
 * Envoie un email de notification d'article publié
 */
async function sendArticlePublishedEmail(
  user: any, // eslint-disable-line @typescript-eslint/no-explicit-any
  articleData: ArticleNotificationData,
  categories: any[] // eslint-disable-line @typescript-eslint/no-explicit-any
): Promise<void> {
  try {
    const subject = `Nouvel article publié : ${articleData.articleTitle} - ELVARRA`;
    const htmlContent = generateArticlePublishedEmailHTML(
      user.username,
      articleData,
      categories
    );

    await sendEmail({
      to: user.email,
      subject: subject,
      html: htmlContent
    });
  } catch (error) {
    console.error(`Erreur lors de l'envoi de l'email à ${user.email}:`, error);
  }
}

/**
 * Crée une notification in-app
 */
async function createInAppNotification(
  userId: string,
  articleData: ArticleNotificationData,
  categories: any[] // eslint-disable-line @typescript-eslint/no-explicit-any
): Promise<void> {
  try {
    console.log(`🔔 [NOTIFICATIONS] Création notification in-app pour utilisateur ${userId}`);
    
    const notification = await prisma.notification.create({
      data: {
        userId,
        type: 'ARTICLE_PUBLISHED',
        title: `Nouvel article : ${articleData.articleTitle}`,
        message: `Un nouvel article "${articleData.articleTitle}" a été publié dans ${categories.map(c => c.name).join(', ')}`,
        data: {
          articleId: articleData.articleId,
          articleTitle: articleData.articleTitle,
          articleSlug: articleData.articleSlug,
          categoryNames: categories.map(c => c.name),
          articleUrl: `/ressources/${articleData.articleSlug}`
        },
        priority: 'NORMAL',
        isRead: false
      }
    });
    
    console.log(`✅ [NOTIFICATIONS] Notification in-app créée avec succès: ${notification.id}`);
  } catch (error) {
    console.error(`❌ [NOTIFICATIONS] Erreur lors de la création de la notification in-app pour l'utilisateur ${userId}:`, error);
  }
}

// Lien discret vers les préférences, affiché en pied d'e-mail
function preferencesLink(): string {
  return `<a href="${escapeHtml(appUrl())}/profile/notifications" style="color: ${COLORS.muted}; text-decoration: underline;">Gérer mes préférences de notifications</a>`;
}

/**
 * Génère le contenu HTML de l'email de notification d'article
 */
function generateArticlePublishedEmailHTML(
  username: string,
  articleData: ArticleNotificationData,
  categories: any[] // eslint-disable-line @typescript-eslint/no-explicit-any
): string {
  const categoryBadges = categories
    .map(
      (c) =>
        `<span style="display: inline-block; margin: 0 6px 6px 0; padding: 4px 12px; border: 1px solid ${COLORS.navy}; border-radius: 999px; color: ${COLORS.navy}; font-size: 12px; font-weight: 600;">${escapeHtml(String(c.name))}</span>`
    )
    .join('');

  const articleUrl = `${appUrl()}/ressources/${encodeURIComponent(articleData.articleSlug)}`;

  return layout(
    'Nouvelle publication',
    `
      ${greeting(username)}
      ${paragraph('Un nouvel article vient d\'être publié dans une thématique que vous suivez.')}

      ${panel(`
        <div style="margin: 0 0 10px 0;">${categoryBadges}</div>
        <p style="margin: 0 0 8px 0; color: ${COLORS.text}; font-size: 20px; font-weight: 700; line-height: 1.3;">${escapeHtml(articleData.articleTitle)}</p>
        <p style="margin: 0; color: ${COLORS.muted}; font-size: 14px;">Par ${escapeHtml(articleData.authorUsername)}</p>
      `)}

      ${button(articleUrl, "Lire l'article")}
      ${signature()}
    `,
    preferencesLink()
  );
}

/**
 * Envoie une notification de commentaire à un utilisateur
 */
export async function notifyCommentReply(
  userId: string,
  commentData: {
    articleTitle: string;
    articleSlug: string;
    commentAuthor: string;
    commentContent: string;
    replyContent: string;
  }
): Promise<void> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        notificationSettings: {
          include: {
            emailNotifications: true
          }
        }
      }
    });

    if (!user) return;

    // Vérifier si l'utilisateur veut des notifications par email
    if (user.notificationSettings?.emailNotifications?.commentReply) {
      const subject = `Nouvelle réponse à votre commentaire - ELVARRA`;
      const htmlContent = generateCommentReplyEmailHTML(user.username, commentData);

      await sendEmail({
        to: user.email,
        subject: subject,
        html: htmlContent
      });
    }

    // Créer une notification in-app
    await prisma.notification.create({
      data: {
        userId,
        type: 'COMMENT_REPLY',
        title: 'Nouvelle réponse à votre commentaire',
        message: `${commentData.commentAuthor} a répondu à votre commentaire sur "${commentData.articleTitle}"`,
        data: {
          articleTitle: commentData.articleTitle,
          articleSlug: commentData.articleSlug,
          commentAuthor: commentData.commentAuthor,
          replyContent: commentData.replyContent
        },
        priority: 'LOW',
        isRead: false
      }
    });
  } catch (error) {
    console.error('Erreur lors de l\'envoi de la notification de commentaire:', error);
  }
}

/**
 * Génère le contenu HTML de l'email de réponse de commentaire
 */
function generateCommentReplyEmailHTML(
  username: string,
  commentData: any // eslint-disable-line @typescript-eslint/no-explicit-any
): string {
  const articleUrl = `${appUrl()}/ressources/${encodeURIComponent(String(commentData.articleSlug))}`;

  return layout(
    'Nouvelle réponse à votre commentaire',
    `
      ${greeting(username)}
      ${paragraph(`<strong style="color: ${COLORS.text};">${escapeHtml(String(commentData.commentAuthor))}</strong> a répondu à votre commentaire sur l'article « ${escapeHtml(String(commentData.articleTitle))} ».`)}

      ${panel(`
        <p style="margin: 0; color: ${COLORS.text}; font-size: 15px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(String(commentData.replyContent))}</p>
      `)}

      ${button(articleUrl, 'Voir la discussion')}
      ${signature()}
    `,
    preferencesLink()
  );
}

/**
 * Envoie une notification de sécurité à un utilisateur
 */
export async function notifySecurityAlert(
  userId: string,
  alertData: {
    type: 'LOGIN_ATTEMPT' | 'PASSWORD_CHANGE' | '2FA_ENABLED' | '2FA_DISABLED' | 'SUSPICIOUS_ACTIVITY';
    message: string;
    details?: string;
  }
): Promise<void> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        notificationSettings: {
          include: {
            emailNotifications: true
          }
        }
      }
    });

    if (!user) return;

    // Vérifier si l'utilisateur veut des notifications de sécurité par email
    if (user.notificationSettings?.emailNotifications?.securityAlert) {
      const subject = `Alerte de sécurité - ELVARRA`;
      const htmlContent = generateSecurityAlertEmailHTML(user.username, alertData);

      await sendEmail({
        to: user.email,
        subject: subject,
        html: htmlContent
      });
    }

    // Créer une notification in-app
    await prisma.notification.create({
      data: {
        userId,
        type: 'SECURITY_ALERT',
        title: 'Alerte de sécurité',
        message: alertData.message,
        data: alertData,
        priority: 'HIGH',
        isRead: false
      }
    });
  } catch (error) {
    console.error('Erreur lors de l\'envoi de la notification de sécurité:', error);
  }
}

const SECURITY_ALERT_LABELS: Record<string, string> = {
  LOGIN_ATTEMPT: 'Tentative de connexion',
  PASSWORD_CHANGE: 'Changement de mot de passe',
  '2FA_ENABLED': 'Double authentification activée',
  '2FA_DISABLED': 'Double authentification désactivée',
  SUSPICIOUS_ACTIVITY: 'Activité suspecte',
};

/**
 * Génère le contenu HTML de l'email d'alerte de sécurité
 */
function generateSecurityAlertEmailHTML(
  username: string,
  alertData: {
    type: 'LOGIN_ATTEMPT' | 'PASSWORD_CHANGE' | '2FA_ENABLED' | '2FA_DISABLED' | 'SUSPICIOUS_ACTIVITY';
    message: string;
    details?: string;
  }
): string {
  const label = SECURITY_ALERT_LABELS[alertData.type] ?? 'Alerte de sécurité';

  return layout(
    'Alerte de sécurité',
    `
      ${greeting(username)}
      ${paragraph('Nous avons détecté l\'événement suivant sur votre compte :')}

      ${panel(`
        <p style="margin: 0 0 8px 0; color: ${COLORS.text}; font-size: 16px; font-weight: 700;">${escapeHtml(label)}</p>
        <p style="margin: 0; color: ${COLORS.text}; font-size: 14px; line-height: 1.6;">${escapeHtml(alertData.message)}</p>
        ${
          alertData.details
            ? `<p style="margin: 10px 0 0 0; color: ${COLORS.muted}; font-size: 13px; line-height: 1.6; white-space: pre-wrap;">${escapeHtml(alertData.details)}</p>`
            : ''
        }
      `)}

      ${button(`${appUrl()}/profile/security`, 'Vérifier la sécurité')}

      ${paragraph('Si vous n\'êtes pas à l\'origine de cette action, sécurisez votre compte sans attendre et contactez-nous à <a href="mailto:hello@elvarra.fr" style="color: ' + COLORS.navy + ';">hello@elvarra.fr</a>.')}
      ${signature()}
    `
  );
}