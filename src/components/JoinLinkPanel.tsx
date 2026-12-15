"use client";

import { useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

function CopyField({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="space-y-2.5">
      <p className="text-sm font-medium text-foreground">{label}</p>
      <div className="flex items-stretch">
        <input
          readOnly
          value={value}
          onFocus={(e) => e.currentTarget.select()}
          aria-label={label}
          className={
            "h-9 min-w-0 flex-1 border border-r-0 border-input bg-surface-subtle px-3 text-sm text-foreground outline-none focus-visible:border-ring " +
            (mono ? "font-mono tracking-wide" : "")
          }
        />
        <Button
          type="button"
          variant="outline"
          className="shrink-0"
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(value);
              setCopied(true);
              setTimeout(() => setCopied(false), 1800);
            } catch {
              /* clipboard blocked: the field is selectable */
            }
          }}
        >
          {copied ? <Check /> : <Copy />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
    </div>
  );
}

/** Invite students: a shareable join link (SFU sign-in, then one click) and the raw code. */
export function JoinLinkPanel({ joinUrl, joinCode }: { joinUrl: string; joinCode: string }) {
  return (
    <div className="grid gap-8 border border-border bg-card p-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <CopyField label="Join link" value={joinUrl} />
      <CopyField label="Join code" value={joinCode} mono />
    </div>
  );
}
