import type { Metadata } from "next";
import { TextPage } from "@/components/ui/text-page";

export const metadata: Metadata = {
  title: "About Naukriwale",
  description: "What Naukriwale is, how it works and what it does not do.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <TextPage title="About Naukriwale">
      <p>
        Naukriwale puts govt and private job notices in one place, so you can compare posts, qualifications, age limits
        and last dates without opening dozens of websites.
      </p>
      <h2>How it works</h2>
      <ul>
        <li>We collect the main details of each notice and link to the official site.</li>
        <li>You search and filter, then apply on the official site. We never take applications ourselves.</li>
        <li>Jobs close here automatically after their last date.</li>
      </ul>
      <h2>What it costs</h2>
      <p>
        Nothing. You do not need an account, and we never ask for money. If anyone asks you to pay for a job in the
        name of Naukriwale, do not pay them.
      </p>
    </TextPage>
  );
}
