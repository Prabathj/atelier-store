// Changes a user's role: npm run auth:set-role -- person@example.com admin

import { eq } from "drizzle-orm";

import { db } from "@/db";
import { userRoles, users } from "@/db/schema";

const ALLOW_UNVERIFIED = "--allow-unverified";

async function setRole() {
  const args = process.argv.slice(2);
  const [email, roleName] = args.filter((arg) => arg !== ALLOW_UNVERIFIED);
  const role = userRoles.find((name) => name === roleName);
  if (!email || !role) {
    throw new Error(
      `Usage: npm run auth:set-role -- <email> <${userRoles.join("|")}> [${ALLOW_UNVERIFIED}]`,
    );
  }

  // Better Auth stores emails in lower case.
  const user = await db.query.users.findFirst({ where: eq(users.email, email.toLowerCase()) });
  if (!user) throw new Error(`No user has the email ${email}.`);

  if (role === "admin" && !user.emailVerified && !args.includes(ALLOW_UNVERIFIED)) {
    throw new Error(
      `${user.email} is not verified, so anyone could have signed up with it.\n` +
        `Name: ${user.name}. Signed up: ${user.createdAt.toISOString()}.\n` +
        `If the owner confirms this is their account, run the command again with ${ALLOW_UNVERIFIED}.`,
    );
  }

  await db.update(users).set({ role }).where(eq(users.id, user.id));
  console.log(`${user.email} is now ${role}.`);
}

setRole().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
