import { db, hasDatabase } from './index';
import { badges, categories, challenges, learningPaths, users, userProgress } from './schema';
import { SEED_BADGES, SEED_CATEGORIES, SEED_CHALLENGES, SEED_PATHS } from '@/lib/seed-data';
import { hashPassword } from '@/lib/auth';
import { eq } from 'drizzle-orm';

async function main() {
  if (!hasDatabase || !db) {
    console.log('DATABASE_URL not configured. Skipping Neon seed (demo mode uses in-memory seed data).');
    return;
  }

  console.log('Seeding categories...');
  for (const cat of SEED_CATEGORIES) {
    await db.insert(categories).values(cat).onConflictDoNothing({ target: categories.slug });
  }

  console.log('Seeding learning paths...');
  for (const path of SEED_PATHS) {
    await db
      .insert(learningPaths)
      .values({
        slug: path.slug,
        titleEs: path.titleEs,
        titleEn: path.titleEn,
        descriptionEs: path.descriptionEs,
        descriptionEn: path.descriptionEn,
        orderIndex: path.orderIndex,
      })
      .onConflictDoNothing({ target: learningPaths.slug });
  }

  console.log('Seeding badges...');
  for (const badge of SEED_BADGES) {
    await db.insert(badges).values(badge).onConflictDoNothing({ target: badges.slug });
  }

  console.log('Seeding bilingual challenges...');
  for (const ch of SEED_CHALLENGES) {
    await db
      .insert(challenges)
      .values({
        externalId: ch.externalId,
        categorySlug: ch.categorySlug,
        mode: ch.mode,
        difficulty: ch.difficulty,
        status: ch.status,
        promptEs: ch.promptEs,
        promptEn: ch.promptEn,
        optionsEs: ch.optionsEs,
        optionsEn: ch.optionsEn,
        answerKey: ch.answerKey,
        cluesEs: ch.cluesEs,
        cluesEn: ch.cluesEn,
        explanationEs: ch.explanationEs,
        explanationEn: ch.explanationEn,
        bibleRef: ch.bibleRef,
        xpReward: ch.xpReward,
      })
      .onConflictDoNothing({ target: challenges.externalId });
  }

  // Ensure an optional demo admin exists only if explicitly provided via env
  const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@sabiduriabiblica.local';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'AdminBiblia2026!';
  const existingAdmin = await db.select().from(users).where(eq(users.email, adminEmail)).limit(1);

  if (existingAdmin.length === 0) {
    const [created] = await db
      .insert(users)
      .values({
        email: adminEmail,
        passwordHash: await hashPassword(adminPassword),
        alias: 'EditorBíblico',
        avatar: 'scroll',
        role: 'ADMIN',
        preferredLang: 'es',
      })
      .returning();
    if (created) {
      await db.insert(userProgress).values({ userId: created.id }).onConflictDoNothing();
    }
  }

  console.log('Seed completed successfully.');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
