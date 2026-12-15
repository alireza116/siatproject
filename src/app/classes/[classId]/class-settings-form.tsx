"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { updateClassSettingsAction } from "@/app/actions/class-settings";
import { Button } from "@/components/ui/button";
import { Field, FormActions } from "@/components/page";
import { Alert, AlertDescription } from "@/components/ui/alert";

type Props = {
  classId: string;
  defaultVisibility: string;
  commentsOnPublic: boolean;
  publicShowGroupName: boolean;
  publicShowAuthorNames: boolean;
  publicShowAuthorSfuIds: boolean;
};

export function ClassSettingsForm({
  classId,
  defaultVisibility,
  commentsOnPublic,
  publicShowGroupName,
  publicShowAuthorNames,
  publicShowAuthorSfuIds,
}: Props) {
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [saved, setSaved] = useState(false);

  const checkbox = "mt-0.5 size-4 shrink-0 border-input accent-[var(--primary)]";

  return (
    <form
      className="space-y-10"
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        setErr(null);
        setSaved(false);
        const fd = new FormData(e.currentTarget);
        const r = await updateClassSettingsAction(fd);
        setPending(false);
        if (!r.ok) {
          setErr(r.error);
          return;
        }
        setSaved(true);
        router.refresh();
      }}
    >
      <input type="hidden" name="classId" value={classId} />

      <div className="grid gap-10 md:grid-cols-2">
        <div className="space-y-7">
          <p className="text-xs font-semibold tracking-[0.08em] text-faint-foreground uppercase">New submissions</p>
          <Field label="Default visibility" htmlFor="defaultVisibility">
            <select
              id="defaultVisibility"
              name="defaultVisibility"
              defaultValue={defaultVisibility}
              className="h-9 w-full border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <option value="PRIVATE">Private (class only)</option>
              <option value="PUBLIC">Public (gallery)</option>
            </select>
          </Field>
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" name="commentsOnPublic" value="true" defaultChecked={commentsOnPublic} className={checkbox} />
            <span className="font-medium text-foreground">Allow comments on public submissions</span>
          </label>
        </div>

        <fieldset className="space-y-5">
          <legend className="mb-7 text-xs font-semibold tracking-[0.08em] text-faint-foreground uppercase">
            Public gallery shows
          </legend>
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" name="publicShowGroupName" value="true" defaultChecked={publicShowGroupName} className={checkbox} />
            <span className="font-medium text-foreground">Group name</span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" name="publicShowAuthorNames" value="true" defaultChecked={publicShowAuthorNames} className={checkbox} />
            <span className="font-medium text-foreground">Author names</span>
          </label>
          <label className="flex cursor-pointer items-start gap-3 text-sm">
            <input type="checkbox" name="publicShowAuthorSfuIds" value="true" defaultChecked={publicShowAuthorSfuIds} className={checkbox} />
            <span className="font-medium text-foreground">Author SFU IDs</span>
          </label>
        </fieldset>
      </div>

      {err && (
        <Alert variant="destructive">
          <AlertDescription>{err}</AlertDescription>
        </Alert>
      )}

      <FormActions>
        {saved && !pending && <span className="text-sm text-success sm:mr-auto">Settings saved.</span>}
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save settings"}
        </Button>
      </FormActions>
    </form>
  );
}
