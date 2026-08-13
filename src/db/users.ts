import { db } from './index.ts';
import { users, profiles } from './schema.ts';
import { eq } from 'drizzle-orm';

export async function getOrCreateUser(uid: string, email: string, displayName?: string, photoURL?: string) {
  const result = await db.insert(users)
    .values({
      uid,
      email,
      displayName,
      photoURL,
    })
    .onConflictDoUpdate({
      target: users.uid,
      set: {
        email,
        displayName,
        photoURL,
        updatedAt: new Date(),
      },
    })
    .returning();

  const user = result[0];

  // Ensure profile exists
  const profileResult = await db.select().from(profiles).where(eq(profiles.userId, user.id));
  if (profileResult.length === 0) {
    await db.insert(profiles).values({
      userId: user.id,
    });
  }

  return user;
}

export async function getUserById(id: number) {
  const result = await db.select().from(users).where(eq(users.id, id));
  return result[0];
}

export async function getUserByUid(uid: string) {
  const result = await db.select().from(users).where(eq(users.uid, uid));
  return result[0];
}
