import { getAuth, isAuthConfigured } from "@/lib/auth/server";
import { database } from "@/lib/db";

export type GymRole = "member" | "trainer" | "manager" | "cleaner" | "owner";
export type GymUser = {
  id: number;
  auth_user_id: string;
  email: string;
  full_name: string;
  phone: string;
  gender: "" | "women" | "men";
  role: GymRole;
  fitness_id: string;
};

export async function currentGymUser() {
  if (!isAuthConfigured() || !process.env.DATABASE_URL) return null;
  const { data } = await getAuth().getSession();
  const user = data?.user;
  if (!user) return null;

  const isVerified = Boolean((user as typeof user & { emailVerified?: boolean }).emailVerified);
  const configuredOwnerEmail = process.env.OWNER_EMAIL?.trim().toLowerCase();
  const isOwner = Boolean(isVerified && configuredOwnerEmail && user.email.toLowerCase() === configuredOwnerEmail);
  const sql = database();
  const rows = await sql`
    INSERT INTO gym_users (auth_user_id, email, full_name, role)
    VALUES (${user.id}, ${user.email.toLowerCase()}, ${user.name || ""}, ${isOwner ? "owner" : "member"})
    ON CONFLICT (auth_user_id) DO UPDATE SET
      email = EXCLUDED.email,
      full_name = CASE WHEN EXCLUDED.full_name <> '' THEN EXCLUDED.full_name ELSE gym_users.full_name END,
      role = CASE
        WHEN ${isOwner} THEN 'owner'
        WHEN gym_users.role = 'owner' THEN 'member'
        ELSE gym_users.role
      END,
      updated_at = now()
    RETURNING id, auth_user_id, email, full_name, phone, gender, role, fitness_id
  `;
  return (rows[0] as GymUser | undefined) ?? null;
}

export function hasRole(user: GymUser | null, allowed: GymRole[]) {
  return Boolean(user && allowed.includes(user.role));
}
