"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { updateSfuIdAction } from "@/app/actions/sfu";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field } from "@/components/page";

export function SfuIdForm({ next }: { next?: string | null }) {
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <form
      className="space-y-8"
      action={async (fd) => {
        setPending(true);
        setErr(null);
        const r = await updateSfuIdAction(fd);
        setPending(false);
        if (!r.ok) {
          setErr(r.error);
          return;
        }
        router.push(next ?? "/dashboard");
        router.refresh();
      }}
    >
      <Field
        label="SFU computing ID"
        htmlFor="sfuId"
        hint="Computing ID or 9-digit student number."
      >
        <Input
          id="sfuId"
          name="sfuId"
          required
          autoComplete="username"
          placeholder="jsmith"
          className="font-mono"
        />
      </Field>
      {err && (
        <Alert variant="destructive">
          <AlertDescription>{err}</AlertDescription>
        </Alert>
      )}
      <Button type="submit" disabled={pending} className="w-full" size="lg">
        {pending ? "Saving…" : "Continue"}
      </Button>
    </form>
  );
}
