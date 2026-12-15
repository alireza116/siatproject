import { createHmac } from "node:crypto";
import { findUsersBySfuIds, type UserRecord } from "@/lib/firestore/users";

/**
 * How people are named in the UI.
 *
 * SFU IDs are only ever shown to class managers (instructors, assistants,
 * admins) and to the person themself. Everyone else sees the person's chosen
 * display name, or a generated name like "Curious Otter" (in the style of
 * Google Drive's anonymous animals).
 *
 * Generated names are derived, not stored: an HMAC of the person's SFU ID, so
 * the same person gets the same name on every page and visit, existing data
 * needs no migration, and the name can't be reversed into the ID without the
 * server secret. Set PSEUDONYM_SECRET to keep names stable if AUTH_SECRET is
 * ever rotated.
 */

const ADJECTIVES = [
  "Amber", "Bold", "Brave", "Bright", "Calm", "Clever", "Cosmic", "Crimson", "Curious", "Daring",
  "Dapper", "Eager", "Electric", "Fancy", "Fearless", "Gentle", "Golden", "Happy", "Hidden", "Humble",
  "Indigo", "Jolly", "Keen", "Kind", "Lively", "Lucky", "Lunar", "Mellow", "Merry", "Mighty",
  "Misty", "Nimble", "Noble", "Odd", "Patient", "Plucky", "Polite", "Proud", "Quick", "Quiet",
  "Rapid", "Rustic", "Scarlet", "Silver", "Sly", "Smooth", "Snowy", "Solar", "Spry", "Steady",
  "Stellar", "Sunny", "Swift", "Teal", "Thoughtful", "Tidy", "Vivid", "Wandering", "Witty", "Zesty",
];

const ANIMALS = [
  "Aardvark", "Albatross", "Alpaca", "Axolotl", "Badger", "Beaver", "Bison", "Capybara", "Caribou", "Chameleon",
  "Cheetah", "Chinchilla", "Cormorant", "Coyote", "Crane", "Dingo", "Dolphin", "Dormouse", "Elk", "Falcon",
  "Ferret", "Flamingo", "Fox", "Gazelle", "Gecko", "Giraffe", "Hedgehog", "Heron", "Hippo", "Ibex",
  "Iguana", "Jackal", "Jaguar", "Kangaroo", "Kiwi", "Koala", "Lemur", "Leopard", "Llama", "Lynx",
  "Manatee", "Marmot", "Meerkat", "Mink", "Moose", "Narwhal", "Ocelot", "Octopus", "Orca", "Otter",
  "Owl", "Panda", "Pangolin", "Pelican", "Penguin", "Platypus", "Puffin", "Quail", "Quokka", "Raccoon",
  "Raven", "Salamander", "Seal", "Sloth", "Squirrel", "Stoat", "Tapir", "Tortoise", "Toucan", "Walrus",
  "Wolverine", "Wombat", "Yak", "Zebra",
];

function pseudonymSecret(): string {
  return process.env.PSEUDONYM_SECRET?.trim() || process.env.AUTH_SECRET?.trim() || "sfu-project-hub";
}

/** A stable generated name for a person, keyed by SFU ID (or user id when there is none). */
export function pseudonym(key: string): string {
  const digest = createHmac("sha256", pseudonymSecret()).update(key.trim().toLowerCase()).digest();
  const a = digest.readUInt32BE(0) % ADJECTIVES.length;
  const b = digest.readUInt32BE(4) % ANIMALS.length;
  return `${ADJECTIVES[a]} ${ANIMALS[b]}`;
}

/**
 * public:  visitors to the public gallery.
 * member:  signed-in classmates.
 * manager: instructors, assistants and admins of the class (may see SFU IDs).
 */
export type Audience = "public" | "member" | "manager";

export type Person = {
  sfuId?: string | null;
  userId?: string | null;
  displayName?: string | null;
};

export type LabelOptions = {
  /** Public pages only: the class's "show display names" setting. Defaults to true. */
  showDisplayNames?: boolean;
};

/** The one label to show for a person to a given audience. Never an SFU ID unless audience is manager. */
export function personLabel(p: Person, audience: Audience, opts: LabelOptions = {}): string {
  const display = p.displayName?.trim();
  const sfuId = p.sfuId?.trim();
  const key = sfuId || p.userId?.trim() || "";

  if (audience === "manager") {
    if (display && sfuId && display.toLowerCase() !== sfuId.toLowerCase()) return `${display} (${sfuId})`;
    return display || sfuId || (key ? pseudonym(key) : "Student");
  }

  // A display name that is just the person's SFU ID would leak it: ignore it.
  const realDisplay = display && (!sfuId || display.toLowerCase() !== sfuId.toLowerCase()) ? display : "";
  const showDisplay = audience === "member" || opts.showDisplayNames !== false;
  if (showDisplay && realDisplay) return realDisplay;
  return key ? pseudonym(key) : "Anonymous";
}

export function personLabelFromUser(u: UserRecord, audience: Audience, opts?: LabelOptions): string {
  return personLabel({ sfuId: u.sfuId, userId: u.id, displayName: u.displayName }, audience, opts);
}

type AuthoredSubmission = { authorSfuIds?: string[] | null };

/**
 * One "A, B, C" line per submission, resolved against live user records so a
 * display name set after submitting is picked up. Stored `authorNames` are
 * snapshots that may contain SFU IDs, so they are never used for display.
 */
export async function authorLinesFor<T extends AuthoredSubmission>(
  subs: T[],
  audience: Audience,
  opts?: LabelOptions,
): Promise<string[]> {
  // Server-only (node:crypto). Stored co-author IDs may keep the case they were typed in.
  const ids = [
    ...new Set(
      subs.flatMap((s) =>
        (s.authorSfuIds ?? []).flatMap((x) => [x.trim(), x.trim().toLowerCase()]).filter(Boolean),
      ),
    ),
  ];
  const users = ids.length > 0 ? await findUsersBySfuIds(ids) : [];
  const bySfu = new Map(users.filter((u) => u.sfuId).map((u) => [u.sfuId!.toLowerCase(), u]));
  return subs.map((s) =>
    (s.authorSfuIds ?? [])
      .map((x) => x.trim())
      .filter(Boolean)
      .map((sfuId) => {
        const u = bySfu.get(sfuId.toLowerCase());
        return personLabel({ sfuId, userId: u?.id, displayName: u?.displayName }, audience, opts);
      })
      .join(", "),
  );
}
