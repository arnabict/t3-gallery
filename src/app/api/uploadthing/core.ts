import { auth, clerkClient } from "@clerk/nextjs/server";
import { createUploadthing, type FileRouter } from "uploadthing/next";
import { UploadThingError } from "uploadthing/server";
import { db } from "~/server/db";
import { images } from "~/server/db/schema";
import { ratelimit } from "~/server/ratelimit";

const f = createUploadthing();

// FileRouter for your app, can contain multiple FileRoutes
export const ourFileRouter = {
  // Define as many FileRoutes as you like, each with a unique routeSlug
  imageUploader: f({
    image: {
      /**
       * For full list of options and defaults, see the File Route API reference
       * @see https://docs.uploadthing.com/file-routes#route-config
       */
      maxFileSize: "8MB",
      maxFileCount: 40,
    },
  })
    // Set permissions and file types for this FileRoute
    .middleware(async () => {
      // This code runs on your server before upload
      try {
        const user = await auth();
        // If you throw, the user will not be able to upload
        if (!user.userId) {
          // eslint-disable-next-line @typescript-eslint/only-throw-error
          throw new UploadThingError("Unauthorized!");
        }

        const client = await clerkClient();
        const fullUserData = await client.users.getUser(user.userId);

        if (fullUserData?.privateMetadata?.["can-upload"] !== true) {
          // eslint-disable-next-line @typescript-eslint/only-throw-error
          throw new UploadThingError("User Does Not Have Upload Permissions!");
        }

        const { success } = await ratelimit.limit(user.userId);
        if (!success) {
          // eslint-disable-next-line @typescript-eslint/only-throw-error
          throw new UploadThingError("Ratelimited!");
        }

        // Whatever is returned here is accessible in onUploadComplete as `metadata`
        return { userId: user.userId };
      } catch (error) {
        // If it's already an UploadThingError, re-throw it
        if (error instanceof UploadThingError) {
          throw error;
        }
        // Otherwise, wrap it in an UploadThingError for better error handling
        console.error("Middleware error:", error);
        // eslint-disable-next-line @typescript-eslint/only-throw-error
        throw new UploadThingError(
          error instanceof Error
            ? error.message
            : "An error occurred during upload",
        );
      }
    })
    .onUploadComplete(async ({ metadata, file }) => {
      // This code RUNS ON YOUR SERVER after upload
      try {
        console.log("Upload complete for userId:", metadata.userId);

        await db.insert(images).values({
          name: file.name,
          url: file.url,
          userId: metadata.userId,
        });

        console.log("file url", file.url);

        // !!! Whatever is returned here is sent to the clientside `onClientUploadComplete` callback
        return { uploadedBy: metadata.userId };
      } catch (error) {
        console.error("Error saving image to database:", error);
        // Don't throw here - the file is already uploaded, we just log the error
        // The upload was successful even if DB insert failed
        return { uploadedBy: metadata.userId };
      }
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
