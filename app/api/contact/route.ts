import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { sendContactConfirmationEmail, sendContactNotificationEmail } from '@/lib/email';

// Nettoie une valeur du body : string tronquée, sinon chaîne vide
const clean = (value: unknown, max: number): string =>
  typeof value === 'string' ? value.trim().slice(0, max) : '';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();

    const name = clean(body.name, 200);
    const email = clean(body.email, 320);
    const company = clean(body.company, 200);
    const phone = clean(body.phone, 40);
    const requestType = clean(body.requestType, 120);
    const location = clean(body.location, 200);
    const frequency = clean(body.frequency, 120);
    const startDateRaw = clean(body.startDate, 10); // format YYYY-MM-DD (input type="date")
    const source = clean(body.source, 120);
    const rawMessage = clean(body.message, 5000);

    // Sujet : fourni par l'ancien formulaire, sinon dérivé du type de demande
    const subject =
      clean(body.subject, 250) ||
      (requestType ? (company ? `${requestType} – ${company}` : requestType) : '');

    // Validation : uniquement les informations indispensables
    if (!name || !email || !subject) {
      return NextResponse.json(
        { error: 'Le nom, l\'e-mail et le type de demande sont requis' },
        { status: 400 }
      );
    }

    if (!EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: 'Email invalide' },
        { status: 400 }
      );
    }

    // Date de démarrage souhaitée (optionnelle)
    let startDate: Date | null = null;
    if (startDateRaw) {
      const parsed = new Date(`${startDateRaw}T00:00:00.000Z`);
      if (Number.isNaN(parsed.getTime())) {
        return NextResponse.json(
          { error: 'Date de démarrage invalide' },
          { status: 400 }
        );
      }
      startDate = parsed;
    }

    // La description est facultative sur le formulaire court (landing page)
    const message = rawMessage || 'Demande de rappel : aucune description fournie.';

    // Créer le contact en base
    const contact = await prisma.contact.create({
      data: {
        name,
        email,
        subject,
        message,
        company: company || null,
        phone: phone || null,
        requestType: requestType || null,
        location: location || null,
        frequency: frequency || null,
        startDate,
        source: source || null,
        status: 'PENDING',
      },
    });

    // Données transmises aux e-mails (le template met en forme le récapitulatif)
    const emailData = {
      name,
      email,
      subject,
      message,
      company,
      phone,
      requestType,
      location,
      frequency,
      startDate: startDate ? startDate.toLocaleDateString('fr-FR', { timeZone: 'UTC' }) : '',
    };

    // Confirmation au visiteur + notification interne, sans bloquer la réponse en cas d'échec
    const results = await Promise.allSettled([
      sendContactConfirmationEmail(emailData),
      sendContactNotificationEmail(emailData),
    ]);

    results.forEach((result, i) => {
      const label = i === 0 ? 'de confirmation' : 'de notification interne';
      if (result.status === 'rejected') {
        console.error(`Erreur lors de l'envoi de l'email ${label}:`, result.reason);
      } else if (!result.value.success) {
        console.error(`Erreur lors de l'envoi de l'email ${label}:`, result.value.error);
      }
    });

    return NextResponse.json(
      { message: 'Message envoyé avec succès', id: contact.id },
      { status: 201 }
    );
  } catch (error) {
    console.error('Erreur lors de la création du contact:', error);
    return NextResponse.json(
      { error: 'Erreur interne du serveur' },
      { status: 500 }
    );
  }
}