import type { Metadata } from "next";
import { Video } from "lucide-react";
import { SubmitButton } from "@/components/buttons";
import { LiveRoom } from "@/components/live/room";
import { WaitForClass } from "@/components/live/wait-for-class";
import { EmptyState, Field, PageHeader } from "@/components/ui";
import { requireUser } from "@/lib/auth";
import { startClass } from "@/server/actions/live";
import { getIceServers, getLiveClass } from "@/server/live";

export const metadata: Metadata = { title: "Ora live" };

export default async function LivePage() {
  const user = await requireUser();
  const liveClass = await getLiveClass();

  if (liveClass) {
    return (
      <>
        <PageHeader title="Ora live" />
        <LiveRoom classId={liveClass.id} title={liveClass.title} user={{ name: user.name, role: user.role }} iceServers={getIceServers()} />
      </>
    );
  }

  if (user.role === "student") {
    return (
      <>
        <PageHeader title="Ora live" />
        <WaitForClass />
        <EmptyState icon={Video} title="Ora nu a început" text="Lasă pagina deschisă. Butonul de intrare apare singur când profesorul pornește ora." />
      </>
    );
  }

  return (
    <>
      <PageHeader title="Ora live" description="Pornești ora, iar elevii văd imediat butonul de intrare. Nu trebuie să trimiți niciun link." />
      <form action={startClass} className="card max-w-xl space-y-5 p-6 sm:p-8">
        <Field label="Tema orei" hint="De exemplu: Funcția de gradul al II-lea.">
          <input name="title" maxLength={120} className="input" />
        </Field>
        <SubmitButton>Pornește ora</SubmitButton>
      </form>
    </>
  );
}
