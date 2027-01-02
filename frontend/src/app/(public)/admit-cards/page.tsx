import { type ListProps, UpdatesPage, updatesMetadata } from "@/components/updates/updates-page";

export const generateMetadata = (props: ListProps) => updatesMetadata("ADMIT_CARD", props);

export default function AdmitCardsPage(props: ListProps) {
  return <UpdatesPage type="ADMIT_CARD" props={props} />;
}
