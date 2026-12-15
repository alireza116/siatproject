import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { canAccessClassOrGlobalAdmin, isClassAppManager } from "@/lib/class-access";
import { getClassById, toLeanClassFull } from "@/lib/firestore/classes";
import { listSubmissionsByClass, toLeanSubmissionFull } from "@/lib/firestore/submissions";
import { ClassSettingsForm } from "./class-settings-form";
import { StudentPrivilegesSection } from "./student-privileges-section";
import { BulkSubmissionsVisibilityControls } from "@/components/BulkSubmissionsVisibilityControls";
import { ChevronRight, Download, Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState, PageContainer, PageHeader, PageSection, Panel } from "@/components/page";
import { JoinLinkPanel } from "@/components/JoinLinkPanel";
import { getBaseUrl } from "@/lib/env";
import { joinPath } from "@/lib/join-link";
import { authorLinesFor } from "@/lib/identity";
import { getViewAsUserId } from "@/lib/view-as";
import { isSubmissionAuthor } from "@/lib/submission-access";
import { getRatingStatsBySubmissionIds } from "@/lib/feedback";
import type { LeanSubmissionFull } from "@/lib/types/lean";

export default async function ClassPage({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const { classId } = await params;
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/");
  }
  if (!session.user.sfuId) {
    redirect("/onboarding/sfu-id");
  }

  const viewAsUserId = await getViewAsUserId(session.user.role);
  const effectiveUserId = viewAsUserId ?? session.user.id;

  const clsRaw = await getClassById(classId);
  if (!clsRaw) {
    notFound();
  }
  const cls = toLeanClassFull(clsRaw);

  const allowed = await canAccessClassOrGlobalAdmin(effectiveUserId, classId, {
    isGlobalAdmin: !viewAsUserId && session.user.role === "GLOBAL_ADMIN",
  });
  if (!allowed) {
    return (
      <PageContainer width="narrow">
        <EmptyState
          title="You're not in this class"
          action={
            <Link href="/dashboard#join" className={buttonVariants({ variant: "outline" })}>
              Join with a code
            </Link>
          }
        />
      </PageContainer>
    );
  }

  const classManager =
    !viewAsUserId &&
    (await isClassAppManager(session.user.id, classId, {
      globalRole: session.user.role,
      viewAsActive: false,
    }));
  const subsRaw = await listSubmissionsByClass(classId);
  const allSubmissions: LeanSubmissionFull[] = subsRaw.map(toLeanSubmissionFull);
  const submissions = classManager
    ? allSubmissions
    : allSubmissions.filter((s) => isSubmissionAuthor(s, effectiveUserId));
  const ratings = await getRatingStatsBySubmissionIds(
    submissions.map((s) => s._id)
  );

  // Students only see their own submissions here, but co-authors still get
  // display names or generated names; SFU IDs are for class managers.
  const authorLines = await authorLinesFor(submissions, classManager ? "manager" : "member");

  const submissionsListBody =
    submissions.length === 0 ? (
      <EmptyState
        title="No submissions yet"
        action={
          <Link href={`/classes/${classId}/submissions/new`} className={buttonVariants()}>
            Submit a project
          </Link>
        }
      >
      </EmptyState>
    ) : (
      <Panel>
        <ul className="divide-y divide-border">
          {submissions.map((s, i) => {
            const r = ratings.get(s._id);
            const byline = [s.groupName?.trim(), authorLines[i]]
              .filter((x): x is string => !!x?.length)
              .join(" · ");
            return (
              <li key={s._id}>
                <Link
                  href={`/classes/${classId}/submissions/${s._id}`}
                  className="group flex flex-col gap-3 px-5 py-5 transition-colors hover:bg-surface-subtle sm:flex-row sm:items-center sm:justify-between sm:gap-8"
                >
                  <div className="min-w-0 space-y-1.5">
                    <p className="font-heading text-[1.02rem] font-semibold text-foreground group-hover:text-link">
                      {s.title}
                    </p>
                    {byline && <p className="truncate text-sm text-muted-foreground">{byline}</p>}
                  </div>
                  <div className="flex shrink-0 items-center gap-4 text-xs text-muted-foreground">
                    <span className="tabular-nums">
                      {!r || r.count === 0 ? "Not rated yet" : `★ ${r.average.toFixed(1)} · ${r.count} rating${r.count === 1 ? "" : "s"}`}
                    </span>
                    <Badge variant={s.visibility === "PUBLIC" ? "secondary" : "outline"}>
                      {s.visibility === "PUBLIC" ? "Public" : "Class only"}
                    </Badge>
                    <ChevronRight className="size-4 text-faint-foreground group-hover:text-foreground" aria-hidden />
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </Panel>
    );

  const joinUrl = `${getBaseUrl()}${joinPath(cls.joinCode)}`;

  return (
    <PageContainer>
      <PageHeader
        back={{ href: "/dashboard", label: "Dashboard" }}
        title={cls.title}
        lead={cls.description}
        actions={
          <>
            <Link href={`/classes/${classId}/projects`} className={buttonVariants({ variant: "outline" })}>
              Class projects
            </Link>
            <Link href={`/classes/${classId}/submissions/new`} className={buttonVariants()}>
              <Plus aria-hidden />
              New submission
            </Link>
          </>
        }
      />

      {classManager ? (
        <>
          <PageSection
            first
            id="invite"
            title="Invite students"
          >
            <JoinLinkPanel joinUrl={joinUrl} joinCode={cls.joinCode} />
          </PageSection>

          <PageSection
            id="submissions"
            title="Submissions"
          >
            {submissionsListBody}
          </PageSection>

          <PageSection
            id="students"
            title="Students"
          >
            <StudentPrivilegesSection classId={classId} />
          </PageSection>

          <PageSection
            id="settings"
            title="Class settings"
          >
            <ClassSettingsForm
              classId={classId}
              defaultVisibility={cls.defaultVisibility}
              commentsOnPublic={cls.commentsOnPublic}
              publicShowGroupName={cls.publicShowGroupName !== false}
              publicShowAuthorNames={cls.publicShowAuthorNames !== false}
            />
          </PageSection>

          <PageSection
            id="visibility"
            title="Bulk visibility"
          >
            <BulkSubmissionsVisibilityControls classId={classId} />
          </PageSection>

          <PageSection
            id="export"
            title="Export data"
          >
            <div className="flex flex-wrap gap-3">
              <a
                href={`/api/admin/export/submissions?classId=${classId}`}
                className={buttonVariants({ variant: "outline" })}
              >
                <Download aria-hidden />
                Submissions CSV
              </a>
              <a
                href={`/api/admin/export/comments?classId=${classId}`}
                className={buttonVariants({ variant: "outline" })}
              >
                <Download aria-hidden />
                Comments CSV
              </a>
            </div>
          </PageSection>
        </>
      ) : (
        <PageSection
          first
          title="Your submissions"
        >
          {submissionsListBody}
        </PageSection>
      )}
    </PageContainer>
  );
}
