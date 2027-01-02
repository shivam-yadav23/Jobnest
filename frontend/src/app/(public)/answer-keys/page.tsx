import { type ListProps, UpdatesPage, updatesMetadata } from "@/components/updates/updates-page";

export const generateMetadata = (props: ListProps) => updatesMetadata("ANSWER_KEY", props);

export default function AnswerKeysPage(props: ListProps) {
  return <UpdatesPage type="ANSWER_KEY" props={props} />;
}
