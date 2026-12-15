import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { auth } from "@/auth";
import { SignInCas } from "@/components/SignInCas";
import { SignInGoogle } from "@/components/SignInGoogle";
import { PageContainer } from "@/components/page";
import { Alert, AlertDescription } from "@/components/ui/alert";

const SIGN_IN_ERROR_MESSAGES: Record<string, string> = {
  firestore_not_ready:
    "Firestore is not available for this Firebase project. In Firebase Console, open Firestore and create a database (any mode). Confirm your service account JSON matches that same project, then try again.",
};


export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const session = await auth();
  if (session?.user?.id) {
    if (!session.user.sfuId) {
      redirect("/onboarding/sfu-id");
    }
    redirect("/dashboard");
  }

  const sp = await searchParams;
  const enableCas = process.env.ENABLE_CAS === "true";
  const enableGoogle = process.env.ENABLE_GOOGLE === "true";
  const googleConfigured =
    Boolean(process.env.AUTH_GOOGLE_ID?.trim()) && Boolean(process.env.AUTH_GOOGLE_SECRET?.trim());

  return (
    <PageContainer width="narrow" className="flex min-h-[80svh] max-w-md flex-col justify-center">
      <div className="space-y-10">
        <div className="space-y-3">
          <h1 className="text-[2rem] leading-tight font-semibold tracking-[-0.02em]">SFU Project Hub</h1>
          <p className="text-muted-foreground">Submit projects and review your classmates&apos; work.</p>
        </div>

        {sp.error && (
          <Alert variant="destructive">
            <AlertDescription>
              {SIGN_IN_ERROR_MESSAGES[sp.error] ?? decodeURIComponent(sp.error)}
            </AlertDescription>
          </Alert>
        )}

        <div className="space-y-3">
          {enableCas && <SignInCas />}
          {enableGoogle && googleConfigured && <SignInGoogle callbackUrl="/dashboard" />}
          {enableGoogle && !googleConfigured && (
            <Alert>
              <AlertDescription>
                Google sign-in is enabled but <code className="inline">AUTH_GOOGLE_ID</code> or{" "}
                <code className="inline">AUTH_GOOGLE_SECRET</code> is missing.
              </AlertDescription>
            </Alert>
          )}
          {!enableCas && !enableGoogle && (
            <Alert>
              <AlertDescription>
                No sign-in method is enabled. Set <code className="inline">ENABLE_CAS=true</code>.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <Link href="/gallery" className="prose-link inline-flex items-center gap-1.5 text-sm">
          Public gallery
          <ArrowRight className="size-3.5" aria-hidden />
        </Link>
      </div>
    </PageContainer>
  );
}
