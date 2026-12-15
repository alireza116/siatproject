import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { getUserById } from "@/lib/firestore/users";
import { pseudonym } from "@/lib/identity";
import { DisplayNameForm } from "./display-name-form";
import { PageContainer, PageHeader, PageSection, Panel } from "@/components/page";

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/");
  }

  const user = await getUserById(session.user.id);
  const displayName = user?.displayName?.trim() ?? "";
  // What classmates and gallery visitors see: the display name, or a generated name.
  const generated = pseudonym(user?.sfuId ?? session.user.sfuId ?? session.user.id);
  const preview = displayName || generated;

  return (
    <PageContainer width="narrow">
      <PageHeader
        back={{ href: "/dashboard", label: "Dashboard" }}
        title="Account"
      />

      <PageSection first title="Profile">
        <Panel>
          <dl className="divide-y divide-border">
            {session.user.sfuId && (
              <div className="space-y-1.5 px-5 py-5">
                <dt className="text-xs font-semibold tracking-[0.08em] text-faint-foreground uppercase">
                  SFU computing ID
                </dt>
                <dd className="font-mono text-sm font-medium text-foreground">{session.user.sfuId}</dd>
              </div>
            )}
            <div className="space-y-1.5 px-5 py-5">
              <dt className="text-xs font-semibold tracking-[0.08em] text-faint-foreground uppercase">
                Shown as
              </dt>
              <dd className="text-sm font-medium text-foreground">{preview}</dd>
              {!displayName && <dd className="text-xs text-muted-foreground">Generated name</dd>}
            </div>
          </dl>
        </Panel>
      </PageSection>

      <PageSection title="Display name">
        <DisplayNameForm initialDisplayName={displayName} />
      </PageSection>
    </PageContainer>
  );
}
