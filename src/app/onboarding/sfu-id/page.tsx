import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { PageContainer, PageHeader } from "@/components/page";
import { safeNextPath } from "@/lib/join-link";
import { SfuIdForm } from "./sfu-id-form";

export default async function OnboardingSfuPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const session = await auth();
  const next = safeNextPath((await searchParams).next);
  if (!session?.user?.id) {
    redirect("/");
  }
  if (session.user.sfuId) {
    redirect(next ?? "/dashboard");
  }
  return (
    <PageContainer width="narrow" className="max-w-lg">
      <PageHeader
        title="Add your SFU ID"
      />
      <SfuIdForm next={next} />
    </PageContainer>
  );
}
