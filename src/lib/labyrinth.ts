// The chambers this build serves (see src/scripts/labyrinth-public.ts for which set).
import { getCollection, type CollectionEntry } from "astro:content";
import { SET } from "../scripts/labyrinth-public";

export type Chamber = CollectionEntry<"chambers">;

export async function chambers(): Promise<Chamber[]> {
  return SET ? getCollection("chambers", (c) => c.data.set === SET) : [];
}
