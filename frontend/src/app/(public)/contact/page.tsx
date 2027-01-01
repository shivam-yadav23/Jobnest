import type { Metadata } from "next";
import { TextPage } from "@/components/ui/text-page";
import { CONTACT_EMAIL } from "@/lib/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "How to report a mistake or contact Naukriwale.",
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <TextPage title="Contact">
      <p>
        Found a wrong date, a broken link or a fake notice? Tell us and include the link to the job page.
      </p>
      <p>
        Email: <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
      </p>
      <p>
        We cannot answer questions about your application, admit card or result. Only the organisation that published
        the job can help with those, so please use the contact details in its official notification.
      </p>
    </TextPage>
  );
}
