import { sql } from "drizzle-orm";
import {
  boolean,
  customType,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  real,
  serial,
  text,
  timestamp,
  unique,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const bytea = customType<{ data: Uint8Array }>({ dataType: () => "bytea" });
const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();
const moment = (name: string) => timestamp(name, { withTimezone: true });

/* ------------------------------ Accounts ------------------------------ */

export const roleEnum = pgEnum("role", ["teacher", "student"]);

export const users = pgTable("users", {
  id: id(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("student"),
  /** What the student prepares for, e.g. "Clasa a VIII-a". */
  goal: text("goal").notNull().default(""),
  createdAt: createdAt(),
});

export const sessions = pgTable("sessions", {
  /** SHA-256 of the cookie token, so a leaked table can't be used to log in. */
  tokenHash: text("token_hash").primaryKey(),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  expiresAt: moment("expires_at").notNull(),
});

/* ------------------------------ Resources ----------------------------- */

export const chapters = pgTable("chapters", {
  id: id(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  level: text("level").notNull(),
  position: integer("position").notNull().default(0),
});

export const lessons = pgTable(
  "lessons",
  {
    id: id(),
    chapterId: uuid("chapter_id").notNull().references(() => chapters.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    summary: text("summary").notNull().default(""),
    /** Markdown, with LaTeX between $...$ or $$...$$. */
    content: text("content").notNull().default(""),
    minutes: integer("minutes").notNull().default(20),
    position: integer("position").notNull().default(0),
    published: boolean("published").notNull().default(true),
    updatedAt: moment("updated_at").notNull().defaultNow(),
  },
  (t) => [index("lessons_chapter_idx").on(t.chapterId)],
);

export const files = pgTable(
  "files",
  {
    id: id(),
    lessonId: uuid("lesson_id").notNull().references(() => lessons.id, { onDelete: "cascade" }),
    name: text("name").notNull(),
    mime: text("mime").notNull(),
    size: integer("size").notNull(),
    data: bytea("data").notNull(),
    /** Text of each PDF page, used by the study assistant. Empty for images. */
    pages: jsonb("pages").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    createdAt: createdAt(),
  },
  (t) => [index("files_lesson_idx").on(t.lessonId)],
);

export const lessonProgress = pgTable(
  "lesson_progress",
  {
    studentId: uuid("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    lessonId: uuid("lesson_id").notNull().references(() => lessons.id, { onDelete: "cascade" }),
    completedAt: moment("completed_at").notNull().defaultNow(),
  },
  (t) => [primaryKey({ columns: [t.studentId, t.lessonId] })],
);

/* -------------------------------- Tests ------------------------------- */

export const tests = pgTable("tests", {
  id: id(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  durationMinutes: integer("duration_minutes").notNull(),
  createdAt: createdAt(),
});

export const questionKind = pgEnum("question_kind", ["choice", "open"]);

export const questions = pgTable(
  "questions",
  {
    id: id(),
    testId: uuid("test_id").notNull().references(() => tests.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    kind: questionKind("kind").notNull(),
    prompt: text("prompt").notNull(),
    points: real("points").notNull(),
    options: jsonb("options").$type<string[]>().notNull().default(sql`'[]'::jsonb`),
    correctOption: integer("correct_option"),
    /** Shown to the student only after grading. */
    solution: text("solution").notNull().default(""),
  },
  (t) => [index("questions_test_idx").on(t.testId)],
);

/** One row per student and test. It exists from the moment the test is assigned. */
export const attempts = pgTable(
  "attempts",
  {
    id: id(),
    testId: uuid("test_id").notNull().references(() => tests.id, { onDelete: "cascade" }),
    studentId: uuid("student_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    assignedAt: moment("assigned_at").notNull().defaultNow(),
    startedAt: moment("started_at"),
    submittedAt: moment("submitted_at"),
    gradedAt: moment("graded_at"),
    feedback: text("feedback").notNull().default(""),
  },
  (t) => [unique("attempts_test_student").on(t.testId, t.studentId)],
);

export const answers = pgTable(
  "answers",
  {
    attemptId: uuid("attempt_id").notNull().references(() => attempts.id, { onDelete: "cascade" }),
    questionId: uuid("question_id").notNull().references(() => questions.id, { onDelete: "cascade" }),
    choice: integer("choice"),
    text: text("text").notNull().default(""),
    /** Null until the answer is graded. */
    points: real("points"),
    comment: text("comment").notNull().default(""),
  },
  (t) => [primaryKey({ columns: [t.attemptId, t.questionId] })],
);

/* ----------------------------- Live classes --------------------------- */

export const liveClasses = pgTable(
  "live_classes",
  {
    id: id(),
    title: text("title").notNull(),
    teacherId: uuid("teacher_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    startedAt: moment("started_at").notNull().defaultNow(),
    endedAt: moment("ended_at"),
  },
  // Only one class can be live at a time.
  (t) => [uniqueIndex("live_classes_one_open").on(sql`(1)`).where(sql`${t.endedAt} is null`)],
);

export type PeerState = { mic: boolean; camera: boolean; screen: boolean };

/** Browsers currently connected to a class. */
export const livePeers = pgTable("live_peers", {
  id: uuid("id").primaryKey(),
  classId: uuid("class_id").notNull().references(() => liveClasses.id, { onDelete: "cascade" }),
  userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  state: jsonb("state").$type<PeerState>().notNull(),
  lastSeen: moment("last_seen").notNull().defaultNow(),
});

/** Mailbox for WebRTC signalling: offers, answers and ICE candidates. */
export const liveSignals = pgTable(
  "live_signals",
  {
    id: serial("id").primaryKey(),
    fromPeer: uuid("from_peer").notNull().references(() => livePeers.id, { onDelete: "cascade" }),
    toPeer: uuid("to_peer").notNull().references(() => livePeers.id, { onDelete: "cascade" }),
    payload: jsonb("payload").notNull(),
  },
  (t) => [index("live_signals_to_idx").on(t.toPeer)],
);

/* --------------------------- Study assistant -------------------------- */

export type Source = {
  lessonId: string;
  /** "Funcția de gradul II · Vârful parabolei" or "fisa.pdf · pagina 2". */
  label: string;
  /** Link to the exact place. */
  href: string;
  excerpt: string;
};

export const assistantMessages = pgTable(
  "assistant_messages",
  {
    id: id(),
    userId: uuid("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
    question: text("question").notNull(),
    answer: text("answer").notNull(),
    sources: jsonb("sources").$type<Source[]>().notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("assistant_user_idx").on(t.userId)],
);
