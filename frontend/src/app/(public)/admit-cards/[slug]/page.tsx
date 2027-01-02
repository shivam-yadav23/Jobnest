import { type DetailProps, UpdatePage, updateMetadata } from "@/components/updates/update-page";

export const generateMetadata = (props: DetailProps) => updateMetadata("ADMIT_CARD", props);

export default function AdmitCardPage(props: DetailProps) {
  return <UpdatePage type="ADMIT_CARD" props={props} />;
}
