import Link from "next/link";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

export function SignInCas({ next, label = "Sign in with SFU" }: { next?: string; label?: string }) {
  const href = next ? `/api/auth/cas/login?next=${encodeURIComponent(next)}` : "/api/auth/cas/login";
  return (
    <Link prefetch={false} href={href} className={cn(buttonVariants({ size: "lg" }), "w-full")}>
      {label}
    </Link>
  );
}
