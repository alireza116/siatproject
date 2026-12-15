"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  createSubmissionAction,
  updateSubmissionAction,
} from "@/app/actions/submission";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { MultiInput } from "@/components/ui/multi-input";
import { Field, FormActions } from "@/components/page";

type Mode = "create" | "edit";

type Props = {
  mode: Mode;
  classId: string;
  submissionId?: string;
  initial?: {
    title: string;
    groupName: string;
    description?: string;
    projectUrls: string;
    youtubeUrls: string;
    coauthorSfuIds?: string;
    visibility?: string;
    commentsEnabled?: boolean;
  };
  showVisibility?: boolean;
  /** Called after a successful save in "edit" mode. If provided, replaces the default router.refresh(). */
  onSaved?: () => void;
  /** Optional inline cancel button (typically shown on the edit screen). */
  onCancel?: () => void;
};

export function SubmissionForm({
  mode,
  classId,
  submissionId,
  initial,
  showVisibility,
  onSaved,
  onCancel,
}: Props) {
  const router = useRouter();
  const [err, setErr] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  return (
    <form
      className=""
      onSubmit={async (e) => {
        e.preventDefault();
        setPending(true);
        setErr(null);
        const fd = new FormData(e.currentTarget);
        const r =
          mode === "create"
            ? await createSubmissionAction(fd)
            : await updateSubmissionAction(fd);
        setPending(false);
        if (!r.ok) {
          setErr(r.error);
          return;
        }
        if (mode === "create" && "id" in r) {
          router.push(`/classes/${classId}/submissions/${r.id}`);
        } else if (onSaved) {
          router.refresh();
          onSaved();
        } else {
          router.refresh();
        }
      }}
    >
      <input type="hidden" name="classId" value={classId} />
      {mode === "edit" && submissionId && (
        <input type="hidden" name="submissionId" value={submissionId} />
      )}

      <div className="space-y-10">
        <fieldset className="space-y-7">
          <legend className="mb-6 text-xs font-semibold tracking-[0.08em] text-faint-foreground uppercase">
            Project
          </legend>
          <Field label="Title" htmlFor="sub-title" required>
            <Input id="sub-title" name="title" required defaultValue={initial?.title} placeholder="My project" />
          </Field>
          <Field label="Abstract" htmlFor="sub-description" optional>
            <Textarea
              id="sub-description"
              name="description"
              rows={5}
              defaultValue={initial?.description}
              placeholder="What it does, the problem it solves, and your key decisions…"
            />
          </Field>
        </fieldset>

        <fieldset className="space-y-7 border-t border-border pt-8">
          <legend className="sr-only">Team</legend>
          <p className="text-xs font-semibold tracking-[0.08em] text-faint-foreground uppercase">Team</p>
          <Field
            label="Group name"
            htmlFor="sub-group"
            optional
          >
            <Input id="sub-group" name="groupName" defaultValue={initial?.groupName} placeholder="Team Alpha" />
          </Field>
          <Field
            label="Group members"
            optional
            hint="SFU computing IDs. You're added automatically."
          >
            <MultiInput
              name="coauthorSfuIds"
              initial={initial?.coauthorSfuIds}
              placeholder="jsmith"
              mono
              addLabel="Add member"
            />
          </Field>
        </fieldset>

        <fieldset className="space-y-7 border-t border-border pt-8">
          <legend className="sr-only">Links</legend>
          <p className="text-xs font-semibold tracking-[0.08em] text-faint-foreground uppercase">Links</p>
          <Field label="YouTube videos" required>
            <MultiInput
              name="youtubeUrls"
              initial={initial?.youtubeUrls}
              placeholder="https://www.youtube.com/watch?v=…"
              mono
              requireFirst
              inputMode="url"
              addLabel="Add video"
            />
          </Field>
          <Field label="Project links" optional>
            <MultiInput
              name="projectUrls"
              initial={initial?.projectUrls}
              placeholder="https://github.com/…"
              mono
              inputMode="url"
              addLabel="Add link"
            />
          </Field>
        </fieldset>

        {showVisibility && (
          <fieldset className="space-y-7 border-t border-border pt-8">
            <legend className="sr-only">Sharing</legend>
            <p className="text-xs font-semibold tracking-[0.08em] text-faint-foreground uppercase">Sharing</p>
            <div className="grid gap-7 sm:grid-cols-2">
              <Field label="Visibility" htmlFor="visibility">
                <select
                  id="visibility"
                  name="visibility"
                  defaultValue={initial?.visibility ?? "PRIVATE"}
                  className="h-9 w-full border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="PRIVATE">Private (class only)</option>
                  <option value="PUBLIC">Public (gallery)</option>
                </select>
              </Field>
              <Field label="Comments when public" htmlFor="commentsEnabled">
                <select
                  id="commentsEnabled"
                  name="commentsEnabled"
                  defaultValue={initial?.commentsEnabled === false ? "false" : "true"}
                  className="h-9 w-full border border-input bg-background px-3 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <option value="true">Enabled</option>
                  <option value="false">Disabled</option>
                </select>
              </Field>
            </div>
          </fieldset>
        )}

        {err && (
          <Alert variant="destructive">
            <AlertDescription>{err}</AlertDescription>
          </Alert>
        )}

        <FormActions>
          {mode === "edit" && onCancel && (
            <Button type="button" variant="ghost" size="lg" disabled={pending} onClick={onCancel}>
              Cancel
            </Button>
          )}
          <Button type="submit" disabled={pending} size="lg">
            {pending ? "Saving…" : mode === "create" ? "Submit project" : "Save changes"}
          </Button>
        </FormActions>
      </div>
    </form>
  );
}
