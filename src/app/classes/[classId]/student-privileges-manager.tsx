"use client";

import { useMemo, useState } from "react";
import type * as React from "react";
import { useRouter } from "next/navigation";
import { removeStudentAction } from "@/app/actions/class";
import {
  bulkUpdateStudentEnrollmentPrivilegesAction,
  resetStudentPrivilegesToDefaultsAction,
  updateStudentEnrollmentPrivilegesAction,
} from "@/app/actions/enrollment-privileges";
import { Button } from "@/components/ui/button";
import { FormActions, Panel } from "@/components/page";

export type StudentRow = {
  userId: string;
  label: string;
  studentCanEditSubmissions: boolean;
  studentCanDeleteSubmissions: boolean;
  studentCanChangeVisibility: boolean;
};

type Props = {
  classId: string;
  rows: StudentRow[];
};

export function StudentPrivilegesManager({ classId, rows }: Props) {
  const router = useRouter();
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [bulkEdit, setBulkEdit] = useState(true);
  const [bulkChangeVis, setBulkChangeVis] = useState(true);
  const [bulkDelete, setBulkDelete] = useState(false);
  const [pending, setPending] = useState<null | "selected" | "all" | "defaults">(null);

  const allSelected = selected.size > 0 && selected.size === rows.length;
  const selectedIds = useMemo(() => [...selected], [selected]);

  function toggle(id: string) {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function toggleAll() {
    if (allSelected) setSelected(new Set());
    else setSelected(new Set(rows.map((r) => r.userId)));
  }

  async function applyBulk(scope: "selected" | "all") {
    if (scope === "selected" && selected.size === 0) return;
    setPending(scope);
    const fd = new FormData();
    fd.set("classId", classId);
    fd.set("scope", scope);
    if (scope === "selected") {
      for (const id of selectedIds) fd.append("studentUserIds", id);
    }
    if (bulkEdit) fd.set("studentCanEditSubmissions", "on");
    if (bulkDelete) fd.set("studentCanDeleteSubmissions", "on");
    if (bulkChangeVis) fd.set("studentCanChangeVisibility", "on");
    const r = await bulkUpdateStudentEnrollmentPrivilegesAction(fd);
    setPending(null);
    if (!r.ok) {
      alert(r.error);
      return;
    }
    setSelected(new Set());
    router.refresh();
  }

  async function resetAllToDefaults() {
    if (!confirm("Reset every student to the class defaults (edit + visibility on, delete off)?")) return;
    setPending("defaults");
    const fd = new FormData();
    fd.set("classId", classId);
    const r = await resetStudentPrivilegesToDefaultsAction(fd);
    setPending(null);
    if (!r.ok) {
      alert(r.error);
      return;
    }
    router.refresh();
  }

  return (
    <div className="space-y-8">
      <div className="border border-border bg-card">
        <div className="flex flex-col gap-4 border-b border-border bg-surface-subtle px-5 py-4 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
          <div className="min-w-0">
            <h3 className="text-[0.95rem] font-semibold text-foreground">Bulk update</h3>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="shrink-0"
            onClick={resetAllToDefaults}
            disabled={pending !== null}
          >
            {pending === "defaults" ? "Resetting…" : "Reset all to defaults"}
          </Button>
        </div>
        <div className="p-6">
          <div className="grid gap-5 sm:grid-cols-3">
            <PrivilegeCheckbox
              label="Edit content"
              hint="Title, abstract, videos, links"
              checked={bulkEdit}
              onChange={(e) => setBulkEdit(e.target.checked)}
            />
            <PrivilegeCheckbox
              label="Visibility"
              hint={<>Public / private &amp; comment toggle</>}
              checked={bulkChangeVis}
              onChange={(e) => setBulkChangeVis(e.target.checked)}
            />
            <PrivilegeCheckbox
              label="Delete own"
              hint="Remove their submission"
              checked={bulkDelete}
              onChange={(e) => setBulkDelete(e.target.checked)}
            />
          </div>
          <FormActions className="mt-6">
            <Button
              type="button"
              variant="outline"
              onClick={() => applyBulk("all")}
              disabled={pending !== null}
            >
              {pending === "all" ? "Applying…" : `Apply to all students (${rows.length})`}
            </Button>
            <Button
              type="button"
              onClick={() => applyBulk("selected")}
              disabled={pending !== null || selected.size === 0}
            >
              {pending === "selected"
                ? "Applying…"
                : `Apply to selected${selected.size > 0 ? ` (${selected.size})` : ""}`}
            </Button>
          </FormActions>
        </div>
      </div>

      <Panel>
        <ul className="divide-y divide-border">
          <li className="flex items-center gap-3 bg-surface-subtle px-5 py-3">
            <input
              type="checkbox"
              checked={allSelected}
              onChange={toggleAll}
              className={CHECKBOX}
              aria-label="Select all students"
            />
            <span className="text-xs font-semibold tracking-[0.08em] text-faint-foreground uppercase">
              {selected.size > 0
                ? `${selected.size} selected`
                : "Select students to apply bulk changes"}
            </span>
          </li>
          {rows.map((r) => (
            <StudentRow
              key={r.userId}
              classId={classId}
              row={r}
              selected={selected.has(r.userId)}
              onToggle={() => toggle(r.userId)}
            />
          ))}
        </ul>
      </Panel>
    </div>
  );
}

const CHECKBOX = "mt-0.5 size-4 shrink-0 border-input accent-[var(--primary)]";

function PrivilegeCheckbox({
  label,
  hint,
  ...input
}: {
  label: string;
  hint: React.ReactNode;
} & Omit<React.ComponentProps<"input">, "type" | "className">) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm">
      <input type="checkbox" className={CHECKBOX} {...input} />
      <span>
        <span className="font-medium text-foreground">{label}</span>
        <span className="mt-0.5 block text-xs text-muted-foreground">{hint}</span>
      </span>
    </label>
  );
}

function StudentRow({
  classId,
  row,
  selected,
  onToggle,
}: {
  classId: string;
  row: StudentRow;
  selected: boolean;
  onToggle: () => void;
}) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [removePending, setRemovePending] = useState(false);

  return (
    <li className="flex items-start gap-4 px-5 py-5">
      <input
        type="checkbox"
        checked={selected}
        onChange={onToggle}
        className={CHECKBOX}
        aria-label={`Select ${row.label}`}
      />
      <form
        className="min-w-0 flex-1 space-y-5"
        onSubmit={async (e) => {
          e.preventDefault();
          setPending(true);
          const fd = new FormData(e.currentTarget);
          const r = await updateStudentEnrollmentPrivilegesAction(fd);
          setPending(false);
          if (!r.ok) {
            alert(r.error);
            return;
          }
          router.refresh();
        }}
      >
        <input type="hidden" name="classId" value={classId} />
        <input type="hidden" name="studentUserId" value={row.userId} />
        <p className="text-sm leading-5 font-semibold text-foreground">{row.label}</p>
        <div className="grid gap-5 sm:grid-cols-3">
          <PrivilegeCheckbox
            label="Edit content"
            hint="Title, abstract, videos, links"
            name="studentCanEditSubmissions"
            value="on"
            defaultChecked={row.studentCanEditSubmissions}
          />
          <PrivilegeCheckbox
            label="Visibility"
            hint={<>Public / private &amp; comment toggle</>}
            name="studentCanChangeVisibility"
            value="on"
            defaultChecked={row.studentCanChangeVisibility}
          />
          <PrivilegeCheckbox
            label="Delete own"
            hint="Remove their submission"
            name="studentCanDeleteSubmissions"
            value="on"
            defaultChecked={row.studentCanDeleteSubmissions}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            size="sm"
            variant="destructive"
            disabled={removePending}
            onClick={async () => {
              if (!confirm(`Remove ${row.label} from this class?`)) return;
              setRemovePending(true);
              const r = await removeStudentAction(classId, row.userId);
              setRemovePending(false);
              if (!r.ok) {
                alert(r.error);
                return;
              }
              router.refresh();
            }}
          >
            {removePending ? "Removing…" : "Remove from class"}
          </Button>
          <Button type="submit" size="sm" disabled={pending}>
            {pending ? "Saving…" : "Save changes"}
          </Button>
        </div>
      </form>
    </li>
  );
}
