import Link from "next/link";
import { notFound } from "next/navigation";
import { listPublicSubmissionsForClass } from "@/lib/gallery";
import { getClassById, toLeanClassFull } from "@/lib/firestore/classes";
import { getRatingStatsBySubmissionIds } from "@/lib/feedback";
import { GalleryProjectsFilterableList } from "@/components/GalleryProjectsFilterableList";
import { EmptyState, PageContainer, PageHeader, PageSection } from "@/components/page";

/** Public class gallery without site navigation (opened from shared `/embed/gallery/[classId]` links). */
export default async function EmbedClassGalleryPage({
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
    <PageContainer width="wide" className="pt-6 pb-12 sm:pt-8 lg:pt-8">
      <PageHeader
        eyebrow={
          <Link href="/" className="hover:text-foreground hover:underline">
            SFU Project Hub
          </Link>
        }
        title={cls.title}
        lead={cls.description}
      />

      <PageSection first title="Public projects">
        {items.length === 0 ? (
          <EmptyState title="No public submissions yet" />
        ) : (
          <GalleryProjectsFilterableList
            classId={classId}
            galleryBasePath="/embed/gallery"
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
