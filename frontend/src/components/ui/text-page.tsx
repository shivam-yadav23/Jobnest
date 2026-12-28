import type { ReactNode } from "react";

export function TextPage({ title, children }: { title: string; children: ReactNode }) {
  return (
    <article className="wrap pt-8 md:pt-12">
      <h1 className="text-3xl md:text-4xl">{title}</h1>
      <div className="mt-5 max-w-[68ch] space-y-4 text-lg [&_a]:underline [&_a]:underline-offset-4 [&_h2]:pt-5 [&_h2]:text-2xl [&_li]:ml-6 [&_li]:list-disc [&_ul]:space-y-2">
        {children}
      </div>
    </article>
  );
}
