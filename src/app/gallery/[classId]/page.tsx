import { notFound } from "next/navigation";
import { listPublicSubmissionsForClass } from "@/lib/gallery";
import { getClassById, toLeanClassFull } from "@/lib/firestore/classes";
import { getRatingStatsBySubmissionIds } from "@/lib/feedback";
import { GalleryProjectsFilterableList } from "@/components/GalleryProjectsFilterableList";
import { ShareClassGalleryButton } from "@/components/gallery/ShareClassGalleryButton";
import { EmptyState, PageContainer, PageHeader, PageSection } from "@/components/page";

export default async function ClassGalleryPage({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const { classId } = await params;

  const clsRaw = await getClassById(classId);
  if (!clsRaw) notFound();
  const cls = toLeanClassFull(clsRaw);

  const items = await listPublicSubmissionsForClass(classId);
  const ratings = await getRatingStatsBySubmissionIds(items.map((s) => s._id));

  return (
    <PageContainer width="wide">
      <PageHeader
        back={{ href: "/gallery", label: "Gallery" }}
        title={cls.title}
        lead={cls.description}
        actions={<ShareClassGalleryButton classId={classId} />}
      />

      <PageSection
        first
        title="Projects"
      >
        {items.length === 0 ? (
          <EmptyState title="No public submissions yet" />
        ) : (
          <GalleryProjectsFilterableList
            classId={classId}
            cls={{
              publicShowGroupName: cls.publicShowGroupName,
              publicShowAuthorNames: cls.publicShowAuthorNames,
              publicShowAuthorSfuIds: cls.publicShowAuthorSfuIds,
            }}
            rows={items.map((s) => {
              const r = ratings.get(s._id);
              const ratingText =
                !r || r.count === 0
                  ? "Not rated yet"
                  : `${r.average.toFixed(1)} / 5 · ${r.count} ${r.count === 1 ? "rating" : "ratings"}`;
              return {
                _id: s._id,
                title: s.title,
                groupName: s.groupName,
                description: s.description,
                authorNames: s.authorNames,
                authorSfuIds: s.authorSfuIds,
                firstYoutubeId: s.firstYoutubeId,
                createdAtIso: s.createdAt.toISOString(),
                ratingText,
              };
            })}
          />
        )}
      </PageSection>
    </PageContainer>
  );
}
