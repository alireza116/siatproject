import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { listClassesWithPublicSubmissions } from "@/lib/gallery";
import { Badge } from "@/components/ui/badge";
import { EmptyState, PageContainer, PageHeader, PageSection, Panel } from "@/components/page";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const classes = await listClassesWithPublicSubmissions();

  return (
    <PageContainer>
      <PageHeader
        title="Gallery"
      />

      <PageSection
        first
        title="Classes"
      >
        {classes.length === 0 ? (
          <EmptyState title="Nothing public yet" />
        ) : (
          <Panel>
            <ul className="divide-y divide-border">
              {classes.map((c) => (
                <li key={c._id}>
                  <Link
                    href={`/gallery/${c._id}`}
                    className="group flex items-center justify-between gap-6 px-5 py-5 transition-colors hover:bg-surface-subtle"
                  >
                    <div className="min-w-0 space-y-1.5">
                      <p className="font-heading text-[1.02rem] font-semibold text-foreground group-hover:text-link">
                        {c.title}
                      </p>
                      {c.description && (
                        <p className="truncate text-sm text-muted-foreground">{c.description}</p>
                      )}
                    </div>
                    <div className="flex shrink-0 items-center gap-4">
                      <Badge variant="outline" className="tabular-nums">
                        {c.publicCount} {c.publicCount === 1 ? "project" : "projects"}
                      </Badge>
                      <ChevronRight
                        className="size-4 text-faint-foreground group-hover:text-foreground"
                        aria-hidden
                      />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </PageSection>
    </PageContainer>
  );
}
