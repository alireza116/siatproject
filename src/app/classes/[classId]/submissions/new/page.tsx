import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { auth } from "@/auth";
import { canAccessClassOrGlobalAdmin, getStudentSubmissionPrivileges, isClassAppManager } from "@/lib/class-access";
import { getClassById, toLeanClassFull } from "@/lib/firestore/classes";
import { SubmissionForm } from "@/components/SubmissionForm";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, PageContainer, PageHeader } from "@/components/page";
import { getViewAsUserId } from "@/lib/view-as";

export default async function NewSubmissionPage({
  params,
}: {
  params: Promise<{ classId: string }>;
}) {
  const { classId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/");
  if (!session.user.sfuId) redirect("/onboarding/sfu-id");

  const viewAsUserId = await getViewAsUserId(session.user.role);
  const effectiveUserId = viewAsUserId ?? session.user.id;

  const clsRaw = await getClassById(classId);
  if (!clsRaw) notFound();
  const cls = toLeanClassFull(clsRaw);

  const allowed = await canAccessClassOrGlobalAdmin(effectiveUserId, classId, {
    isGlobalAdmin: !viewAsUserId && session.user.role === "GLOBAL_ADMIN",
  });
  if (!allowed) {
    return (
      <PageContainer width="narrow">
        <EmptyState
          title="You are not enrolled in this class."
          action={
            <Link href="/dashboard" className={buttonVariants({ variant: "outline" })}>
              Dashboard
            </Link>
          }
        />
      </PageContainer>
    );
  }

  const classManager =
    !viewAsUserId &&
    (await isClassAppManager(session.user.id, classId, {
      globalRole: session.user.role,
      viewAsActive: false,
    }));
  const priv = await getStudentSubmissionPrivileges(effectiveUserId, classId);
  const showVisibility = classManager || priv.canChangeVisibility;

  return (
    <PageContainer width="narrow">
      <PageHeader
        back={{ href: `/classes/${classId}`, label: cls.title }}
        eyebrow={cls.title}
        title="New submission"
      />
      <SubmissionForm mode="create" classId={classId} showVisibility={showVisibility} />
    </PageContainer>
  );
}
