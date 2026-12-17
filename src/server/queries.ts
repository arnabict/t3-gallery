import "server-only";
import { db } from "./db";
import { auth } from "@clerk/nextjs/server";
import { and, eq } from "drizzle-orm";
import { redirect } from "next/navigation";
import { images } from "./db/schema";
import analyticsServerClient from "./analytics";
import { UTApi } from "uploadthing/server";

export async function getMyImages() {
  const user = await auth();

  if (!user.userId) throw new Error("Unauthorized!");

  const images = await db.query.images.findMany({
    where: (model, { eq }) => eq(model.userId, user.userId),
    orderBy: (model, { desc }) => desc(model.id),
  });
  return images;
}

export async function getImage(id: number) {
  const user = await auth();

  if (!user.userId) throw new Error("Unauthorized!");

  const image = await db.query.images.findFirst({
    where: (modal, { eq }) => eq(modal.id, id),
  });

  if (!image) throw new Error("Image not found!");

  if (image.userId !== user.userId) throw new Error("Unauthorized!");

  return image;
}

export async function deleteImage(id: number) {
  const user = await auth();

  if (!user.userId) throw new Error("Unauthorized");

  const [deletedImage] = await db
    .delete(images)
    .where(and(eq(images.id, id), eq(images.userId, user.userId)))
    .returning({ id: images.id, url: images.url });

  if (!deletedImage) throw new Error("Image not found or unauthorized");

  try {
    const fileKey = new URL(deletedImage.url).pathname.split("/").filter(Boolean).pop();
    if (fileKey) {
      await new UTApi().deleteFiles(fileKey);
    }
  } catch (error) {
    console.error("Could not delete uploaded file:", error);
  }

  analyticsServerClient.capture({
    distinctId: user.userId,
    event: "delete image",
    properties: {
      imageId: id,
    },
  });

  redirect("/");
}
