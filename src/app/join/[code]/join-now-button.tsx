"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { joinClassAction } from "@/app/actions/class";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";

export function JoinNowButton({ joinCode, classTitle }: { joinCode: string; classTitle: string }) {
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <div className="space-y-4">
      {err && (
        <Alert variant="destructive">
          <AlertDescription>{err}</AlertDescription>
        </Alert>
      )}
      <Button
        size="lg"
        className="w-full"
        disabled={pending}
        onClick={async () => {
          setPending(true);
          setErr(null);
          const fd = new FormData();
          fd.set("joinCode", joinCode);
          const r = await joinClassAction(fd);
          if (!r.ok) {
            setPending(false);
            setErr(r.error);
            return;
          }
          router.push(`/classes/${r.classId}`);
          router.refresh();
        }}
      >
        {pending ? "Joining…" : `Join ${classTitle}`}
      </Button>
    </div>
  );
}
