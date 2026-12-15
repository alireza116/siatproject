import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getClassesByIds, toLeanClassFull } from "@/lib/firestore/classes";
import { listSubmissionsForUser, toLeanSubmissionFull } from "@/lib/firestore/submissions";
import { getViewAsUserId } from "@/lib/view-as";
import { effectiveVisibility } from "@/lib/visibility";
import type { LeanClassFull, LeanSubmissionFull } from "@/lib/types/lean";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { getRatingStatsBySubmissionIds } from "@/lib/feedback";
import { formatPublicAuthorsLine } from "@/lib/gallery-authors-display";
import { EmptyState, PageContainer, PageHeader, Panel } from "@/components/page";
import { ChevronRight } from "lucide-react";

export default async function MySubmissionsPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/");
  if (!session.user.sfuId) redirect("/onboarding/sfu-id");

  const viewAsUserId = await getViewAsUserId(session.user.role);
  const effectiveUserId = viewAsUserId ?? session.user.id;

  const subsRaw = await listSubmissionsForUser(effectiveUserId);
  const subs = subsRaw.map(toLeanSubmissionFull);

  const classIds = [...new Set(subs.map((s) => s.classId))];
  const classesRaw = await getClassesByIds(classIds);
  const classes = classesRaw.map(toLeanClassFull);
  const classById = new Map(classes.map((c) => [c._id, c]));

  const rows = subs
    .map((s) => {
      const cls = classById.get(s.classId);
      if (!cls) return null;
      return { s, cls };
    })
    .filter((r): r is { s: LeanSubmissionFull; cls: LeanClassFull } => r !== null);
  const ratings = await getRatingStatsBySubmissionIds(rows.map((r) => r.s._id));

  return (
    <PageContainer>
      <PageHeader
        back={{ href: "/dashboard", label: "Dashboard" }}
        title="My submissions"
      />

      {rows.length === 0 ? (
        <EmptyState
          title="No submissions yet"
          action={
            <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>
              Dashboard
            </Link>
          }
        >
          You don&apos;t have any submissions yet. Open a class you&apos;re enrolled in and create one.
        </EmptyState>
      ) : (
        <Panel>
          <ul className="divide-y divide-border">
            {rows.map(({ s, cls }) => {
              const vis = effectiveVisibility(s, cls);
              const classId = s.classId;
              const byline = [
                s.groupName?.trim(),
                formatPublicAuthorsLine(s.authorNames ?? [], s.authorSfuIds ?? [], true, true),
              ]
                .filter((x): x is string => !!x?.length)
                .join(" · ");
              const r = ratings.get(s._id);
              return (
                <li key={s._id}>
                  <Link
                    href={`/classes/${classId}/submissions/${s._id}`}
                    className="group flex flex-col gap-3 px-5 py-5 transition-colors hover:bg-surface-subtle sm:flex-row sm:items-center sm:justify-between sm:gap-8"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <p className="text-xs font-semibold tracking-[0.08em] text-faint-foreground uppercase">
                        {cls.title}
                      </p>
                      <p className="font-heading text-[1.02rem] font-semibold text-foreground group-hover:text-link">
                        {s.title}
                      </p>
                      {byline && <p className="truncate text-sm text-muted-foreground">{byline}</p>}
                    </div>
                    <div className="flex shrink-0 items-center gap-4 text-xs text-muted-foreground">
                      <span className="tabular-nums">
                        {!r || r.count === 0
                          ? "Rating: not rated yet"
                          : `Rating: ${r.average.toFixed(1)} / 5 (${r.count})`}
                      </span>
                      <Badge variant={vis === "PUBLIC" ? "secondary" : "outline"}>
                        {vis === "PUBLIC" ? "Public" : "Class only"}
                      </Badge>
                      <ChevronRight
                        className="size-4 text-faint-foreground group-hover:text-foreground"
                        aria-hidden
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        </Panel>
      )}
    </PageContainer>
  );
}
