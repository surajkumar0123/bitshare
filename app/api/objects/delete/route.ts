// api/objects/delete/route.ts
import { NextRequest, NextResponse } from "next/server";
import { S3Client, DeleteObjectCommand, ListObjectsV2Command, DeleteObjectsCommand } from "@aws-sdk/client-s3";
import { getAuth } from "@clerk/nextjs/server";

const s3 = new S3Client({
  credentials: {
    accessKeyId: process.env.AWSKEY as string,
    secretAccessKey: process.env.AWSSECKEY as string,
  },
  region: process.env.AWS_REGION || "us-east-1",
});

export async function DELETE(request: NextRequest) {
  const { userId } = getAuth(request);
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { key, isFolder } = await request.json();

  if (!key) {
    return NextResponse.json({ error: "Key is required" }, { status: 400 });
  }

  try {
    if (isFolder) {
      // For folders, we need to delete all contents first
      const listCommand = new ListObjectsV2Command({
        Bucket: process.env.S3_BUCKET_NAME || "bytenow",
        Prefix: key,
      });

      const listResult = await s3.send(listCommand);
      const objectsToDelete = listResult.Contents?.map((obj) => ({ Key: obj.Key! }));

      if (objectsToDelete && objectsToDelete.length > 0) {
        const deleteCommand = new DeleteObjectsCommand({
          Bucket: process.env.S3_BUCKET_NAME || "bytenow",
          Delete: { Objects: objectsToDelete },
        });
        await s3.send(deleteCommand);
      }

      return NextResponse.json({ success: true, message: "Folder deleted successfully" });
    } else {
      // For single files
      const deleteCommand = new DeleteObjectCommand({
        Bucket: process.env.S3_BUCKET_NAME || "bytenow",
        Key: key,
      });

      await s3.send(deleteCommand);
      return NextResponse.json({ success: true, message: "File deleted successfully" });
    }
  } catch (error) {
    console.error("Error deleting:", error);
    return NextResponse.json(
      { error: "Failed to delete", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}