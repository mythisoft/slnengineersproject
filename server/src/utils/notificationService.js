/**
 * Format enquiry details into plain text for WhatsApp.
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
 * Dispatch WhatsApp notification safely without blocking or failing enquiry creation.
 */
export async function notifyAdminNewEnquiry(enquiry, settings) {
  try {
    const whatsappResult = await sendEnquiryWhatsAppNotification(enquiry, settings);
    if (!whatsappResult?.sent) {
      console.info('[Notification] WhatsApp skipped:', whatsappResult?.reason);
    }
    return { whatsapp: whatsappResult };
  } catch (err) {
    console.warn('[Notification] WhatsApp failed:', err?.message || err);
    return { whatsapp: { sent: false, error: err?.message } };
  }
}
