import { type DetailProps, UpdatePage, updateMetadata } from "@/components/updates/update-page";

export const generateMetadata = (props: DetailProps) => updateMetadata("RESULT", props);

export default function ResultPage(props: DetailProps) {
  return <UpdatePage type="RESULT" props={props} />;
}
