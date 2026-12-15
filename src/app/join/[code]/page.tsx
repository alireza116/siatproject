import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { findClassByJoinCode } from "@/lib/firestore/classes";
import { getEnrollment } from "@/lib/firestore/enrollments";
import { joinPath, parseJoinCode } from "@/lib/join-link";
import { PageContainer } from "@/components/page";
import { SignInCas } from "@/components/SignInCas";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { JoinNowButton } from "./join-now-button";

export const dynamic = "force-dynamic";

function JoinFrame({ children }: { children: React.ReactNode }) {
  return (
    <PageContainer width="narrow" className="flex min-h-[80svh] max-w-lg flex-col justify-center">
      <div className="border border-border bg-card">
        <div className="section-rule" />
        <div className="space-y-8 px-6 py-8 sm:px-8 sm:py-10">{children}</div>
      </div>
    </PageContainer>
  );
}

export default async function JoinClassPage({ params }: { params: Promise<{ code: string }> }) {
  const { code: rawCode } = await params;
  const joinCode = parseJoinCode(decodeURIComponent(rawCode));
  const cls = joinCode ? await findClassByJoinCode(joinCode) : null;

  if (!joinCode || !cls) {
    return (
      <JoinFrame>
        <h1 className="text-2xl font-semibold tracking-tight">Class not found</h1>
        <Link href="/dashboard#join" className={cn(buttonVariants({ variant: "outline", size: "lg" }), "w-full")}>
          Enter a join code
        </Link>
      </JoinFrame>
    );
  }

  const here = joinPath(joinCode);
  const session = await auth();
  const user = session?.user;

  if (user?.id && !user.sfuId) {
    redirect(`/onboarding/sfu-id?next=${encodeURIComponent(here)}`);
  }

  const heading = (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">Join class</p>
      <h1 className="text-[1.75rem] leading-tight font-semibold tracking-tight">{cls.title}</h1>
      {cls.description && <p className="leading-relaxed text-muted-foreground">{cls.description}</p>}
    </div>
  );

  if (!user?.id) {
    const casEnabled = process.env.ENABLE_CAS === "true";
    return (
      <JoinFrame>
        {heading}
        <div className="space-y-4 border-t border-border pt-8">
          {casEnabled ? (
            <SignInCas next={here} />
          ) : (
            <Alert>
              <AlertDescription>
                SFU sign-in is not enabled on this server. Set <code className="inline">ENABLE_CAS=true</code>.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </JoinFrame>
    );
  }

  const enrollment = await getEnrollment(cls.id, user.id);
  if (enrollment || cls.ownerId === user.id) {
    return (
      <JoinFrame>
        {heading}
        <div className="space-y-4 border-t border-border pt-8">
          <p className="text-sm text-muted-foreground">You&apos;re already in this class.</p>
          <Link href={`/classes/${cls.id}`} className={cn(buttonVariants({ size: "lg" }), "w-full")}>
            Open class
          </Link>
        </div>
      </JoinFrame>
    );
  }

  return (
    <JoinFrame>
      {heading}
      <div className="space-y-4 border-t border-border pt-8">
        <p className="text-sm text-muted-foreground">
          Signed in as <span className="font-mono text-foreground">{user.sfuId}</span>.
        </p>
        <JoinNowButton joinCode={joinCode} classTitle={cls.title} />
      </div>
    </JoinFrame>
  );
}
