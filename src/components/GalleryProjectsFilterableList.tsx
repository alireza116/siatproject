"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import type { LeanClassFull } from "@/lib/types/lean";
import { projectMatchesSearchFields } from "@/lib/project-search";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatPublicAuthorsLine } from "@/lib/gallery-authors-display";

export type GalleryProjectRow = {
  _id: string;
  title: string;
  groupName: string;
  description?: string;
  authorNames: string[];
  authorSfuIds: string[];
  firstYoutubeId?: string;
  createdAtIso: string;
  ratingText: string;
};

type Props = {
  classId: string;
  /** Base path without trailing slash, e.g. `/gallery` or `/embed/gallery`. */
  galleryBasePath?: string;
  cls: Pick<
    LeanClassFull,
    "publicShowGroupName" | "publicShowAuthorNames" | "publicShowAuthorSfuIds"
  >;
  rows: GalleryProjectRow[];
};

export function GalleryProjectsFilterableList({
  classId,
  galleryBasePath = "/gallery",
  cls,
  rows,
}: Props) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return rows.filter((r) =>
      projectMatchesSearchFields(
        {
          title: r.title,
          groupName: r.groupName,
          description: r.description,
          authorNames: r.authorNames,
          authorSfuIds: r.authorSfuIds,
        },
        query,
      ),
    );
  }, [rows, query]);

  return (
    <div className="space-y-8">
      <div className="space-y-2.5">
        <Label htmlFor="gallery-projects-search">Search projects</Label>
        <Input
          id="gallery-projects-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Title, group, authors, SFU IDs, or abstract…"
          autoComplete="off"
          className="max-w-xl"
        />
        <p className="text-xs text-muted-foreground">
          {query.trim()
            ? `${filtered.length} of ${rows.length} shown`
            : `${rows.length} public project${rows.length === 1 ? "" : "s"}`}
        </p>
      </div>

      {filtered.length === 0 ? (
        <div className="border border-dashed border-border-strong px-6 py-10 text-sm text-muted-foreground">
          No projects match &ldquo;{query.trim()}&rdquo;. Try fewer or different keywords.
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((s) => {
            const groupName =
              cls.publicShowGroupName !== false ? s.groupName?.trim() : undefined;
            const authorsLine = formatPublicAuthorsLine(
              s.authorNames,
              s.authorSfuIds,
              cls.publicShowAuthorNames !== false,
              cls.publicShowAuthorSfuIds !== false,
            );
            return (
              <li key={s._id} className="min-w-0">
                <Link
                  href={`${galleryBasePath}/${classId}/${s._id}`}
                  className="group flex h-full flex-col border border-border bg-card transition-colors hover:border-border-strong"
                >
                  <div className="relative aspect-video w-full shrink-0 overflow-hidden border-b border-border bg-surface-muted">
                    {s.firstYoutubeId ? (
                      <Image
                        src={`https://img.youtube.com/vi/${s.firstYoutubeId}/mqdefault.jpg`}
                        alt=""
                        fill
                        className="object-cover"
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 400px"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-xs text-faint-foreground">
                        No video
                      </div>
                    )}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-3 p-6">
                    <div className="flex items-start justify-between gap-3">
                      <p className="font-heading text-[1.02rem] leading-snug font-semibold text-foreground group-hover:text-link">
                        {s.title}
                      </p>
                      <Badge variant="secondary" className="shrink-0">
                        Public
                      </Badge>
                    </div>
                    {(groupName || authorsLine) && (
                      <div className="space-y-1">
                        {groupName && (
                          <p className="text-sm font-medium text-foreground">{groupName}</p>
                        )}
                        {authorsLine && (
                          <p className="text-sm text-muted-foreground">{authorsLine}</p>
                        )}
                      </div>
                    )}
                    {s.description && (
                      <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">
                        {s.description}
                      </p>
                    )}
                    <div className="mt-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-1 border-t border-border pt-4 text-xs text-muted-foreground">
                      <span className="tabular-nums">Rating: {s.ratingText}</span>
                      <span className="tabular-nums">
                        {new Date(s.createdAtIso).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
