import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendEmail } from '@/lib/email';
import { COLORS, layout, greeting, paragraph, panel, button, signature } from '@/lib/email-template';
import crypto from 'crypto';

// E-mail de réinitialisation : même gabarit que les autres e-mails ELVARRA
function generateResetPasswordEmailHTML(username: string, resetUrl: string): string {
  const notice = panel(`
      <p style="margin: 0 0 8px 0; color: ${COLORS.text}; font-size: 14px;"><strong>Important</strong></p>
      <ul style="margin: 0; padding-left: 18px; color: ${COLORS.muted}; font-size: 14px; line-height: 1.7;">
        <li>Ce lien expire dans 1 heure.</li>
        <li>Pour des raisons de sécurité, il ne peut être utilisé qu'une seule fois.</li>
        <li>Si vous n'êtes pas à l'origine de cette demande, ignorez cet e-mail : votre mot de passe ne sera pas modifié.</li>
      </ul>`);

  // Lien en clair, au cas où le bouton ne s'afficherait pas
  const fallback = `
    <p style="margin: 0 0 20px 0; color: ${COLORS.muted}; font-size: 12px; line-height: 1.6; word-break: break-all;">
      Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :<br>
      <a href="${resetUrl}" style="color: ${COLORS.navy};">${resetUrl}</a>
    </p>`;

  return layout(
    'Réinitialisation de mot de passe',
    greeting(username) +
      paragraph('Vous avez demandé la réinitialisation de votre mot de passe sur ELVARRA.') +
      button(resetUrl, 'Réinitialiser mon mot de passe') +
      fallback +
      notice +
      signature(),
    'Cet e-mail a été envoyé automatiquement, merci de ne pas y répondre.'
  );
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        { error: 'Adresse email requise' },
        { status: 400 }
      );
    }

    // Vérifier si l'utilisateur existe
    const user = await prisma.user.findUnique({
      where: { email },
      select: { id: true, username: true, email: true },
    });

    if (!user) {
      // Pour des raisons de sécurité, on ne révèle pas si l'email existe ou non
      return NextResponse.json({
        message: 'Si cette adresse email existe dans notre base, vous recevrez un lien de réinitialisation.'
      });
    }

    // Générer un token de réinitialisation unique
    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 heure

    // Sauvegarder le token dans la base de données
    await prisma.user.update({
      where: { id: user.id },
      data: {
        passwordResetToken: resetToken,
        passwordResetExpires: resetTokenExpiry,
      },
    });

    // Construire l'URL de réinitialisation
    const resetUrl = `${process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'}/reset-password?token=${resetToken}`;

    // Envoyer l'email de réinitialisation
    try {
      await sendEmail({
        to: user.email,
        subject: 'Réinitialisation de votre mot de passe - ELVARRA',
        html: generateResetPasswordEmailHTML(user.username, resetUrl),
      });

      return NextResponse.json({
        message: 'Si cette adresse email existe dans notre base, vous recevrez un lien de réinitialisation.'
      });

    } catch (emailError) {
      console.error('Erreur lors de l\'envoi de l\'email:', emailError);
      
      // Supprimer le token si l'email n'a pas pu être envoyé
      await prisma.user.update({
        where: { id: user.id },
        data: {
          passwordResetToken: null,
          passwordResetExpires: null,
        },
      });

      return NextResponse.json(
        { error: 'Erreur lors de l\'envoi de l\'email. Veuillez réessayer.' },
        { status: 500 }
      );
    }

  } catch (error) {
    console.error('Erreur lors de la demande de réinitialisation:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}