"use client";

import { createContext, type ReactNode, useContext } from "react";
import { dictionaries, type Language } from "./index";

const LanguageContext = createContext<Language>("en");

export function LanguageProvider({ language, children }: { language: Language; children: ReactNode }) {
  return <LanguageContext value={language}>{children}</LanguageContext>;
}

export function useText() {
  const language = useContext(LanguageContext);
  return { language, t: dictionaries[language] };
}
