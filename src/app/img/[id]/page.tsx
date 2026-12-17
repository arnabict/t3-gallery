import FullPageImageView from "~/components/full-image-page";

export default async function PhotoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: photoId } = await params;
  const idAsNumber = Number(photoId);

  if (!Number.isSafeInteger(idAsNumber) || idAsNumber < 1) {
    throw new Error("Invalid photo id!");
  }

  return <FullPageImageView photoId={photoId} />;
}
