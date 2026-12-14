export function buildInspectionWhatsAppUrl(whatsappNumber, details, brandName = 'SLN Engineers') {
  const digits = String(whatsappNumber || '+918977668776').replace(/[^0-9]/g, '');
  const lines = [
    `Hello ${brandName}, I have submitted a Site Inspection Request:`,
    '',
    `*Name:* ${details.customerName || ''}`,
    `*Phone:* ${details.phone || ''}`,
    details.email ? `*Email:* ${details.email}` : null,
    `*Location:* ${details.location || ''}`,
    details.serviceRequired ? `*Service:* ${details.serviceRequired}` : null,
    details.problemDescription ? `*Details:* ${details.problemDescription}` : null,
  ].filter((line) => line !== null);

  return `https://wa.me/${digits}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function openInspectionWhatsApp(whatsappNumber, details, brandName) {
  const url = buildInspectionWhatsAppUrl(whatsappNumber, details, brandName);
  if (typeof window !== 'undefined') {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
  return url;
}
