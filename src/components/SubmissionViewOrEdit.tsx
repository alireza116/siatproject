"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ExternalLink, Pencil } from "lucide-react";
import { SubmissionForm } from "@/components/SubmissionForm";

type ReadOnlyData = {
  description?: string;
  youtubeVideoIds: string[];
  projectUrls: string[];
};

type EditData = {
  title: string;
  groupName: string;
  description?: string;
  projectUrls: string;
  youtubeUrls: string;
  coauthorSfuIds?: string;
  visibility?: string;
  commentsEnabled?: boolean;
};

type Props = {
  classId: string;
  submissionId: string;
  view: ReadOnlyData;
  edit: EditData;
  canEdit: boolean;
  canChangeVisibility: boolean;
  /** Shown above the form when the author is allowed to edit content but not change visibility. */
  showVisibilityLockedNote?: boolean;
  /** Shown (in read view) when the viewer is the author but editing is disabled for their account. */
  showEditingDisabledNote?: boolean;
};

export function SubmissionViewOrEdit({
  classId,
  submissionId,
  view,
  edit,
  canEdit,
  canChangeVisibility,
  showVisibilityLockedNote,
  showEditingDisabledNote,
}: Props) {
  const [editing, setEditing] = useState(false);

  if (editing) {
    return (
      <section>
        <div className="section-rule pt-5">
          <h2 className="text-[1.3rem] leading-snug font-semibold tracking-[-0.01em] text-foreground">
            Edit submission
          </h2>
          {showVisibilityLockedNote && !canChangeVisibility && (
            <p className="mt-1.5 text-sm text-muted-foreground">Visibility settings are locked.</p>
          )}
        </div>
        <div className="mt-8">
          <SubmissionForm
            mode="edit"
            classId={classId}
            submissionId={submissionId}
            showVisibility={canChangeVisibility}
            initial={edit}
            onSaved={() => setEditing(false)}
            onCancel={() => setEditing(false)}
          />
        </div>
      </section>
    );
  }

  const labelClass = "text-xs font-semibold tracking-[0.08em] text-faint-foreground uppercase";

  return (
    <div className="space-y-12">
      {view.description && (
        <section>
          <h2 className={labelClass}>Abstract</h2>
          <p className="mt-4 max-w-[72ch] text-[0.98rem] leading-relaxed whitespace-pre-wrap text-foreground/90">
            {view.description}
          </p>
        </section>
      )}

      {view.youtubeVideoIds.length > 0 && (
        <section>
          <h2 className={labelClass}>Videos</h2>
          <div className="mt-4 grid gap-6 sm:grid-cols-2">
            {view.youtubeVideoIds.map((id) => (
              <div key={id} className="aspect-video overflow-hidden border border-border bg-muted">
                <iframe
                  title={`YouTube ${id}`}
                  className="h-full w-full"
                  src={`https://www.youtube.com/embed/${id}`}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </div>
            ))}
          </div>
        </section>
      )}

      {view.projectUrls.length > 0 && (
        <section>
          <h2 className={labelClass}>Project links</h2>
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {view.projectUrls.map((u) => (
              <li key={u} className="py-3">
                <a
                  href={u}
                  className="prose-link inline-flex max-w-full items-center gap-2 text-sm break-all"
                  target="_blank"
                  rel="noreferrer"
                >
                  <ExternalLink className="size-3.5 shrink-0" aria-hidden />
                  {u}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {showEditingDisabledNote && (
        <p className="border border-border bg-surface-subtle px-5 py-4 text-sm leading-relaxed text-muted-foreground">
          Editing is turned off for this class.
        </p>
      )}

      {canEdit && (
        <div className="flex justify-end border-t border-border pt-6">
          <Button type="button" onClick={() => setEditing(true)}>
            <Pencil aria-hidden />
            Edit submission
          </Button>
        </div>
      )}
    </div>
  );
}
