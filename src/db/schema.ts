import {
  pgTable,
  serial,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
  uniqueIndex,
  pgEnum,
} from 'drizzle-orm/pg-core';

export const userRoleEnum = pgEnum('user_role', ['ADMIN', 'TEACHER', 'PLAYER']);
export const difficultyEnum = pgEnum('difficulty', ['BEGINNER', 'INTERMEDIATE', 'ADVANCED']);
export const gameModeEnum = pgEnum('game_mode', [
  'TRIVIA',
  'VERSE_FILL',
  'GUESS_CLUES',
  'TIMELINE',
  'MEMORY',
  'TRUE_FALSE',
]);
export const challengeStatusEnum = pgEnum('challenge_status', ['DRAFT', 'PUBLISHED', 'ARCHIVED']);
export const sessionStatusEnum = pgEnum('session_status', ['IN_PROGRESS', 'COMPLETED', 'ABANDONED']);

export const users = pgTable(
  'users',
  {
    id: serial('id').primaryKey(),
    email: text('email').notNull(),
    passwordHash: text('password_hash').notNull(),
    alias: text('alias').notNull(),
    avatar: text('avatar').notNull().default('dove'),
    role: userRoleEnum('role').notNull().default('PLAYER'),
    preferredLang: text('preferred_lang').notNull().default('es'),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('users_email_idx').on(table.email)]
);

export const categories = pgTable(
  'categories',
  {
    id: serial('id').primaryKey(),
    slug: text('slug').notNull(),
    nameEs: text('name_es').notNull(),
    nameEn: text('name_en').notNull(),
    descriptionEs: text('description_es').notNull(),
    descriptionEn: text('description_en').notNull(),
    testament: text('testament').notNull(), // OLD, NEW, BOTH
    icon: text('icon').notNull().default('book'),
    color: text('color').notNull().default('indigo'),
    orderIndex: integer('order_index').notNull().default(0),
  },
  (table) => [uniqueIndex('categories_slug_idx').on(table.slug)]
);

export const learningPaths = pgTable('learning_paths', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  titleEs: text('title_es').notNull(),
  titleEn: text('title_en').notNull(),
  descriptionEs: text('description_es').notNull(),
  descriptionEn: text('description_en').notNull(),
  orderIndex: integer('order_index').notNull().default(0),
});

export const challenges = pgTable(
  'challenges',
  {
    id: serial('id').primaryKey(),
    externalId: text('external_id').notNull().unique(),
    categorySlug: text('category_slug').notNull(),
    mode: gameModeEnum('mode').notNull(),
    difficulty: difficultyEnum('difficulty').notNull(),
    status: challengeStatusEnum('status').notNull().default('PUBLISHED'),
    promptEs: text('prompt_es').notNull(),
    promptEn: text('prompt_en').notNull(),
    optionsEs: jsonb('options_es').$type<string[]>().notNull().default([]),
    optionsEn: jsonb('options_en').$type<string[]>().notNull().default([]),
    // Stored server-side ONLY; never returned to client before answering
    answerKey: jsonb('answer_key').$type<string | number | number[] | Record<string, string>>().notNull(),
    cluesEs: jsonb('clues_es').$type<string[]>().notNull().default([]),
    cluesEn: jsonb('clues_en').$type<string[]>().notNull().default([]),
    explanationEs: text('explanation_es').notNull(),
    explanationEn: text('explanation_en').notNull(),
    bibleRef: text('bible_ref').notNull(),
    xpReward: integer('xp_reward').notNull().default(20),
    createdBy: integer('created_by').references(() => users.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at').defaultNow().notNull(),
    updatedAt: timestamp('updated_at').defaultNow().notNull(),
  },
  (table) => [
    index('challenges_filter_idx').on(table.categorySlug, table.mode, table.difficulty, table.status),
  ]
);

export const gameSessions = pgTable(
  'game_sessions',
  {
    id: text('id').primaryKey(),
    userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
    mode: gameModeEnum('mode').notNull(),
    categorySlug: text('category_slug'),
    difficulty: difficultyEnum('difficulty').notNull(),
    practiceMode: boolean('practice_mode').notNull().default(false),
    status: sessionStatusEnum('status').notNull().default('IN_PROGRESS'),
    score: integer('score').notNull().default(0),
    xpEarned: integer('xp_earned').notNull().default(0),
    correctCount: integer('correct_count').notNull().default(0),
    totalQuestions: integer('total_questions').notNull().default(0),
    heartsLeft: integer('hearts_left').notNull().default(3),
    challengeIds: jsonb('challenge_ids').$type<string[]>().notNull().default([]),
    startedAt: timestamp('started_at').defaultNow().notNull(),
    completedAt: timestamp('completed_at'),
  },
  (table) => [index('game_sessions_user_idx').on(table.userId, table.startedAt)]
);

export const sessionAnswers = pgTable(
  'session_answers',
  {
    id: serial('id').primaryKey(),
    sessionId: text('session_id')
      .notNull()
      .references(() => gameSessions.id, { onDelete: 'cascade' }),
    challengeExternalId: text('challenge_external_id').notNull(),
    submittedAnswer: jsonb('submitted_answer').notNull(),
    isCorrect: boolean('is_correct').notNull(),
    xpAwarded: integer('xp_awarded').notNull().default(0),
    answeredAt: timestamp('answered_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('session_answer_unique_idx').on(table.sessionId, table.challengeExternalId)]
);

export const userProgress = pgTable('user_progress', {
  userId: integer('user_id')
    .primaryKey()
    .references(() => users.id, { onDelete: 'cascade' }),
  xp: integer('xp').notNull().default(0),
  level: integer('level').notNull().default(1),
  streakDays: integer('streak_days').notNull().default(0),
  totalCorrect: integer('total_correct').notNull().default(0),
  totalPlayed: integer('total_played').notNull().default(0),
  lastPlayedDate: text('last_played_date'),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const badges = pgTable('badges', {
  id: serial('id').primaryKey(),
  slug: text('slug').notNull().unique(),
  nameEs: text('name_es').notNull(),
  nameEn: text('name_en').notNull(),
  descriptionEs: text('description_es').notNull(),
  descriptionEn: text('description_en').notNull(),
  icon: text('icon').notNull().default('award'),
  minXp: integer('min_xp').notNull().default(0),
});

export const userBadges = pgTable(
  'user_badges',
  {
    id: serial('id').primaryKey(),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    badgeSlug: text('badge_slug').notNull(),
    unlockedAt: timestamp('unlocked_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('user_badges_unique_idx').on(table.userId, table.badgeSlug)]
);

export const groups = pgTable('groups', {
  id: serial('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull().default(''),
  inviteCode: text('invite_code').notNull().unique(),
  teacherId: integer('teacher_id')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const groupMembers = pgTable(
  'group_members',
  {
    id: serial('id').primaryKey(),
    groupId: integer('group_id')
      .notNull()
      .references(() => groups.id, { onDelete: 'cascade' }),
    userId: integer('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    joinedAt: timestamp('joined_at').defaultNow().notNull(),
  },
  (table) => [uniqueIndex('group_members_unique_idx').on(table.groupId, table.userId)]
);

export const auditLogs = pgTable('audit_logs', {
  id: serial('id').primaryKey(),
  actorId: integer('actor_id').references(() => users.id, { onDelete: 'set null' }),
  action: text('action').notNull(),
  entityType: text('entity_type').notNull(),
  entityId: text('entity_id').notNull(),
  details: jsonb('details').$type<Record<string, unknown>>().default({}),
  createdAt: timestamp('created_at').defaultNow().notNull(),
});

export const rateLimits = pgTable('rate_limits', {
  key: text('key').primaryKey(),
  count: integer('count').notNull().default(0),
  resetAt: timestamp('reset_at').notNull(),
});
