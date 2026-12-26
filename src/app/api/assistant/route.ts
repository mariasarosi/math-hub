import { z } from "zod";
import type { Source } from "@/db/schema";
import { getCurrentUser } from "@/lib/auth";
import { answerFromLessons, findPassages, hasReachedLimit, isAiEnabled, listMessages, QUESTIONS_PER_HOUR, saveMessage, streamExplanation, toSource } from "@/server/assistant";

const bodySchema = z.object({ question: z.string().trim().min(2).max(1000) });

/** The response is a stream with one JSON event on each line. */
export type AssistantEvent = { type: "sources"; sources: Source[] } | { type: "text"; text: string } | { type: "error"; message: string };

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ message: "Sesiunea a expirat. Intră din nou în cont." }, { status: 401 });
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return Response.json({ message: "Scrie o întrebare de cel mult 1000 de caractere." }, { status: 400 });
  if (isAiEnabled && (await hasReachedLimit(user.id))) {
    return Response.json({ message: `Ai pus deja ${QUESTIONS_PER_HOUR} de întrebări în ultima oră. Încearcă mai târziu.` }, { status: 429 });
  }

  const { question } = parsed.data;
  const passages = await findPassages(question);
  const sources = passages.map(toSource);
  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: AssistantEvent) => controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
      let answer = "";
      try {
        send({ type: "sources", sources });
        if (isAiEnabled) {
          const history = await listMessages(user.id, 3);
          for await (const text of streamExplanation(question, passages, history, request.signal)) {
            answer += text;
            send({ type: "text", text });
          }
        } else {
          answer = await answerFromLessons(passages);
          send({ type: "text", text: answer });
        }
        if (answer) await saveMessage({ userId: user.id, question, answer, sources });
        controller.close();
      } catch (error) {
        if (request.signal.aborted) return; // the student left the page
        console.error("Assistant failed:", error);
        send({ type: "error", message: "Asistentul nu poate scrie explicația acum. Locurile din lecții sunt mai jos, iar tu poți încerca din nou peste un minut." });
        controller.close();
      }
    },
  });
  return new Response(stream, { headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" } });
}
