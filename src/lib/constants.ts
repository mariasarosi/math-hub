/** The two exams the platform prepares students for. */
export const LEVELS = ["Evaluarea Națională", "Bacalaureat"] as const;
export type Level = (typeof LEVELS)[number];

export const SESSION_COOKIE = "mathhub_session";
export const MAX_FILE_BYTES = 8 * 1024 * 1024;
export const FILE_TYPES: Record<string, string> = {
  "application/pdf": "PDF",
  "image/png": "PNG",
  "image/jpeg": "JPG",
  "image/webp": "WEBP",
};

export const DEMO_TEACHER_EMAIL = "profesor@demo.mathhub.ro";
export const DEMO_STUDENT_EMAIL = "elev@demo.mathhub.ro";
