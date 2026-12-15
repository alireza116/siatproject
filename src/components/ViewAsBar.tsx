import { cookies } from "next/headers";
import { auth } from "@/auth";
import { VIEW_AS_COOKIE } from "@/lib/view-as";
import { getUserById } from "@/lib/firestore/users";

export async function ViewAsBar() {
  const session = await auth();
  if (session?.user?.role !== "GLOBAL_ADMIN") return null;

  const store = await cookies();
  const viewAsUserId = store.get(VIEW_AS_COOKIE)?.value;
  if (!viewAsUserId) return null;

  const student = await getUserById(viewAsUserId);
  const label = student?.sfuId ?? student?.name ?? viewAsUserId;

  return (
    <div className="flex items-center justify-between gap-4 border-b border-warning/30 bg-warning-soft px-5 py-2.5 text-sm sm:px-8 lg:px-12">
      <span className="text-foreground">
        Previewing as <strong className="font-mono font-semibold">{label}</strong>. This is a read-only student
        view.
      </span>
      <a
        href="/admin/preview-exit"
        className="shrink-0 border border-warning/40 px-3 py-1 text-xs font-medium text-foreground hover:bg-background"
      >
        Exit preview
      </a>
    </div>
  );
}
