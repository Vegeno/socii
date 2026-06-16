import { MessageCircle } from "lucide-react";
import { whatsappLink } from "@/lib/format";

export function FloatingWhatsApp() {
  return (
    <a
      href={whatsappLink("Hi Socii, I have a question")}
      target="_blank"
      rel="noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-medium text-white shadow-lg shadow-emerald-900/20 hover:scale-[1.03] transition"
    >
      <MessageCircle className="size-5" />
      <span className="hidden sm:inline">WhatsApp us</span>
    </a>
  );
}
