import { notFound } from "next/navigation";
import { HomePage } from "@/components/HomePage";

type Props = { params: Promise<{ listId: string }> };

export default async function ListDetailPage({ params }: Props) {
  const { listId } = await params;
  const id = Number(listId);
  if (!Number.isInteger(id) || id <= 0) {
    notFound();
  }
  return <HomePage listId={id} />;
}
