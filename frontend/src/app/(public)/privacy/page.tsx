import type { Metadata } from "next";
import { TextPage } from "@/components/ui/text-page";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What Naukriwale stores on your device and what it does not collect.",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <TextPage title="Privacy policy">
      <p>You can use Naukriwale without an account, and we do not ask for your name, phone number or email.</p>
      <h2>What stays on your device</h2>
      <ul>
        <li>Jobs you save and jobs you viewed recently</li>
        <li>Your choice of light or dark mode</li>
        <li>Your language choice, kept in one small cookie that is sent to us so pages open in that language</li>
      </ul>
      <p>
        We do not receive your saved or viewed lists. You can delete all of this at any time by clearing your browser
        data for this site.
      </p>
      <h2>What our server sees</h2>
      <p>
        Like any website, our server receives your IP address, browser type and the pages and searches you open. We use
        this only to run and protect the site.
      </p>
      <h2>Ads and tracking</h2>
      <p>We do not use advertising or tracking cookies.</p>
      <h2>Links to other websites</h2>
      <p>
        Official sites, WhatsApp and Telegram have their own privacy policies, which apply once you leave Naukriwale.
      </p>
      <h2>Questions</h2>
      <p>
        Write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>.
      </p>
    </TextPage>
  );
}
