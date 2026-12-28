import "server-only";
import { cookies } from "next/headers";
import { dictionaries, type Language, LANGUAGE_COOKIE } from "./index";

export async function getLanguage(): Promise<Language> {
  return (await cookies()).get(LANGUAGE_COOKIE)?.value === "hi" ? "hi" : "en";
}

export async function getText() {
  const language = await getLanguage();
  return { language, t: dictionaries[language] };
}
