import nodemailer from 'nodemailer';

/**
 * Format enquiry details into plain text for WhatsApp and text emails.
 */
export function formatEnquiryMessage(enquiry, companyName = 'SLN Engineers Projects') {
  const lines = [
    `🔔 *New Inspection Request — ${companyName}*`,
    ``,
    `👤 *Name:* ${enquiry.customerName}`,
    `📞 *Phone:* ${enquiry.phone}`,
    enquiry.email ? `✉️ *Email:* ${enquiry.email}` : null,
    `📍 *Location:* ${enquiry.location}`,
    `🛠️ *Service:* ${enquiry.serviceRequired || 'Inspection & Site Survey'}`,
    `💬 *Preferred Contact:* ${enquiry.preferredContactMethod || 'Phone'}`,
    enquiry.problemDescription ? `📝 *Details:* ${enquiry.problemDescription}` : null,
    ``,
    `Submitted at: ${new Date(enquiry.createdAt || Date.now()).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`,
  ].filter(Boolean);

  return lines.join('\n');
}

/**
 * Send email notification via Nodemailer SMTP (or Gmail App Password / Resend HTTP API).
 */
export async function sendEnquiryEmailNotification(enquiry, settings) {
  const toEmail = process.env.NOTIFY_EMAIL || settings?.email || process.env.SMTP_USER || process.env.GMAIL_USER;
  if (!toEmail) {
    return { sent: false, reason: 'No recipient email configured (NOTIFY_EMAIL or CompanySettings.email).' };
  }

  const companyName = settings?.companyName || 'SLN Engineers Projects Pvt. Ltd.';
  const subject = `New Inspection Request: ${enquiry.customerName} (${enquiry.location})`;
  const textBody = formatEnquiryMessage(enquiry, companyName).replace(/\*/g, '');

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: #0a4b82; color: #ffffff; padding: 18px 24px;">
        <h2 style="margin: 0; font-size: 18px;">New Inspection Request</h2>
        <p style="margin: 4px 0 0; font-size: 12px; color: #bae6fd;">${companyName}</p>
      </div>
      <div style="padding: 20px 24px; background: #ffffff; color: #1e293b; font-size: 14px; line-height: 1.6;">
        <table style="width: 100%; border-collapse: collapse;">
          <tr><td style="padding: 6px 0; color: #64748b; width: 150px;"><strong>Customer Name:</strong></td><td style="padding: 6px 0;">${enquiry.customerName}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;"><strong>Phone Number:</strong></td><td style="padding: 6px 0;"><a href="tel:${enquiry.phone}" style="color: #0284c7; font-weight: bold;">${enquiry.phone}</a></td></tr>
          ${enquiry.email ? `<tr><td style="padding: 6px 0; color: #64748b;"><strong>Email:</strong></td><td style="padding: 6px 0;">${enquiry.email}</td></tr>` : ''}
          <tr><td style="padding: 6px 0; color: #64748b;"><strong>Location:</strong></td><td style="padding: 6px 0;">${enquiry.location}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;"><strong>Service Required:</strong></td><td style="padding: 6px 0;">${enquiry.serviceRequired || 'Inspection & Site Survey'}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;"><strong>Preferred Contact:</strong></td><td style="padding: 6px 0;">${enquiry.preferredContactMethod || 'Phone'}</td></tr>
        </table>
        ${
          enquiry.problemDescription
            ? `<div style="margin-top: 14px; padding: 12px; background: #f8fafc; border-left: 3px solid #0284c7; border-radius: 6px;">
                 <strong style="display: block; margin-bottom: 4px; color: #0f172a;">Problem / Inspection Details:</strong>
                 <span>${enquiry.problemDescription}</span>
               </div>`
            : ''
        }
      </div>
      <div style="padding: 12px 24px; background: #f1f5f9; color: #64748b; font-size: 12px;">
        Received via Website Inspection Form • ${new Date(enquiry.createdAt || Date.now()).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}
      </div>
    </div>
  `;

  // 1. Option A: Resend HTTP API
  if (process.env.RESEND_API_KEY) {
    const fromEmail = process.env.RESEND_FROM || 'SLN Engineers <onboarding@resend.dev>';
    const resp = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [toEmail],
        subject,
        html: htmlBody,
        text: textBody,
      }),
    });
    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`Resend API error: ${errText}`);
    }
    return { sent: true, provider: 'resend', to: toEmail };
  }

  // 2. Option B: Nodemailer SMTP (supports generic SMTP_* or GMAIL_USER + GMAIL_APP_PASSWORD)
  const smtpUser = process.env.SMTP_USER || process.env.GMAIL_USER;
  const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD;
  const smtpHost = process.env.SMTP_HOST || (process.env.GMAIL_USER ? 'smtp.gmail.com' : '');
  const smtpPort = parseInt(process.env.SMTP_PORT || '587', 10);

  if (!smtpHost || !smtpUser || !smtpPass) {
    return {
      sent: false,
      reason: 'Email SMTP not configured (set SMTP_HOST/SMTP_USER/SMTP_PASS or GMAIL_USER/GMAIL_APP_PASSWORD or RESEND_API_KEY).',
    };
  }

  const transporter = nodemailer.createTransport({
    host: smtpHost,
    port: smtpPort,
    secure: smtpPort === 465,
    auth: {
      user: smtpUser,
      pass: smtpPass,
    },
  });

  await transporter.sendMail({
    from: process.env.SMTP_FROM || `"${companyName}" <${smtpUser}>`,
    to: toEmail,
    subject,
    text: textBody,
    html: htmlBody,
  });

  return { sent: true, provider: 'smtp', to: toEmail };
}

/**
 * Send WhatsApp notification via Meta Cloud API, Twilio, CallMeBot, or custom webhook.
 */
export async function sendEnquiryWhatsAppNotification(enquiry, settings) {
  const companyName = settings?.companyName || 'SLN Engineers Projects Pvt. Ltd.';
  const message = formatEnquiryMessage(enquiry, companyName);
  const rawTarget = process.env.WHATSAPP_NOTIFY_TO || settings?.whatsappNumber || '';
  const targetDigits = rawTarget.replace(/[^0-9]/g, '');

  // 1. Meta WhatsApp Cloud API
  if (process.env.WHATSAPP_CLOUD_TOKEN && process.env.WHATSAPP_PHONE_NUMBER_ID && targetDigits) {
    const url = `https://graph.facebook.com/v19.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`;
    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.WHATSAPP_CLOUD_TOKEN}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: targetDigits,
        type: 'text',
        text: { body: message },
      }),
    });
    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`WhatsApp Cloud API error: ${errText}`);
    }
    return { sent: true, provider: 'meta-cloud', to: targetDigits };
  }

  // 2. Twilio WhatsApp API
  if (
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    process.env.TWILIO_WHATSAPP_FROM &&
    (process.env.TWILIO_WHATSAPP_TO || targetDigits)
  ) {
    const toNumber = process.env.TWILIO_WHATSAPP_TO || `whatsapp:+${targetDigits}`;
    const fromNumber = process.env.TWILIO_WHATSAPP_FROM.startsWith('whatsapp:')
      ? process.env.TWILIO_WHATSAPP_FROM
      : `whatsapp:${process.env.TWILIO_WHATSAPP_FROM}`;
    const url = `https://api.twilio.com/2010-04-01/Accounts/${process.env.TWILIO_ACCOUNT_SID}/Messages.json`;
    const authHeader = Buffer.from(
      `${process.env.TWILIO_ACCOUNT_SID}:${process.env.TWILIO_AUTH_TOKEN}`
    ).toString('base64');

    const params = new URLSearchParams();
    params.append('From', fromNumber);
    params.append('To', toNumber);
    params.append('Body', message);

    const resp = await fetch(url, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });
    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`Twilio WhatsApp error: ${errText}`);
    }
    return { sent: true, provider: 'twilio', to: toNumber };
  }

  // 3. CallMeBot Free WhatsApp API
  if (process.env.CALLMEBOT_APIKEY && (process.env.CALLMEBOT_PHONE || targetDigits)) {
    const phone = (process.env.CALLMEBOT_PHONE || targetDigits).replace(/[^0-9]/g, '');
    const url = `https://api.callmebot.com/whatsapp.php?phone=${phone}&text=${encodeURIComponent(message)}&apikey=${encodeURIComponent(process.env.CALLMEBOT_APIKEY)}`;
    const resp = await fetch(url);
    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`CallMeBot WhatsApp error: ${errText}`);
    }
    return { sent: true, provider: 'callmebot', to: phone };
  }

  // 4. Generic Webhook (Make / Zapier / n8n / WATI / Interakt)
  if (process.env.WHATSAPP_WEBHOOK_URL) {
    const resp = await fetch(process.env.WHATSAPP_WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        to: targetDigits,
        message,
        enquiry: {
          id: enquiry._id,
          customerName: enquiry.customerName,
          phone: enquiry.phone,
          email: enquiry.email,
          location: enquiry.location,
          serviceRequired: enquiry.serviceRequired,
          problemDescription: enquiry.problemDescription,
          preferredContactMethod: enquiry.preferredContactMethod,
        },
      }),
    });
    if (!resp.ok) {
      const errText = await resp.text();
      throw new Error(`WhatsApp webhook error: ${errText}`);
    }
    return { sent: true, provider: 'webhook', to: targetDigits };
  }

  return {
    sent: false,
    reason: 'WhatsApp provider not configured (set WHATSAPP_CLOUD_TOKEN, TWILIO_*, CALLMEBOT_APIKEY, or WHATSAPP_WEBHOOK_URL).',
  };
}

/**
 * Dispatch both Email and WhatsApp notifications safely without blocking or failing enquiry creation.
 */
export async function notifyAdminNewEnquiry(enquiry, settings) {
  const [emailResult, whatsappResult] = await Promise.allSettled([
    sendEnquiryEmailNotification(enquiry, settings),
    sendEnquiryWhatsAppNotification(enquiry, settings),
  ]);

  if (emailResult.status === 'rejected') {
    console.warn('[Notification] Email failed:', emailResult.reason?.message || emailResult.reason);
  } else if (!emailResult.value?.sent) {
    console.info('[Notification] Email skipped:', emailResult.value?.reason);
  }

  if (whatsappResult.status === 'rejected') {
    console.warn('[Notification] WhatsApp failed:', whatsappResult.reason?.message || whatsappResult.reason);
  } else if (!whatsappResult.value?.sent) {
    console.info('[Notification] WhatsApp skipped:', whatsappResult.value?.reason);
  }

  return {
    email: emailResult.status === 'fulfilled' ? emailResult.value : { sent: false, error: emailResult.reason?.message },
    whatsapp: whatsappResult.status === 'fulfilled' ? whatsappResult.value : { sent: false, error: whatsappResult.reason?.message },
  };
}
