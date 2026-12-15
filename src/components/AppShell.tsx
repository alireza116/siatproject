"use client";

import { usePathname } from "next/navigation";

type Props = {
  children: React.ReactNode;
  /** Server-rendered top navbar. Omitted on /embed/* routes. */
  nav: React.ReactNode;
  /** Server-rendered banner under the navbar (admin "view as" preview). */
  banner?: React.ReactNode;
};

export function AppShell({ children, nav, banner }: Props) {
  const pathname = usePathname();
  const embed = pathname?.startsWith("/embed/") ?? false;

  if (embed) {
    return <main className="min-h-0 flex-1 bg-background">{children}</main>;
  }

  return (
    <div className="flex min-h-svh flex-col">
      {nav}
      {banner}
      <main className="min-w-0 flex-1">{children}</main>
    </div>
  );
}
