// Returns the validated WhatsApp channel URL, or null when it is unusable.
export function getWhatsAppUrl(
  raw = process.env.NEXT_PUBLIC_WHATSAPP_CHANNEL_URL
) {
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  if (!value) return null;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" ? value : null;
  } catch (error) {
    return null;
  }
}
