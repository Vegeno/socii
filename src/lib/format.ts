export function formatNaira(value: number | null | undefined, currency = "NGN") {
  if (value == null) return "";
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      maximumFractionDigits: 0,
    }).format(value);
  } catch {
    return `₦${Math.round(value).toLocaleString()}`;
  }
}

export const SOCII_PHONE = "+234 813 461 9902";
export const SOCII_WHATSAPP_NUMBER = "2348134619902";
export const SOCII_EMAIL = "socii.r.site@gmail.com";
export function whatsappLink(message?: string) {
  const base = `https://wa.me/${SOCII_WHATSAPP_NUMBER}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}
