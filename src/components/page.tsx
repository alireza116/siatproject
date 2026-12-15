import Link from "next/link";
import type { ReactNode } from "react";
import { ArrowLeft } from "lucide-react";
import { cn } from "@/lib/utils";

/**
 * Page layout primitives, after the Elicit.js docs:
 *
 *   ← Back link
 *   EYEBROW
 *   Title (Raleway)                                    [secondary] [primary]
 *   Lead paragraph in muted text, max ~72ch.
 *
 *   ━━━─────────────────────────────────────────────── (section rule + brand tick)
 *   Section title                                      [section actions]
 *   Section description.
 *   …content…
 *
 * Page actions sit top-right of the header (stacked under it on mobile), with
 * the primary action last. Form actions sit in a footer row at the end of the
 * form (see FormActions).
 */

export function PageContainer({
  children,
  className,
  width = "default",
}: {
  children: ReactNode;
  className?: string;
  /** narrow: forms and sign-in; default: most pages; wide: grids of projects. */
  width?: "narrow" | "default" | "wide";
}) {
  return (
    <div
      className={cn(
        "mx-auto w-full min-w-0 px-5 pt-8 pb-24 sm:px-8 sm:pt-10 lg:px-12 lg:pt-12",
        width === "narrow" && "max-w-2xl",
        width === "default" && "max-w-5xl",
        width === "wide" && "max-w-7xl",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function BackLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="mb-6 inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
    >
      <ArrowLeft className="size-3.5" aria-hidden />
      {children}
    </Link>
  );
}

export function Eyebrow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <p
      className={cn(
        "text-[0.72rem] font-semibold tracking-[0.08em] text-brand-text uppercase",
        className,
      )}
    >
      {children}
    </p>
  );
}

export function PageHeader({
  eyebrow,
  title,
  lead,
  actions,
  meta,
  back,
}: {
  eyebrow?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  /** Buttons, primary last. Right-aligned on desktop. */
  actions?: ReactNode;
  /** Small line under the lead (join code, counts, badges). */
  meta?: ReactNode;
  back?: { href: string; label: string };
}) {
  return (
    <header className="mb-12">
      {back && <BackLink href={back.href}>{back.label}</BackLink>}
      <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between md:gap-10">
        <div className="min-w-0 space-y-3">
          {eyebrow && <Eyebrow>{eyebrow}</Eyebrow>}
          <h1 className="text-[clamp(1.7rem,1.2rem+1.4vw,2.25rem)] leading-tight font-semibold tracking-[-0.015em] text-foreground">
            {title}
          </h1>
          {lead && (
            <div className="max-w-[72ch] text-[1.02rem] leading-relaxed text-muted-foreground">
              {lead}
            </div>
          )}
          {meta && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1 text-sm text-muted-foreground">
              {meta}
            </div>
          )}
        </div>
        {actions && (
          <div className="flex shrink-0 flex-wrap items-center gap-3 md:justify-end">{actions}</div>
        )}
      </div>
    </header>
  );
}

export function PageSection({
  id,
  title,
  description,
  actions,
  children,
  className,
  first,
}: {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  /** The first section after the header sits a little closer. */
  first?: boolean;
}) {
  return (
    <section id={id} className={cn(first ? "mt-4" : "mt-16", className)}>
      <div className="section-rule flex flex-col gap-4 pt-5 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
        <div className="min-w-0 space-y-1.5">
          <h2 className="text-[1.3rem] leading-snug font-semibold tracking-[-0.01em] text-foreground">
            {title}
          </h2>
          {description && (
            <div className="max-w-[72ch] text-[0.94rem] leading-relaxed text-muted-foreground">
              {description}
            </div>
          )}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div>}
      </div>
      {children !== undefined && <div className="mt-8">{children}</div>}
    </section>
  );
}

/** A bordered container for lists and grouped controls. */
export function Panel({
  children,
  className,
  title,
  description,
}: {
  children: ReactNode;
  className?: string;
  title?: ReactNode;
  description?: ReactNode;
}) {
  return (
    <div className={cn("border border-border bg-card", className)}>
      {(title || description) && (
        <div className="border-b border-border bg-surface-subtle px-5 py-4">
          {title && <h3 className="text-[0.95rem] font-semibold text-foreground">{title}</h3>}
          {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
        </div>
      )}
      {children}
    </div>
  );
}

/** A clickable or static row inside a Panel list. */
export function ListRow({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <li
      className={cn(
        "flex flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8",
        className,
      )}
    >
      {children}
    </li>
  );
}

export function EmptyState({
  title,
  children,
  action,
  className,
}: {
  title: ReactNode;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-start gap-3 border border-dashed border-border-strong px-6 py-10",
        className,
      )}
    >
      <p className="font-heading text-base font-semibold text-foreground">{title}</p>
      {children && <div className="max-w-[60ch] text-sm text-muted-foreground">{children}</div>}
      {action && <div className="pt-2">{action}</div>}
    </div>
  );
}

/** A form's footer row: hairline above, actions right-aligned, primary last. */
export function FormActions({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div
      className={cn(
        "flex flex-col-reverse gap-3 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-end",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Label + control + hint, spaced consistently. */
export function Field({
  label,
  htmlFor,
  hint,
  optional,
  required,
  children,
}: {
  label: ReactNode;
  htmlFor?: string;
  hint?: ReactNode;
  optional?: boolean;
  required?: boolean;
  children: ReactNode;
}) {
  return (
    <div className="space-y-2.5">
      <label htmlFor={htmlFor} className="flex items-baseline gap-2 text-sm font-medium text-foreground">
        {label}
        {optional && <span className="text-xs font-normal text-faint-foreground">Optional</span>}
        {required && <span className="text-xs font-normal text-destructive">Required</span>}
      </label>
      {children}
      {hint && <p className="text-xs leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  );
}
