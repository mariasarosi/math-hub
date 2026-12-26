"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowUp, BookOpen, FileText, LoaderCircle } from "lucide-react";
import type { AssistantEvent } from "@/app/api/assistant/route";
import type { Source } from "@/db/schema";
import { Note } from "./hand";
import { Markdown } from "./markdown";
import { FormError } from "./ui";

type Message = { id: string; question: string; answer: string; sources: Source[]; error?: string };

const EXAMPLES = ["Cum aflu vârful unei parabole?", "Care este volumul piramidei?", "Cum raționalizez un numitor?"];

export function AssistantChat({ history }: { history: Message[] }) {
  const [messages, setMessages] = useState(history);
  const [question, setQuestion] = useState("");
  const [busy, setBusy] = useState(false);
  const last = useRef<HTMLElement>(null);

  // Bring the newest question into view, but don't scroll while the answer is being written.
  useEffect(() => {
    last.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  }, [messages.length]);

  async function ask(text: string) {
    if (busy || text.trim().length < 2) return;
    const id = crypto.randomUUID();
    const update = (change: (old: Message) => Partial<Message>) =>
      setMessages((old) => old.map((message) => (message.id === id ? { ...message, ...change(message) } : message)));
    setMessages((old) => [...old, { id, question: text.trim(), answer: "", sources: [] }]);
    setQuestion("");
    setBusy(true);
    try {
      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text }),
      });
      if (!response.ok || !response.body) {
        const { message } = await response.json();
        update(() => ({ error: message }));
        return;
      }
      const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop()!;
        for (const line of lines) {
          const event = JSON.parse(line) as AssistantEvent;
          if (event.type === "sources") update(() => ({ sources: event.sources }));
          if (event.type === "text") update((old) => ({ answer: old.answer + event.text }));
          if (event.type === "error") update(() => ({ error: event.message }));
        }
      }
    } catch {
      update(() => ({ error: "Întrebarea nu a ajuns la server. Verifică internetul și încearcă din nou." }));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      {messages.length === 0 && (
        <section className="mb-6">
          <h2 className="mb-3"><Note arrow="down">întreabă-mă, de exemplu</Note></h2>
          <div className="flex flex-wrap gap-2">
            {EXAMPLES.map((example) => <button key={example} type="button" onClick={() => ask(example)} className="btn btn-secondary">{example}</button>)}
          </div>
        </section>
      )}

      <div className="space-y-10" aria-live="polite" aria-busy={busy}>
        {messages.map((message, index) => (
          <article key={message.id} ref={index === messages.length - 1 ? last : undefined} className="scroll-mt-6">
            <h2 className="mb-3 text-xl font-medium">{message.question}</h2>
            <div className="card p-5 sm:p-7">
              {message.answer ? (
                <Markdown small>{message.answer}</Markdown>
              ) : message.error ? null : (
                <p className="flex items-center gap-2 text-muted"><LoaderCircle className="size-5 animate-spin" aria-hidden="true" /> Caut în lecții</p>
              )}
              <FormError message={message.error} />
              {message.sources.length > 0 && (
                <div className="mt-5 border-t border-line pt-4">
                  <h3 className="mb-1"><Note arrow="down">uite unde scrie</Note></h3>
                  <ol>
                    {message.sources.map((source, i) => {
                      const isFile = source.href.startsWith("/api/");
                      const Icon = isFile ? FileText : BookOpen;
                      return (
                        <li key={source.href}>
                          <Link href={source.href} target={isFile ? "_blank" : undefined} prefetch={isFile ? false : undefined} className="flex min-h-11 items-center gap-2.5 font-medium text-brand underline underline-offset-2 hover:text-brand-dark">
                            <Icon className="size-4 shrink-0" aria-hidden="true" /> [{i + 1}] {source.label}
                          </Link>
                        </li>
                      );
                    })}
                  </ol>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          void ask(question);
        }}
        className="sticky bottom-20 mt-8 flex gap-2 rounded-xl border border-line bg-white p-2 shadow-[0_8px_30px_rgb(52_24_28/0.12)] lg:bottom-6"
      >
        <input
          aria-label="Întrebarea ta"
          placeholder="Scrie o întrebare din lecții"
          value={question}
          maxLength={1000}
          onChange={(event) => setQuestion(event.target.value)}
          className="min-w-0 flex-1 rounded-lg px-3 text-lg outline-none placeholder:text-muted"
        />
        <button type="submit" disabled={busy || question.trim().length < 2} aria-label="Trimite întrebarea" className="btn btn-primary w-11 px-0">
          {busy ? <LoaderCircle className="size-5 animate-spin" aria-hidden="true" /> : <ArrowUp className="size-5" aria-hidden="true" />}
        </button>
      </form>
    </div>
  );
}
