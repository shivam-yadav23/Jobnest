import { type DetailProps, UpdatePage, updateMetadata } from "@/components/updates/update-page";

export const generateMetadata = (props: DetailProps) => updateMetadata("ANSWER_KEY", props);

export default function AnswerKeyPage(props: DetailProps) {
  return <UpdatePage type="ANSWER_KEY" props={props} />;
}
