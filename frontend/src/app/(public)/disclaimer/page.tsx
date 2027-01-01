import type { Metadata } from "next";
import { TextPage } from "@/components/ui/text-page";

export const metadata: Metadata = {
  title: "Disclaimer",
  description: "Naukriwale is an aggregator, not a government website. Verify every detail on the official site.",
  alternates: { canonical: "/disclaimer" },
};

export default function DisclaimerPage() {
  return (
    <TextPage title="Disclaimer">
      <p>
        <strong>We are an aggregator. Always verify the details on the official site before you apply.</strong>
      </p>
      <p>
        Naukriwale is not a government website and is not connected to any ministry, recruitment board or employer listed
        here. Organisation names are used only to describe their job notices.
      </p>
      <h2>Accuracy</h2>
      <p>
        We try to keep every notice correct, but dates, vacancies, fees and rules can change without warning, and we can
        make mistakes. If our page and the official notification differ, follow the official notification.
      </p>
      <h2>Other websites</h2>
      <p>
        Apply and notification links open websites that we do not control. Check that the address belongs to the
        organisation before you enter personal details or pay a fee.
      </p>
      <h2>No guarantee</h2>
      <p>We do not promise selection, interviews or results, and we do not charge for any job.</p>
    </TextPage>
  );
}
