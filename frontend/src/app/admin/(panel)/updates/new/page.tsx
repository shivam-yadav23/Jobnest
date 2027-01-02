import type { Metadata } from "next";
import { UpdateForm } from "@/components/admin/update-form";
import { UPDATE_TYPES } from "@/lib/updates";

export const metadata: Metadata = { title: "Add exam update" };

interface Props {
  searchParams: Promise<{ type?: string }>;
}

export default async function NewUpdatePage({ searchParams }: Props) {
  const { type } = await searchParams;
  return (
    <>
      <h1 className="mb-6 text-3xl md:text-4xl">Add exam update</h1>
      <UpdateForm type={UPDATE_TYPES.find((item) => item === type) ?? "RESULT"} />
    </>
  );
}
