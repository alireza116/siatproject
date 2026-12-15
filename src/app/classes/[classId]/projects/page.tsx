import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { canAccessClassOrGlobalAdmin, isClassAppManager } from "@/lib/class-access";
import { getViewAsUserId } from "@/lib/view-as";
import { getClassById, toLeanClassFull } from "@/lib/firestore/classes";
import { listSubmissionsByClass, toLeanSubmissionFull } from "@/lib/firestore/submissions";
import { effectiveVisibility } from "@/lib/visibility";
import type { LeanSubmissionFull } from "@/lib/types/lean";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, PageContainer, PageHeader, PageSection } from "@/components/page";
import { Plus } from "lucide-react";
import { getRatingStatsBySubmissionIds } from "@/lib/feedback";
import { getGroupReviewsForSubmissions } from "@/lib/group-reviews";
import { listUsersByIds } from "@/lib/firestore/users";
import { authorLinesFor, personLabelFromUser } from "@/lib/identity";
import { ClassProjectsFilterableList } from "@/components/ClassProjectsFilterableList";

export default async function ClassProjectsPage({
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
          title="You are not enrolled in this class."
          action={
            <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>
              Dashboard
            </Link>
          }
        />
      </PageContainer>
    );
  }

  const subsRaw = await listSubmissionsByClass(classId);
  const allSubmissions: LeanSubmissionFull[] = subsRaw.map(toLeanSubmissionFull);

  const classManager =
    !viewAsUserId &&
    (await isClassAppManager(session.user.id, classId, {
      globalRole: session.user.role,
      viewAsActive: false,
    }));
  // Everyone enrolled (student or manager) sees every submission in the class.
  const submissions = allSubmissions;
  const ratings = await getRatingStatsBySubmissionIds(
    submissions.map((s) => s._id)
  );

  // Figure out the current user's group for this class: the union of
  // authorUserIds across any submission they're on. We also build a lookup
  // from userId to a display name or generated name (never an SFU ID).
  const mySubmissionIds = new Set<string>();
  const groupUserIds = new Set<string>();
  const groupLabelById = new Map<string, string>();
  if (!classManager) {
    for (const s of submissions) {
      if (!s.authorUserIds?.includes(effectiveUserId)) continue;
      mySubmissionIds.add(s._id);
      for (const uid of s.authorUserIds ?? []) {
        groupUserIds.add(uid);
      }
    }
    groupUserIds.delete(effectiveUserId);
    if (groupUserIds.size > 0) {
      const groupUsers = await listUsersByIds([...groupUserIds]);
      for (const u of groupUsers) {
        groupLabelById.set(u.id, personLabelFromUser(u, "member"));
      }
      for (const uid of groupUserIds) {
        if (!groupLabelById.has(uid)) groupLabelById.set(uid, "member");
      }
    }
  }

  // SFU IDs only for class managers; classmates see display names or generated names.
  const authorLines = await authorLinesFor(submissions, classManager ? "manager" : "member");

  const groupMemberCount = groupUserIds.size;
  const reviewableSubmissionIds = submissions
    .map((s) => s._id)
    .filter((id) => !mySubmissionIds.has(id));

  const reviewsByGroup =
    !classManager && groupUserIds.size > 0
      ? await getGroupReviewsForSubmissions(
          reviewableSubmissionIds,
          [...groupUserIds],
        )
      : new Map<string, Set<string>>();

  // Summary numbers for the header hint.
  let reviewedCount = 0;
  for (const sid of reviewableSubmissionIds) {
    if ((reviewsByGroup.get(sid)?.size ?? 0) > 0) reviewedCount += 1;
  }
  const needsReviewCount = reviewableSubmissionIds.length - reviewedCount;
  const showGroupHints = !classManager && groupMemberCount > 0 && reviewableSubmissionIds.length > 0;

  return (
    <PageContainer>
      <PageHeader
        back={{ href: `/classes/${classId}`, label: cls.title }}
        eyebrow={cls.title}
        title="Class projects"
        actions={
          <Link href={`/classes/${classId}/submissions/new`} className={buttonVariants()}>
            <Plus aria-hidden />
            New submission
          </Link>
        }
      />

      {showGroupHints && (
        <div className="mb-12 flex flex-col gap-4 border border-border bg-card px-6 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
          <div className="space-y-1.5">
            <p className="text-xs font-semibold tracking-[0.08em] text-faint-foreground uppercase">
              Your group&apos;s reviews
            </p>
            <p className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground tabular-nums">{reviewedCount}</span> of{" "}
              <span className="font-semibold text-foreground tabular-nums">{reviewableSubmissionIds.length}</span>{" "}
              projects covered. Counts ratings and comments by{" "}
              {groupMemberCount === 1 ? "your group member" : "your group members"}.
            </p>
          </div>
          {needsReviewCount > 0 && (
            <span className="inline-flex w-fit shrink-0 items-center border border-warning/40 bg-warning-soft px-3 py-1 text-xs font-medium text-foreground">
              {needsReviewCount} still {needsReviewCount === 1 ? "needs" : "need"} a reviewer
            </span>
          )}
        </div>
      )}

      <PageSection
        first
        title="Projects"
      >
        {submissions.length === 0 ? (
          <EmptyState
            title="No submissions yet."
            action={
              <Link href={`/classes/${classId}/submissions/new`} className={buttonVariants()}>
                Create the first submission
              </Link>
            }
          />
        ) : (
          <ClassProjectsFilterableList
            classId={classId}
            showGroupHints={showGroupHints}
            rows={submissions.map((s, i) => {
              const vis = effectiveVisibility(s, cls);
              const r = ratings.get(s._id);
              const ratingText =
                !r || r.count === 0
                  ? "Not rated yet"
                  : `${r.average.toFixed(1)} / 5 · ${r.count} ${r.count === 1 ? "rating" : "ratings"}`;

              const isOwnGroup = mySubmissionIds.has(s._id);
              const reviewerIds = showGroupHints && !isOwnGroup ? reviewsByGroup.get(s._id) : undefined;
              const reviewerLabels = reviewerIds
                ? [...reviewerIds]
                    .map((uid) => groupLabelById.get(uid) ?? "member")
                    .sort((a, b) => a.localeCompare(b))
                : [];
              const reviewed = reviewerLabels.length > 0;
              const needsReview = showGroupHints && !isOwnGroup && !reviewed;

              return {
                id: s._id,
                title: s.title,
                groupName: s.groupName,
                description: s.description,
                authorsLine: authorLines[i] ?? "",
                youtubeThumbId: s.youtubeVideoIds?.[0],
                visibility: vis,
                ratingText,
                createdAtIso: s.createdAt.toISOString(),
                isOwnGroup,
                reviewed,
                needsReview,
                reviewerLabels,
              };
            })}
          />
        )}
      </PageSection>
    </PageContainer>
  );
}
