import type { Metadata } from "next";
import { AssistantChat } from "@/components/assistant-chat";
import { PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { isAiEnabled, listMessages } from "@/server/assistant";

export const metadata: Metadata = { title: "Asistent de studiu" };

export default async function AssistantPage() {
  const user = await requireUser();
  const history = await listMessages(user.id);
  return (
    <>
      <PageHeader
        title="Asistent de studiu"
        description={
          isAiEnabled
            ? "Explică pe baza lecțiilor și îți arată unde scrie. Verifică mereu calculele, pentru că poate greși."
            : "Caută în lecții și în fișele PDF și îți arată exact unde scrie."
        }
      />
      <AssistantChat history={history.map(({ id, question, answer, sources }) => ({ id, question, answer, sources }))} />
    </>
  );
}
