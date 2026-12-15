"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { projectMatchesSearchFields } from "@/lib/project-search";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { formatPublicAuthorsLine } from "@/lib/gallery-authors-display";
import { EmptyState } from "@/components/page";
import { Search } from "lucide-react";

export type ClassProjectRow = {
  id: string;
  title: string;
  groupName: string;
  description?: string;
  authorNames: string[];
  authorSfuIds: string[];
  youtubeThumbId?: string;
  visibility: "PUBLIC" | "PRIVATE";
  ratingText: string;
  createdAtIso: string;
  isOwnGroup: boolean;
  reviewed: boolean;
  needsReview: boolean;
  reviewerLabels: string[];
};

type Props = {
  classId: string;
  showGroupHints: boolean;
  rows: ClassProjectRow[];
};

export function ClassProjectsFilterableList({ classId, showGroupHints, rows }: Props) {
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
        <Label htmlFor="class-projects-search">Search projects</Label>
        <div className="relative max-w-xl">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-faint-foreground"
            aria-hidden
          />
          <Input
            id="class-projects-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Title, group, authors, SFU IDs, or abstract…"
            autoComplete="off"
            className="pl-9"
          />
        </div>
        <p className="text-xs text-faint-foreground tabular-nums">
          {query.trim()
            ? `${filtered.length} of ${rows.length} shown`
            : `${rows.length} project${rows.length === 1 ? "" : "s"}`}
        </p>
      </div>

      {filtered.length === 0 ? (
        <EmptyState title="No matching projects">
          No projects match &ldquo;{query.trim()}&rdquo;. Try fewer or different keywords.
        </EmptyState>
      ) : (
        <ul className="flex flex-col gap-6">
          {filtered.map((s) => {
            const byline = [
              s.groupName?.trim(),
              formatPublicAuthorsLine(s.authorNames, s.authorSfuIds, true, true),
            ]
              .filter((x): x is string => !!x?.length)
              .join(" · ");
            return (
              <li key={s.id}>
                <Link
                  href={`/classes/${classId}/submissions/${s.id}`}
                  className={cn(
                    "group flex flex-col gap-6 overflow-hidden border bg-card p-5 transition-colors hover:border-border-strong hover:bg-surface-subtle sm:flex-row sm:items-stretch sm:p-6",
                    s.isOwnGroup
                      ? "border-border"
                      : s.reviewed
                        ? "border-success/40"
                        : s.needsReview
                          ? "border-warning/50"
                          : "border-border",
                  )}
                >
                  <div className="relative w-full shrink-0 overflow-hidden bg-muted sm:w-56 md:w-64">
                    <div className="relative aspect-video">
                      {s.youtubeThumbId ? (
                        <Image
                          src={`https://img.youtube.com/vi/${s.youtubeThumbId}/mqdefault.jpg`}
                          alt=""
                          fill
                          className="object-cover"
                          sizes="(max-width: 640px) 100vw, (max-width: 768px) 224px, 256px"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-faint-foreground">
                          No video
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col gap-2.5">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <p className="font-heading text-[1.02rem] leading-snug font-semibold text-foreground group-hover:text-link">
                        {s.title}
                      </p>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {s.isOwnGroup && showGroupHints && (
                          <Badge variant="outline" className="border-border-strong">
                            Your group
                          </Badge>
                        )}
                        {!s.isOwnGroup && s.reviewed && (
                          <Badge variant="secondary" className="text-success">
                            Reviewed by your group
                          </Badge>
                        )}
                        {s.needsReview && (
                          <Badge variant="outline" className="border-warning/40 bg-warning-soft">
                            Needs review
                          </Badge>
                        )}
                        <Badge variant={s.visibility === "PUBLIC" ? "secondary" : "outline"}>
                          {s.visibility === "PUBLIC" ? "Public" : "Class only"}
                        </Badge>
                      </div>
                    </div>
                    {byline && <p className="text-sm text-muted-foreground">{byline}</p>}
                    {s.description && (
                      <p className="line-clamp-2 text-sm leading-relaxed text-muted-foreground">
                        {s.description}
                      </p>
                    )}
                    <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-1 pt-2 text-xs text-faint-foreground">
                      <span className="tabular-nums">Rating: {s.ratingText}</span>
                      <span className="tabular-nums">{new Date(s.createdAtIso).toLocaleDateString()}</span>
                    </div>
                    {!s.isOwnGroup && s.reviewed && s.reviewerLabels.length > 0 && (
                      <p className="text-xs text-success">Reviewed by: {s.reviewerLabels.join(", ")}</p>
                    )}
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
