export type Lang = 'es' | 'en';
export type UserRole = 'ADMIN' | 'TEACHER' | 'PLAYER';
export type Difficulty = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED';
export type GameMode =
  | 'TRIVIA'
  | 'VERSE_FILL'
  | 'GUESS_CLUES'
  | 'TIMELINE'
  | 'MEMORY'
  | 'TRUE_FALSE';
export type ChallengeStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';

export interface CategoryDTO {
  slug: string;
  nameEs: string;
  nameEn: string;
  descriptionEs: string;
  descriptionEn: string;
  testament: 'OLD' | 'NEW' | 'BOTH';
  icon: string;
  color: string;
  orderIndex: number;
}

export interface LearningPathDTO {
  slug: string;
  titleEs: string;
  titleEn: string;
  descriptionEs: string;
  descriptionEn: string;
  categorySlug: string;
  difficulty: Difficulty;
  recommendedMode: GameMode;
  orderIndex: number;
}

export interface BadgeDTO {
  slug: string;
  nameEs: string;
  nameEn: string;
  descriptionEs: string;
  descriptionEn: string;
  icon: string;
  minXp: number;
}

export interface ChallengeRecord {
  externalId: string;
  categorySlug: string;
  mode: GameMode;
  difficulty: Difficulty;
  status: ChallengeStatus;
  promptEs: string;
  promptEn: string;
  optionsEs: string[];
  optionsEn: string[];
  answerKey: string | number | number[] | Record<string, string>;
  cluesEs: string[];
  cluesEn: string[];
  explanationEs: string;
  explanationEn: string;
  bibleRef: string;
  xpReward: number;
}

/** Public DTO sent to the browser — NEVER contains answerKey! */
export interface PublicChallengeDTO {
  externalId: string;
  categorySlug: string;
  mode: GameMode;
  difficulty: Difficulty;
  promptEs: string;
  promptEn: string;
  optionsEs: string[];
  optionsEn: string[];
  cluesEs: string[];
  cluesEn: string[];
  bibleRef: string;
  xpReward: number;
}

export interface PublicUserDTO {
  id: number;
  alias: string;
  avatar: string;
  role: UserRole;
  preferredLang: Lang;
  xp: number;
  level: number;
  streakDays: number;
  totalCorrect: number;
  totalPlayed: number;
  badges: string[];
}

export interface LeaderboardEntryDTO {
  rank: number;
  alias: string;
  avatar: string;
  xp: number;
  level: number;
  streakDays: number;
}

export interface AnswerValidationResult {
  isCorrect: boolean;
  xpAwarded: number;
  explanationEs: string;
  explanationEn: string;
  bibleRef: string;
  correctAnswerDisplayEs?: string;
  correctAnswerDisplayEn?: string;
}
