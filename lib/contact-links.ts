/** A link that starts a reply to a customer, or null when there is no safe way to build one. */
export function replyLink(method: string, value: string) {
  const contact = value.trim();
  if (method === "email") return /^[^\s@?&]+@[^\s@?&]+$/.test(contact) ? `mailto:${contact}` : null;
  const digits = contact.replace(/\D/g, "");
  if (digits.length < 6) return null;
  if (method === "phone") return `tel:${contact.startsWith("+") ? "+" : ""}${digits}`;
  // WhatsApp needs the country code, which is only certain when it starts with a plus sign.
  if (method === "whatsapp") return contact.startsWith("+") ? `https://wa.me/${digits}` : null;
  return null;
}

/** The email address a customer left, whichever contact method they picked. */
export function emailIn(value: string) {
  const found = value.match(/[^\s@?&%<>()[\],;:"，；：、（）]+@[^\s@?&%<>()[\],;:"，；：、（）]+\.[^\s@?&%<>()[\],;:"，；：、（）]+/);
  return found ? found[0].replace(/[.。]+$/, "") : null;
}

/** Opens a new message to this address in the owner's own mail app. */
export function mailLink(address: string, subject?: string) {
  return `mailto:${address}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
}
