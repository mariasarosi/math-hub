"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";

/** Copies the address where students create their account. */
export function InviteButton({ className = "btn-secondary" }: { className?: string }) {
  const [link, setLink] = useState<string>();
  const [copied, setCopied] = useState(false);

  async function copy() {
    const address = `${window.location.origin}/inregistrare`;
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setLink(address); // the browser doesn't allow copying, so show the address
    }
  }

  if (link) return <input readOnly aria-label="Linkul pentru elevi" value={link} onFocus={(event) => event.target.select()} className="input max-w-xs" />;
  const Icon = copied ? Check : Copy;
  return (
    <button type="button" onClick={copy} className={`btn ${className}`}>
      <Icon className="size-4" aria-hidden="true" /> <span role="status">{copied ? "Link copiat" : "Copiază linkul de înscriere"}</span>
    </button>
  );
}
