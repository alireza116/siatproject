import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { deleteSubmissionAction } from "@/app/actions/submission";
import { CommentsBlock } from "@/components/CommentsBlock";
import { DeleteSubmissionButton } from "@/components/DeleteSubmissionButton";
import { ProjectNav } from "@/components/ProjectNav";
import { Badge } from "@/components/ui/badge";
import { PageContainer, PageHeader, PageSection } from "@/components/page";
import { cn } from "@/lib/utils";
import type { PublicSubmissionPagePayload } from "@/lib/gallery-public-submission-page";
import { formatPublicAuthorsLine } from "@/lib/gallery-authors-display";

type Props = {
  payload: PublicSubmissionPagePayload;
  galleryBasePath: string;
  asideStickyClassName: string;
  asideScrollMaxClassName: string;
};

export function PublicSubmissionPageView({
  payload,
  galleryBasePath,
  asideStickyClassName,
  asideScrollMaxClassName,
}: Props) {
  const {
    classId,
    submissionId,
    data,
    commentRows,
    hasOwnComment,
    vis,
    commentsOk,
    rating,
    isInstructor,
    sessionUserId,
    prevNavSub,
    nextNavSub,
    navIndex,
    totalPublic,
  } = payload;
  const { submission: sub, class: cls } = data;
  const classListHref = `${galleryBasePath}/${classId}`;
  const isEmbed = galleryBasePath.startsWith("/embed");

  const groupName = cls.publicShowGroupName !== false ? sub.groupName?.trim() : undefined;
  const authorsLine = formatPublicAuthorsLine(
    sub.authorNames ?? [],
    sub.authorSfuIds ?? [],
    cls.publicShowAuthorNames !== false,
    cls.publicShowAuthorSfuIds !== false,
  );
  const byline = [groupName, authorsLine].filter((x): x is string => !!x).join(" · ");

  const hasDescription = !!sub.description;
  const videoIds = sub.youtubeVideoIds ?? [];
  const projectUrls = sub.projectUrls ?? [];

  return (
    <PageContainer width="wide" className={cn(isEmbed && "pt-6 pb-12 sm:pt-8 lg:pt-8")}>
      <div className="mb-8 space-y-8">
        <Link
          href={classListHref}
          className="inline-flex max-w-full items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          aria-label={`Back to ${cls.title} projects`}
        >
          <ArrowLeft className="size-3.5 shrink-0" aria-hidden />
          <span className="truncate">{cls.title}</span>
        </Link>

        {totalPublic > 1 && (
          <ProjectNav
            prev={
              prevNavSub
                ? {
                    href: `${galleryBasePath}/${classId}/${prevNavSub._id}`,
                    title: prevNavSub.title,
                  }
                : null
            }
            next={
              nextNavSub
                ? {
                    href: `${galleryBasePath}/${classId}/${nextNavSub._id}`,
                    title: nextNavSub.title,
                  }
                : null
            }
            current={navIndex + 1}
            total={totalPublic}
          />
        )}
      </div>

      <PageHeader
        title={sub.title}
        lead={byline || undefined}
        meta={<Badge variant="secondary">Public</Badge>}
        actions={
          sessionUserId && isInstructor ? (
            <DeleteSubmissionButton
              submissionId={submissionId}
              classId={classId}
              action={deleteSubmissionAction}
            />
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 items-start gap-12 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0">
          {hasDescription && (
            <PageSection first title="Abstract">
              <p className="max-w-[72ch] leading-relaxed whitespace-pre-wrap text-muted-foreground">
                {sub.description}
              </p>
            </PageSection>
          )}

          {videoIds.length > 0 && (
            <PageSection first={!hasDescription} title="Videos">
              <div className="grid gap-6 sm:grid-cols-2">
                {videoIds.map((id) => (
                  <div key={id} className="aspect-video overflow-hidden border border-border bg-surface-muted">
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
            </PageSection>
          )}

          {projectUrls.length > 0 && (
            <PageSection first={!hasDescription && videoIds.length === 0} title="Project links">
              <ul className="space-y-2.5">
                {projectUrls.map((u) => (
                  <li key={u} className="flex min-w-0 items-start gap-2">
                    <ExternalLink className="mt-1 size-3.5 shrink-0 text-faint-foreground" aria-hidden />
                    <a
                      href={u}
                      className="prose-link min-w-0 text-sm break-all"
                      target="_blank"
                      rel="noreferrer"
                    >
                      {u}
                    </a>
                  </li>
                ))}
              </ul>
            </PageSection>
          )}
        </div>

        <aside className={cn("lg:sticky lg:self-start", asideStickyClassName)}>
          <div
            className={cn(
              "lg:overflow-y-auto lg:border lg:border-border lg:bg-card lg:p-6",
              asideScrollMaxClassName
            )}
          >
            <CommentsBlock
              submissionId={submissionId}
              comments={commentRows}
              canComment={vis === "PUBLIC" && commentsOk && !!sessionUserId}
              canRate={!!sessionUserId}
              hasOwnComment={hasOwnComment}
              signedInUserId={sessionUserId ?? ""}
              isInstructor={isInstructor}
              ratingAverage={rating.average}
              ratingCount={rating.count}
              userRating={rating.userRating}
            />
            {!sessionUserId && commentsOk && (
              <p className="mt-6 border-t border-border pt-4 text-sm text-muted-foreground">
                <Link href="/" className="prose-link">
                  Sign in
                </Link>{" "}
                to leave feedback.
              </p>
            )}
          </div>
        </aside>
      </div>
    </PageContainer>
  );
}
