"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { grantAdminAction, revokeAdminAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function RevokeAdminButton({ sfuId }: { sfuId: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  return (
    <div className="flex shrink-0 flex-col items-start gap-1.5 sm:items-end">
      <Button
        type="button"
        variant="destructive"
        size="sm"
        disabled={pending}
        onClick={async () => {
          if (!confirm(`Revoke admin access for ${sfuId}?`)) return;
          setPending(true);
          setErr(null);
          const fd = new FormData();
          fd.append("sfuId", sfuId);
          const r = await revokeAdminAction(fd);
          setPending(false);
          if (!r.ok) {
            setErr(r.error);
            return;
          }
          router.refresh();
        }}
      >
        {pending ? "…" : "Revoke"}
      </Button>
      {err && <p className="text-xs text-destructive">{err}</p>}
    </div>
  );
}

export function GrantAdminForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  return (
    <div className="space-y-4">
      <form
        className="flex flex-col gap-3 sm:flex-row sm:items-end"
        onSubmit={async (e) => {
          e.preventDefault();
          setPending(true);
          setErr(null);
          setSuccess(false);
          const fd = new FormData(e.currentTarget);
          const r = await grantAdminAction(fd);
          setPending(false);
          if (!r.ok) {
            setErr(r.error);
            return;
          }
          setSuccess(true);
          (e.target as HTMLFormElement).reset();
          router.refresh();
        }}
      >
        <div className="min-w-0 flex-1 space-y-2.5">
          <label htmlFor="grant-admin-sfu-id" className="block text-sm font-medium text-foreground">
            SFU computing ID
          </label>
          <Input
            id="grant-admin-sfu-id"
            type="text"
            name="sfuId"
            placeholder="SFU ID (e.g. jsmith)"
            required
          />
        </div>
        <Button type="submit" disabled={pending}>
          {pending ? "Granting…" : "Grant"}
        </Button>
      </form>
      {err && (
        <Alert variant="destructive">
          <AlertDescription>{err}</AlertDescription>
        </Alert>
      )}
      {success && (
        <Alert>
          <AlertDescription>Admin access granted.</AlertDescription>
        </Alert>
      )}
    </div>
  );
}
