import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db/client";
import { files, lessons } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";

/** Sends a lesson attachment, only to logged in users. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return new Response("Intră în cont ca să vezi fișierul.", { status: 401 });

  const { id } = await params;
  if (!z.uuid().safeParse(id).success) return new Response("Fișierul nu există.", { status: 404 });
  const db = await getDb();
  const [row] = await db
    .select({ name: files.name, mime: files.mime, data: files.data })
    .from(files)
    .innerJoin(lessons, eq(lessons.id, files.lessonId))
    .where(and(eq(files.id, id), user.role === "teacher" ? undefined : eq(lessons.published, true)));
  if (!row) return new Response("Fișierul nu există.", { status: 404 });

  return new Response(new Uint8Array(row.data), {
    headers: {
      "Content-Type": row.mime,
      "Content-Disposition": `inline; filename*=UTF-8''${encodeURIComponent(row.name)}`,
      "Cache-Control": "private, max-age=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
