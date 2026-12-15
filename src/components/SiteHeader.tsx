import { auth } from "@/auth";
import { SiteNav } from "@/components/SiteNav";
import { appDisplayLabel } from "@/lib/display-name";

/** Server half of the site chrome: reads the session, hands plain data to SiteNav. */
export async function SiteHeader() {
  const session = await auth();
  const user = session?.user;
  const signedIn = !!user?.id;

  return (
    <SiteNav
      signedIn={signedIn}
      isAdmin={user?.role === "GLOBAL_ADMIN"}
      userLabel={
        signedIn
          ? appDisplayLabel({ displayName: user?.displayName, sfuId: user?.sfuId, name: user?.name })
          : null
      }
    />
  );
}
