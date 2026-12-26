import { notFound } from "next/navigation";
import { z } from "zod";

/** Reads the id from the address and shows "page not found" when it isn't a valid id. */
export async function readId(params: Promise<{ id: string }>) {
  const { id } = await params;
  if (!z.uuid().safeParse(id).success) notFound();
  return id;
}
