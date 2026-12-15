import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { CreateClassForm } from "./create-class-form";
import { PageContainer, PageHeader } from "@/components/page";

export default async function NewClassPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/");
  }
  if (!session.user.sfuId) {
    redirect("/onboarding/sfu-id");
  }
  if (session.user.role !== "GLOBAL_ADMIN") {
    redirect("/dashboard");
  }

  return (
    <PageContainer width="narrow">
      <PageHeader
        back={{ href: "/dashboard", label: "Dashboard" }}
        title="New class"
      />
      <CreateClassForm />
    </PageContainer>
  );
}
