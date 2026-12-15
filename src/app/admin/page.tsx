import { redirect } from "next/navigation";
import Link from "next/link";
import { auth } from "@/auth";
import { listGlobalAdmins } from "@/lib/firestore/users";
import { findClassByJoinCode, listAllClasses } from "@/lib/firestore/classes";
import { listStudentEnrollmentsForClass } from "@/lib/firestore/enrollments";
import { countSubmissionsPerClass } from "@/lib/firestore/submissions";
import { listUsersByIds } from "@/lib/firestore/users";
import { getBootstrapAdminIds } from "@/lib/admin";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState, ListRow, PageContainer, PageHeader, PageSection, Panel } from "@/components/page";
import { RevokeAdminButton, GrantAdminForm } from "@/app/admin/admin-forms";
import { SeedControls } from "@/app/admin/seed-controls";
import { PermanentClassDeleteForm } from "@/app/admin/permanent-class-delete-form";

type AdminUser = { sfuId: string; name?: string; bootstrap: boolean };

const DEMO_JOIN_CODE = "DEMOCLASS";

export default async function AdminPage() {
  const session = await auth();
  if (session?.user?.role !== "GLOBAL_ADMIN") {
    redirect("/dashboard");
  }

  const bootstrapIds = getBootstrapAdminIds();
  const dbAdmins = await listGlobalAdmins();

  const seen = new Set<string>();
  const admins: AdminUser[] = [];
  for (const u of dbAdmins) {
    const id = u.sfuId?.toLowerCase();
    if (!id) continue;
    seen.add(id);
    admins.push({ sfuId: id, name: u.name, bootstrap: bootstrapIds.includes(id) });
  }
  for (const id of bootstrapIds) {
    if (!seen.has(id)) admins.push({ sfuId: id, bootstrap: true });
  }
  admins.sort((a, b) => a.sfuId.localeCompare(b.sfuId));

  type ExportClass = { _id: string; title: string; joinCode: string; submissionCount: number };
  const allClassRecords = await listAllClasses();
  allClassRecords.sort((a, b) => a.title.localeCompare(b.title));
  const countMap = await countSubmissionsPerClass();
  const exportClasses: ExportClass[] = allClassRecords.map((c) => ({
    _id: c.id,
    title: c.title,
    joinCode: c.joinCode,
    submissionCount: countMap.get(c.id) ?? 0,
  }));

  const demoClassRaw = await findClassByJoinCode(DEMO_JOIN_CODE);
  const demoClass = demoClassRaw
    ? { _id: demoClassRaw.id, title: demoClassRaw.title, joinCode: demoClassRaw.joinCode }
    : null;

  type DemoStudent = { _id: string; sfuId?: string; name?: string };
  let demoStudents: DemoStudent[] = [];
  if (demoClass) {
    const enrollments = await listStudentEnrollmentsForClass(demoClass._id);
    const userIds = enrollments.map((e) => e.userId);
    const users = await listUsersByIds(userIds);
    demoStudents = users.map((u) => ({ _id: u.id, sfuId: u.sfuId, name: u.name }));
    demoStudents.sort((a, b) => (a.sfuId ?? "").localeCompare(b.sfuId ?? ""));
  }

  const deleteClasses = exportClasses.map((c) => ({
    id: c._id,
    title: c.title,
    joinCode: c.joinCode,
    submissionCount: c.submissionCount,
  }));

  return (
    <PageContainer>
      <PageHeader
        back={{ href: "/dashboard", label: "Dashboard" }}
        title="Admin"
      />

      <PageSection
        first
        id="demo"
        title="Demo data"
      >
        {demoClass ? (
          <div className="flex flex-col gap-4 border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <div className="min-w-0 space-y-1.5">
              <p className="font-heading text-[1.02rem] font-semibold text-foreground">
                {demoClass.title}
              </p>
              <p className="text-xs text-muted-foreground">
                Join code{" "}
                <code className="font-mono font-medium text-foreground">{demoClass.joinCode}</code>
                <span className="mx-2 text-faint-foreground">·</span>
                Clear it from the danger zone below.
              </p>
            </div>
            <Link
              href={`/classes/${demoClass._id}`}
              className={buttonVariants({ variant: "outline", size: "sm" })}
            >
              Open class
            </Link>
          </div>
        ) : (
          <EmptyState title="No demo class" action={<SeedControls demoExists={false} />}>
            Creates a class with the join code{" "}
            <code className="font-mono text-foreground">{DEMO_JOIN_CODE}</code>, plus sample
            students, submissions, and comments.
          </EmptyState>
        )}
      </PageSection>

      {demoClass && demoStudents.length > 0 && (
        <PageSection
          id="preview"
          title="Student preview"
        >
          <Panel>
            <ul className="divide-y divide-border">
              {demoStudents.map((s) => (
                <ListRow key={s._id}>
                  <div className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-1">
                    <span className="font-mono text-sm font-medium text-foreground">{s.sfuId}</span>
                    {s.name && <span className="text-sm text-muted-foreground">{s.name}</span>}
                  </div>
                  <a
                    href={`/admin/preview?userId=${s._id}`}
                    className={buttonVariants({ variant: "outline", size: "sm" })}
                  >
                    Preview as
                  </a>
                </ListRow>
              ))}
            </ul>
          </Panel>
        </PageSection>
      )}

      <PageSection
        id="admins"
        title="Admins"
      >
        <div className="space-y-8">
          {admins.length === 0 ? (
            <EmptyState title="No admins found" />
          ) : (
            <Panel>
              <ul className="divide-y divide-border">
                {admins.map((a) => (
                  <ListRow key={a.sfuId}>
                    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                      <span className="font-mono text-sm font-medium text-foreground">{a.sfuId}</span>
                      {a.name && (
                        <span className="truncate text-sm text-muted-foreground">{a.name}</span>
                      )}
                      {a.bootstrap && (
                        <Badge variant="secondary" className="shrink-0">
                          bootstrap
                        </Badge>
                      )}
                    </div>
                    {!a.bootstrap && <RevokeAdminButton sfuId={a.sfuId} />}
                  </ListRow>
                ))}
              </ul>
            </Panel>
          )}

          <Panel
            title="Grant admin access"
          >
            <div className="p-6">
              <GrantAdminForm />
            </div>
          </Panel>
        </div>
      </PageSection>

      <PageSection
        id="danger"
        title={<span className="text-destructive">Danger zone</span>}
        description="These actions cannot be undone."
      >
        <div className="space-y-8">
          {demoClass && (
            <div className="border border-destructive-border bg-destructive-soft">
              <div className="flex flex-col gap-4 p-6 sm:flex-row sm:items-start sm:justify-between sm:gap-8">
                <div className="min-w-0 space-y-1">
                  <h3 className="text-[0.95rem] font-semibold text-foreground">Clear demo data</h3>
                </div>
                <div className="sm:max-w-sm">
                  <SeedControls demoExists />
                </div>
              </div>
            </div>
          )}

          <div className="border border-destructive-border bg-destructive-soft">
            <div className="border-b border-destructive-border px-6 py-4">
              <h3 className="text-[0.95rem] font-semibold text-foreground">
                Permanently delete a class
              </h3>
            </div>
            <div className="p-6">
              <PermanentClassDeleteForm classes={deleteClasses} />
            </div>
          </div>
        </div>
      </PageSection>
    </PageContainer>
  );
}
