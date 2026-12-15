import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import {
  getClassesByIds,
  listAllClasses,
  listClassesOwnedBy,
  toLeanClassFull,
} from "@/lib/firestore/classes";
import type { ClassRecord } from "@/lib/firestore/classes";
import { listEnrollmentsForUser } from "@/lib/firestore/enrollments";
import { JoinForm } from "@/app/dashboard/join-form";
import { LeaveClassButton } from "@/app/dashboard/leave-class-button";
import { Plus } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState, ListRow, PageContainer, PageHeader, PageSection, Panel } from "@/components/page";
import { getViewAsUserId } from "@/lib/view-as";
import type { LeanClassFull, LeanEnrollment } from "@/lib/types/lean";

function isTeachingEnrollment(
  e: LeanEnrollment,
  cls: LeanClassFull,
  userId: string
): boolean {
  if (cls.ownerId === userId) return true;
  return e.role === "INSTRUCTOR" || e.role === "ASSISTANT";
}

function isStudentEnrollment(e: LeanEnrollment, cls: LeanClassFull, userId: string): boolean {
  if (cls.ownerId === userId) return false;
  return e.role === "STUDENT";
}

const ROLE_LABELS: Record<string, string> = {
  OWNER: "Owner",
  INSTRUCTOR: "Instructor",
  ASSISTANT: "Assistant",
  ADMIN: "Admin",
};

type TeachingRow = {
  key: string;
  cls: LeanClassFull;
  roleLabel: string;
  createdAt: number;
};

export default async function DashboardPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/");
  }
  if (!session.user.sfuId) {
    redirect("/onboarding/sfu-id");
  }

  const viewAsUserId = await getViewAsUserId(session.user.role);
  const effectiveUserId = viewAsUserId ?? session.user.id;
  const isAdmin = !viewAsUserId && session.user.role === "GLOBAL_ADMIN";

  // Fetch everything we need in parallel. For a global admin, we also pull
  // the full class list so every class is visible on their dashboard — this
  // is resilient to cases where the admin's current session identity differs
  // from the ownerId recorded on a class (e.g. CAS vs. Google sign-in
  // creates separate user documents for the same person).
  const [enrollmentsRaw, ownedRaw, allClassesRaw] = await Promise.all([
    listEnrollmentsForUser(effectiveUserId),
    listClassesOwnedBy(effectiveUserId),
    isAdmin ? listAllClasses() : Promise.resolve<ClassRecord[]>([]),
  ]);

  const enrollments: LeanEnrollment[] = enrollmentsRaw.map((e) => ({
    _id: e.id,
    classId: e.classId,
    userId: e.userId,
    role: e.role,
    createdAt: e.createdAt,
    studentCanEditSubmissions: e.studentCanEditSubmissions,
    studentCanDeleteSubmissions: e.studentCanDeleteSubmissions,
    studentCanChangeVisibility: e.studentCanChangeVisibility,
  }));

  // Union of all classes we need: owned + enrolled + (for admins) everything.
  const classRecordById = new Map<string, ClassRecord>();
  for (const c of ownedRaw) classRecordById.set(c.id, c);
  for (const c of allClassesRaw) classRecordById.set(c.id, c);
  const missingClassIds = enrollments
    .map((e) => e.classId)
    .filter((id) => !classRecordById.has(id));
  if (missingClassIds.length > 0) {
    const extra = await getClassesByIds(missingClassIds);
    for (const c of extra) classRecordById.set(c.id, c);
  }
  const byId = new Map<string, LeanClassFull>();
  for (const [id, rec] of classRecordById) byId.set(id, toLeanClassFull(rec));

  // Build the teaching list with a well-defined label precedence:
  // OWNER (class.ownerId === me) > INSTRUCTOR / ASSISTANT enrollment > ADMIN
  // (admin-only visibility on a class I have no direct relationship with).
  const teachingByClassId = new Map<string, TeachingRow>();

  const addRow = (cls: LeanClassFull, roleLabel: string, key: string) => {
    const rec = classRecordById.get(cls._id);
    teachingByClassId.set(cls._id, {
      key,
      cls,
      roleLabel,
      createdAt: rec ? rec.createdAt.getTime() : 0,
    });
  };

  for (const e of enrollments) {
    const c = byId.get(e.classId);
    if (!c) continue;
    if (!isTeachingEnrollment(e, c, effectiveUserId)) continue;
    const roleLabel = c.ownerId === effectiveUserId ? "OWNER" : e.role;
    addRow(c, roleLabel, e._id);
  }

  for (const rec of ownedRaw) {
    const c = byId.get(rec.id);
    if (!c) continue;
    const existing = teachingByClassId.get(c._id);
    if (existing) {
      existing.roleLabel = "OWNER";
    } else {
      addRow(c, "OWNER", `owner:${c._id}`);
    }
  }

  if (isAdmin) {
    for (const rec of allClassesRaw) {
      const c = byId.get(rec.id);
      if (!c) continue;
      if (teachingByClassId.has(c._id)) continue;
      addRow(c, "ADMIN", `admin:${c._id}`);
    }
  }

  const teaching = [...teachingByClassId.values()].sort(
    (a, b) => b.createdAt - a.createdAt,
  );

  // Students = enrollments where I'm not the owner and role === STUDENT.
  const learning: { e: LeanEnrollment; c: LeanClassFull }[] = [];
  for (const e of enrollments) {
    const c = byId.get(e.classId);
    if (!c) continue;
    if (isStudentEnrollment(e, c, effectiveUserId)) {
      learning.push({ e, c });
    }
  }

  const showTeaching = isAdmin || teaching.length > 0;
  const showStudent = learning.length > 0 || !showTeaching;

  return (
    <PageContainer>
      <PageHeader
        title={viewAsUserId ? "Student preview" : "Dashboard"}
        actions={
          isAdmin ? (
            <Link href="/classes/new" className={buttonVariants()}>
              <Plus aria-hidden />
              New class
            </Link>
          ) : undefined
        }
      />

      {showTeaching && (
        <PageSection
          first
          title="Teaching"
        >
          {teaching.length === 0 ? (
            <EmptyState
              title="No classes yet"
              action={
                isAdmin ? (
                  <Link href="/classes/new" className={buttonVariants()}>
                    Create a class
                  </Link>
                ) : undefined
              }
            />
          ) : (
            <Panel>
              <ul className="divide-y divide-border">
                {teaching.map(({ key, cls, roleLabel }) => (
                  <ListRow key={key}>
                    <Link href={`/classes/${cls._id}`} className="group min-w-0 flex-1 space-y-1.5">
                      <p className="font-heading text-[1.02rem] font-semibold text-foreground group-hover:text-link">
                        {cls.title}
                      </p>
                      <p className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                        <Badge variant="secondary">{ROLE_LABELS[roleLabel] ?? roleLabel}</Badge>
                        <span>
                          Code <span className="font-mono text-foreground">{cls.joinCode}</span>
                        </span>
                      </p>
                    </Link>
                    <div className="flex shrink-0 items-center gap-3">
                      <Link
                        href={`/classes/${cls._id}/projects`}
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        Projects
                      </Link>
                      <Link href={`/classes/${cls._id}`} className={buttonVariants({ size: "sm" })}>
                        Manage
                      </Link>
                    </div>
                  </ListRow>
                ))}
              </ul>
            </Panel>
          )}
        </PageSection>
      )}

      {showStudent && (
        <PageSection
          first={!showTeaching}
          title="Your classes"
        >
          {learning.length === 0 ? (
            <EmptyState title="No classes yet" />
          ) : (
            <Panel>
              <ul className="divide-y divide-border">
                {learning.map(({ e, c }) => (
                  <ListRow key={e._id}>
                    <Link href={`/classes/${c._id}`} className="group min-w-0 flex-1 space-y-1">
                      <p className="font-heading text-[1.02rem] font-semibold text-foreground group-hover:text-link">
                        {c.title}
                      </p>
                      {c.description && (
                        <p className="line-clamp-1 text-sm text-muted-foreground">{c.description}</p>
                      )}
                    </Link>
                    <div className="flex shrink-0 items-center gap-3">
                      <LeaveClassButton classId={c._id} />
                      <Link
                        href={`/classes/${c._id}/projects`}
                        className={buttonVariants({ variant: "outline", size: "sm" })}
                      >
                        Projects
                      </Link>
                      <Link
                        href={`/classes/${c._id}/submissions/new`}
                        className={buttonVariants({ size: "sm" })}
                      >
                        Submit
                      </Link>
                    </div>
                  </ListRow>
                ))}
              </ul>
            </Panel>
          )}
        </PageSection>
      )}

      <PageSection
        id="join"
        title="Join a class"
        className="scroll-mt-20"
      >
        <div className="max-w-xl">
          <JoinForm />
        </div>
      </PageSection>
    </PageContainer>
  );
}
