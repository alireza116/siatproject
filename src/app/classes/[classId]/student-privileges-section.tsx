import { listStudentEnrollmentsForClass } from "@/lib/firestore/enrollments";
import { listUsersByIds } from "@/lib/firestore/users";
import { appDisplayLabelFromRecord } from "@/lib/display-name";
import { EmptyState } from "@/components/page";
import { StudentPrivilegesManager } from "./student-privileges-manager";

export async function StudentPrivilegesSection({ classId }: { classId: string }) {
  const enrollments = await listStudentEnrollmentsForClass(classId);

  if (enrollments.length === 0) {
    return (
      <EmptyState title="No students yet" />
    );
  }

  const userIds = enrollments.map((e) => e.userId);
  const users = await listUsersByIds(userIds);
  const userMap = new Map(users.map((u) => [u.id, u]));

  const rows = enrollments.map((e) => {
    const u = userMap.get(e.userId);
    const shown = u ? appDisplayLabelFromRecord(u) : e.userId;
    const label = u?.sfuId && shown !== u.sfuId ? `${u.sfuId} — ${shown}` : shown;
    return {
      userId: e.userId,
      label,
      studentCanEditSubmissions: e.studentCanEditSubmissions === true,
      studentCanDeleteSubmissions: e.studentCanDeleteSubmissions === true,
      studentCanChangeVisibility: e.studentCanChangeVisibility === true,
    };
  });

  return <StudentPrivilegesManager classId={classId} rows={rows} />;
}
