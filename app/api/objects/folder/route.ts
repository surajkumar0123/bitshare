// api/objects/folder/route.ts
import { NextRequest, NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getAuth } from "@clerk/nextjs/server";

const s3 = new S3Client({
  credentials: {
    accessKeyId: process.env.AWSKEY as string,
    secretAccessKey: process.env.AWSSECKEY as string,
  },
  region: process.env.AWS_REGION || "us-east-1",
});

export async function POST(request: NextRequest) {
  const { userId } = getAuth(request);
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { folderName, prefix = "" } = await request.json();

  if (!folderName) {
    return NextResponse.json({ error: "Folder name is required" }, { status: 400 });
  }

  // Ensure the folder name ends with a slash
  const folderKey = `${prefix}${folderName.replace(/\/$/, "")}/`;

  try {
    // In S3, folders are created by putting an object that ends with a slash
    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET_NAME || "bytenow",
        Key: folderKey,
        ContentLength: 0,
      })
    );

    return NextResponse.json({
      success: true,
      folderKey,
      message: "Folder created successfully",
    });
  } catch (error) {
    console.error("Error creating folder:", error);
    return NextResponse.json(
      { error: "Failed to create folder", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}