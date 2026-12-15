"use client";

import { permanentlyDeleteClassAction } from "@/app/actions/admin-class-delete";
import { PERMANENT_CLASS_DELETE_PHRASE } from "@/lib/constants/class-deletion";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FormActions } from "@/components/page";
import { useRouter } from "next/navigation";
import { useMemo, useState, type FormEvent } from "react";

export type ClassForPermanentDelete = {
  id: string;
  title: string;
  joinCode: string;
  submissionCount: number;
};

type Props = {
  classes: ClassForPermanentDelete[];
};

export function PermanentClassDeleteForm({ classes }: Props) {
  const router = useRouter();
  const [classId, setClassId] = useState("");
  const [joinCodeInput, setJoinCodeInput] = useState("");
  const [phraseInput, setPhraseInput] = useState("");
  const [ack, setAck] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  const selected = useMemo(
    () => classes.find((c) => c.id === classId) ?? null,
    [classes, classId],
  );

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setErr(null);
    if (!selected) {
      setErr("Choose a class.");
      return;
    }
    if (!ack) {
      setErr("Confirm that you understand this action is irreversible.");
      return;
    }

    const summary = `Permanently delete "${selected.title}"?\n\nThis will remove the class, all ${selected.submissionCount} submission(s), every enrollment, comment, vote, and star rating. There is no undo.`;
    if (!confirm(summary)) return;

    setPending(true);
    const r = await permanentlyDeleteClassAction({
      classId: selected.id,
      confirmationJoinCode: joinCodeInput,
      confirmationPhrase: phraseInput,
    });
    setPending(false);

    if (!r.ok) {
      setErr(r.error);
      return;
    }

    setClassId("");
    setJoinCodeInput("");
    setPhraseInput("");
    setAck(false);
    router.refresh();
    alert(
      `Deleted. Removed ${r.submissionCount} submission(s) and ${r.commentCount} comment document(s) (votes and ratings were cleared as well).`,
    );
  }

  if (classes.length === 0) {
    return <p className="text-sm text-muted-foreground">No classes exist yet.</p>;
  }

  return (
    <form className="space-y-7" onSubmit={onSubmit}>
      <Field label="Class to delete" htmlFor="delete-class-pick">
        <select
          id="delete-class-pick"
          value={classId}
          onChange={(e) => {
            setClassId(e.target.value);
            setErr(null);
          }}
          className="h-9 w-full border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="">Select a class…</option>
          {classes.map((c) => (
            <option key={c.id} value={c.id}>
              {c.title} ({c.submissionCount}{" "}
              {c.submissionCount === 1 ? "submission" : "submissions"})
            </option>
          ))}
        </select>
      </Field>

      {selected && (
        <div className="space-y-1.5 border border-border bg-background px-5 py-4 text-sm text-muted-foreground">
          <p>
            <span className="font-medium text-foreground">Join code: </span>
            <code className="font-mono text-foreground">{selected.joinCode}</code>
          </p>
          <p className="text-xs leading-relaxed">
            Enter this join code again below, plus the confirmation phrase. Both are checked on the
            server.
          </p>
        </div>
      )}

      <div className="grid gap-7 sm:grid-cols-2">
        <Field label="Join code (exact match)" htmlFor="delete-class-code">
          <Input
            id="delete-class-code"
            value={joinCodeInput}
            onChange={(e) => setJoinCodeInput(e.target.value)}
            placeholder="Join code"
            autoComplete="off"
            disabled={!selected || pending}
            className="font-mono"
          />
        </Field>

        <Field
          label="Confirmation phrase"
          htmlFor="delete-class-phrase"
          hint={
            <>
              Type exactly: <code className="inline">{PERMANENT_CLASS_DELETE_PHRASE}</code>
            </>
          }
        >
          <Input
            id="delete-class-phrase"
            value={phraseInput}
            onChange={(e) => setPhraseInput(e.target.value)}
            placeholder={PERMANENT_CLASS_DELETE_PHRASE}
            autoComplete="off"
            disabled={!selected || pending}
            className="font-mono"
          />
        </Field>
      </div>

      <label className="flex cursor-pointer items-start gap-3 text-sm">
        <input
          type="checkbox"
          checked={ack}
          onChange={(e) => setAck(e.target.checked)}
          disabled={!selected || pending}
          className="mt-0.5 size-4 shrink-0 border-input accent-[var(--primary)]"
        />
        <span className="text-foreground">
          I understand this permanently deletes the class and all related data. Students and
          instructors will lose access immediately.
        </span>
      </label>

      {err && (
        <Alert variant="destructive">
          <AlertDescription>{err}</AlertDescription>
        </Alert>
      )}

      <FormActions className="border-destructive-border">
        <Button type="submit" variant="destructive" disabled={!selected || !ack || pending}>
          {pending ? "Deleting…" : "Permanently delete class and all data"}
        </Button>
      </FormActions>
    </form>
  );
}
