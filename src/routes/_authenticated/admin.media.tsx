import { createFileRoute } from "@tanstack/react-router";
import { ImageIcon, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/_authenticated/admin/media")({ component: Page });

function Page() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl">Media</h1>
        <p className="text-sm text-muted-foreground mt-1">Image hosting for products, services and cities.</p>
      </div>
      <div className="rounded-2xl border border-dashed border-border bg-card p-10 text-center">
        <div className="mx-auto grid size-12 place-items-center rounded-2xl bg-primary-soft text-primary">
          <ImageIcon className="size-5" />
        </div>
        <h2 className="mt-5 font-display text-xl">Use direct image URLs for now</h2>
        <p className="mt-2 text-sm text-muted-foreground max-w-md mx-auto">
          Socii currently references hosted images via URL. Paste image URLs (Unsplash, Cloudinary, your own CDN) into the product, service, category and city editors.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3 text-sm">
          <a href="https://unsplash.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 hover:border-primary/40">Unsplash <ExternalLink className="size-3.5" /></a>
          <a href="https://cloudinary.com" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-border px-4 py-2 hover:border-primary/40">Cloudinary <ExternalLink className="size-3.5" /></a>
        </div>
        <p className="mt-8 text-xs text-muted-foreground">A native uploader with a storage bucket is planned for Phase 2.</p>
      </div>
    </div>
  );
}
