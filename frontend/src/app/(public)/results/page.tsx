import { type ListProps, UpdatesPage, updatesMetadata } from "@/components/updates/updates-page";

export const generateMetadata = (props: ListProps) => updatesMetadata("RESULT", props);

export default function ResultsPage(props: ListProps) {
  return <UpdatesPage type="RESULT" props={props} />;
}
