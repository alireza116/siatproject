"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { updateDisplayNameAction } from "@/app/actions/account";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FormActions } from "@/components/page";
import { Alert, AlertDescription } from "@/components/ui/alert";

type Props = {
  initialDisplayName: string;
  sfuId?: string | null;
};

export function DisplayNameForm({ initialDisplayName, sfuId }: Props) {
  const router = useRouter();
  const [value, setValue] = useState(initialDisplayName);
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <form
      className="space-y-8"
      onSubmit={async (e) => {
        e.preventDefault();
        setErr(null);
        setPending(true);
        const fd = new FormData();
        fd.set("displayName", value);
        const r = await updateDisplayNameAction(fd);
        setPending(false);
        if (!r.ok) {
          setErr(r.error);
          return;
        }
        router.refresh();
      }}
    >
      <Field
        label="Display name"
        htmlFor="displayName"
        optional
        hint="Leave empty to show your SFU ID."
      >
        <Input
          id="displayName"
          name="displayName"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={sfuId ? `Shown instead of ${sfuId} across the app` : "How you want to appear in the app"}
          maxLength={80}
          autoComplete="nickname"
        />
      </Field>
      {err && (
        <Alert variant="destructive">
          <AlertDescription>{err}</AlertDescription>
        </Alert>
      )}
      <FormActions>
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save display name"}
        </Button>
      </FormActions>
    </form>
  );
}
