"use client";

import { Check, Link2, MessageCircle, Send } from "lucide-react";
import { useState } from "react";
import { useText } from "@/i18n/client";

const BUTTON = "flex min-h-12 items-center gap-2 rounded-md border border-line bg-surface px-4 font-semibold hover:border-ink";

export function ShareButtons({ url, title, organisation }: { url: string; title: string; organisation: string }) {
  const { t } = useText();
  const [copied, setCopied] = useState(false);
  const text = t.shareText(title, organisation);

  async function copy() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      window.prompt(t.copyLink, url);
    }
  }

  return (
    <div className="flex flex-wrap gap-2">
      <a
        href={`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={BUTTON}
      >
        <MessageCircle className="size-5" aria-hidden="true" />
        {t.whatsapp}
      </a>
      <a
        href={`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`}
        target="_blank"
        rel="noopener noreferrer"
        className={BUTTON}
      >
        <Send className="size-5" aria-hidden="true" />
        {t.telegram}
      </a>
      <button type="button" onClick={copy} className={BUTTON}>
        {copied ? <Check className="size-5" aria-hidden="true" /> : <Link2 className="size-5" aria-hidden="true" />}
        <span aria-live="polite">{copied ? t.linkCopied : t.copyLink}</span>
      </button>
    </div>
  );
}
