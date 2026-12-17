import { clerkClient } from "@clerk/nextjs/server";
import { deleteImage, getImage } from "~/server/queries";
import { Button } from "./ui/button";
import Image from "next/image";

export default async function FullPageImageView(props: { photoId: string }) {
  const idAsNumber = Number(props.photoId);
  if (!Number.isSafeInteger(idAsNumber) || idAsNumber < 1) {
    throw new Error("Invalid photo id");
  }

  const image = await getImage(idAsNumber);

  const clerk = await clerkClient();
  let uploaderName = "Unknown user";
  try {
    const uploaderInfo = await clerk.users.getUser(image.userId);
    uploaderName = uploaderInfo.fullName ?? uploaderInfo.username ?? "Unknown user";
  } catch (error) {
    console.error("Could not load uploader information:", error);
  }

  return (
    <div className="flex h-full w-full min-w-0">
      <div className="relative min-w-0 flex-1">
        <Image
          src={image.url}
          alt={image.name}
          fill
          sizes="(max-width: 768px) 100vw, calc(100vw - 12rem)"
          className="object-contain"
        />
      </div>
      <div className="flex w-48 shrink-0 flex-col border-l">
        <div className="border-b p-2 text-center text-lg font-bold">
          {image.name}
        </div>
        <div className="p-2">
          <span>Uploaded By: </span>
          <span>{uploaderName}</span>
        </div>
        <div className="p-2">
          <span>Created On:</span>
          <span>{new Date(image.createdAt).toLocaleDateString()}</span>
        </div>
        <div className="p-2">
          <form
            action={async () => {
              "use server";

              await deleteImage(idAsNumber);
            }}
          >
            <Button type="submit" variant="destructive">
              Delete
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
