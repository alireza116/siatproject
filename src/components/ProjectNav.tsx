import Link from "next/link";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type NavItem = { href: string; title: string };

type Props = {
  prev: NavItem | null;
  next: NavItem | null;
  current: number; // 1-based
  total: number;
};

/**
 * Step between projects in a class or gallery. Previous uses outline (secondary
 * action); next uses the primary button style so forward navigation reads clearly.
 */
export function ProjectNav({ prev, next, current, total }: Props) {
  return (
    <div
      className="flex flex-col items-stretch gap-4 border-y border-border py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-8"
      aria-label="Project navigation"
    >
      <div className="min-w-0 flex-1">
        {prev ? (
          <Link
            href={prev.href}
            className={cn(
              buttonVariants({ variant: "outline" }),
              "h-auto min-h-9 w-full justify-start gap-2 py-2 whitespace-normal sm:max-w-md"
            )}
            aria-label={`Previous project: ${prev.title}`}
          >
            <ArrowLeft className="text-muted-foreground" aria-hidden />
            <span className="min-w-0 truncate text-left font-medium">{prev.title}</span>
          </Link>
        ) : (
          <p className="flex min-h-9 items-center text-sm text-faint-foreground">First project</p>
        )}
      </div>

      <div className="flex shrink-0 justify-center">
        <span className="text-xs font-semibold tracking-[0.08em] text-faint-foreground tabular-nums uppercase">
          {current} / {total}
        </span>
      </div>

      <div className="min-w-0 flex-1 sm:flex sm:justify-end">
        {next ? (
          <Link
            href={next.href}
            className={cn(
              buttonVariants({ variant: "default" }),
              "h-auto min-h-9 w-full justify-end gap-2 py-2 whitespace-normal sm:max-w-md"
            )}
            aria-label={`Next project: ${next.title}`}
          >
            <span className="min-w-0 truncate text-right font-medium">{next.title}</span>
            <ArrowRight aria-hidden />
          </Link>
        ) : (
          <p className="flex min-h-9 items-center justify-end text-right text-sm text-faint-foreground sm:ml-auto">
            Last project
          </p>
        )}
      </div>
    </div>
  );
}
