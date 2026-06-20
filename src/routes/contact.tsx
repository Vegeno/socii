import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";
import { Phone, MessageCircle, Mail } from "lucide-react";
import { SiteLayout } from "@/components/socii/SiteLayout";
import { Reveal } from "@/components/socii/Reveal";
import { sendContactMessage } from "@/lib/tracking.functions";
import { SOCII_PHONE, SOCII_EMAIL, whatsappLink } from "@/lib/format";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact Socii" },
      { name: "description", content: "Get in touch with Socii — phone, WhatsApp, email or the form below." },
      { property: "og:url", content: "/contact" },
    ],
    links: [{ rel: "canonical", href: "/contact" }],
  }),
  component: ContactPage,
});

function ContactPage() {
  const send = useServerFn(sendContactMessage);
  const [status, setStatus] = useState<"idle" | "loading" | "ok" | "err">("idle");
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    setStatus("loading");
    try {
      const r = await send({
        data: {
          name: String(fd.get("name") || ""),
          email: String(fd.get("email") || ""),
          phone: String(fd.get("phone") || "") || null,
          subject: String(fd.get("subject") || "") || null,
          message: String(fd.get("message") || ""),
        },
      });
      if (r.ok) { setStatus("ok"); (e.target as HTMLFormElement).reset(); }
      else { setStatus("err"); setErr((r as any).error ?? "Something went wrong"); }
    } catch (e: any) {
      setStatus("err"); setErr(e?.message ?? "Something went wrong");
    }
  }

  return (
    <SiteLayout>
      <section className="container-socii py-20 md:py-28 max-w-5xl">
        <Reveal variant="fade-up"><p className="chip mb-5">Say hello</p></Reveal>
        <Reveal variant="fade-up" delay={60}>
          <h1 className="hero-title-dark text-5xl md:text-7xl">Let's talk.</h1>
        </Reveal>
        <Reveal variant="fade-up" delay={150}>
          <p className="mt-4 text-muted-foreground max-w-xl">Questions, partnerships, or business listings — we're here.</p>
        </Reveal>


        <div className="mt-12 grid gap-10 lg:grid-cols-5">
          <div className="lg:col-span-2 space-y-4">
            <a href={`tel:${SOCII_PHONE.replace(/\s/g, "")}`} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-5 hover:border-primary/40 transition">
              <Phone className="size-5 text-primary" /> <span><span className="block text-xs text-muted-foreground">Phone</span>{SOCII_PHONE}</span>
            </a>
            <a href={whatsappLink("Hi Socii, I'd like to talk")} target="_blank" rel="noreferrer" className="flex items-center gap-3 rounded-2xl border border-border bg-card p-5 hover:border-primary/40 transition">
              <MessageCircle className="size-5 text-[#25D366]" /> <span><span className="block text-xs text-muted-foreground">WhatsApp</span>{SOCII_PHONE}</span>
            </a>
            <a href={`mailto:${SOCII_EMAIL}`} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-5 hover:border-primary/40 transition">
              <Mail className="size-5 text-primary" /> <span><span className="block text-xs text-muted-foreground">Email</span>{SOCII_EMAIL}</span>
            </a>
          </div>
          <form onSubmit={onSubmit} className="lg:col-span-3 rounded-3xl border border-border bg-card p-6 md:p-8 space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="name" label="Your name" required />
              <Field name="email" label="Email" type="email" required />
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field name="phone" label="Phone (optional)" />
              <Field name="subject" label="Subject (optional)" />
            </div>
            <label className="block">
              <span className="block text-xs font-medium text-muted-foreground mb-1.5">Message</span>
              <textarea required name="message" rows={5} maxLength={2000} className="w-full rounded-xl border border-input bg-background px-3.5 py-3 text-sm outline-none focus:border-primary/40" />
            </label>
            <button type="submit" disabled={status === "loading"} className="rounded-full bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:opacity-90 transition disabled:opacity-50">
              {status === "loading" ? "Sending…" : status === "ok" ? "Sent — we'll reply soon" : "Send message"}
            </button>
            {status === "err" && <p className="text-xs text-destructive">{err}</p>}
          </form>
        </div>
      </section>
    </SiteLayout>
  );
}

function Field({ name, label, type = "text", required }: any) {
  return (
    <label className="block">
      <span className="block text-xs font-medium text-muted-foreground mb-1.5">{label}</span>
      <input name={name} type={type} required={required} className="w-full rounded-xl border border-input bg-background px-3.5 py-2.5 text-sm outline-none focus:border-primary/40" />
    </label>
  );
}
