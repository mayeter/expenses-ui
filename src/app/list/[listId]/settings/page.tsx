import { notFound } from "next/navigation";
import { ListSettings } from "@/components/ListSettings";

type Props = { params: Promise<{ listId: string }> };

export default async function ListSettingsPage({ params }: Props) {
  const { listId } = await params;
  const id = Number(listId);
  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }
  return <ListSettings listId={id} />;
}
