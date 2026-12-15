"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { joinClassAction } from "@/app/actions/class";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";

/** Join by code, or by pasting a join link. */
export function JoinForm() {
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <form
      className="space-y-4"
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        setErr(null);
        const fd = new FormData(e.currentTarget);
        const r = await joinClassAction(fd);
        setPending(false);
        if (!r.ok) {
          setErr(r.error);
          return;
        }
        router.push(`/classes/${r.classId}`);
        router.refresh();
      }}
    >
      <label htmlFor="joinCode" className="sr-only">
        Join code or join link
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          id="joinCode"
          name="joinCode"
          placeholder="Join code or link, e.g. ABCD2345"
          autoComplete="off"
          className="h-10 min-w-0 flex-1 font-mono"
        />
        <Button type="submit" size="lg" disabled={pending} className="sm:w-32">
          {pending ? "Joining…" : "Join class"}
        </Button>
      </div>
      {err && (
        <Alert variant="destructive">
          <AlertDescription>{err}</AlertDescription>
        </Alert>
      )}
    </form>
  );
}
