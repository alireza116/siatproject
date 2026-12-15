"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { SignOutButton } from "@/components/SignOutButton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type Props = {
  signedIn: boolean;
  isAdmin: boolean;
  userLabel: string | null;
};

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function links({ signedIn, isAdmin }: Pick<Props, "signedIn" | "isAdmin">) {
  if (!signedIn) return [{ href: "/gallery", label: "Gallery" }];
  return [
    { href: "/dashboard", label: "Dashboard" },
    { href: "/my-submissions", label: "My submissions" },
    { href: "/gallery", label: "Gallery" },
    ...(isAdmin ? [{ href: "/admin", label: "Admin" }] : []),
  ];
}

/** Sticky top bar, after the Elicit.js docs' header. */
export function SiteNav(props: Props) {
  const { signedIn, userLabel } = props;
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const items = links(props);

  // Close the mobile menu whenever the route changes.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md supports-[backdrop-filter]:bg-background/75">
      <div className="mx-auto flex h-14 w-full max-w-7xl items-center gap-8 px-5 sm:px-8 lg:px-12">
        <Link
          href="/"
          className="shrink-0 text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="font-heading text-[1.05rem] font-semibold tracking-tight">SFU Project Hub</span>
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {items.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              aria-current={isActive(pathname, l.href) ? "page" : undefined}
              className={cn(
                "relative px-3 py-1.5 text-sm transition-colors",
                isActive(pathname, l.href)
                  ? "font-medium text-foreground after:absolute after:inset-x-3 after:-bottom-[0.6rem] after:h-[2px] after:bg-brand"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto hidden items-center gap-2 md:flex">
          {signedIn ? (
            <>
              <Link
                href="/account"
                className={cn(
                  "max-w-48 truncate px-3 py-1.5 text-sm transition-colors",
                  isActive(pathname, "/account") ? "text-foreground" : "text-muted-foreground hover:text-foreground",
                )}
              >
                {userLabel}
              </Link>
              <SignOutButton />
            </>
          ) : (
            <Link
              href="/"
              className="inline-flex h-8 items-center bg-primary px-3 text-[0.82rem] font-medium text-primary-foreground hover:bg-primary/88"
            >
              Sign in
            </Link>
          )}
        </div>

        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="ml-auto md:hidden"
          aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </Button>
      </div>

      {open && (
        <nav className="border-t border-border bg-background px-5 py-3 sm:px-8 md:hidden" aria-label="Main">
          <ul>
            {items.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={cn(
                    "block py-2.5 text-sm",
                    isActive(pathname, l.href) ? "font-medium text-foreground" : "text-muted-foreground",
                  )}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="mt-2 flex items-center justify-between border-t border-border pt-3">
              {signedIn ? (
                <>
                  <Link href="/account" className="truncate py-2 text-sm text-muted-foreground">
                    {userLabel}
                  </Link>
                  <SignOutButton />
                </>
              ) : (
                <Link href="/" className="py-2 text-sm font-medium text-foreground">
                  Sign in
                </Link>
              )}
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
