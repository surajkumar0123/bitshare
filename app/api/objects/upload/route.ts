// api/objects/upload/route.ts
import { NextRequest, NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getAuth } from "@clerk/nextjs/server";
import { v4 as uuidv4 } from "uuid";
import path from "path";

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

  const formData = await request.formData();
  const file = formData.get("file") as File;
  const prefix = formData.get("prefix") as string || "";

  if (!file) {
    return NextResponse.json({ error: "File is required" }, { status: 400 });
  }

  const buffer = Buffer.from(await file.arrayBuffer());
  
  // Extract filename and extension
  const originalName = file.name;
  const extension = path.extname(originalName);
  const baseName = path.basename(originalName, extension);
  
  // Create new filename with UUID
  const newFileName = `${baseName}__${uuidv4()}${extension}`;
  const key = `${prefix}${newFileName}`;

  try {
    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.S3_BUCKET_NAME || "bytenow",
        Key: key,
        Body: buffer,
        ContentType: file.type,
      })
    );

    return NextResponse.json({
      success: true,
      key,
      url: `https://${process.env.S3_BUCKET_NAME}.s3.amazonaws.com/${key}`,
    });
  } catch (error) {
    console.error("Error uploading file:", error);
    return NextResponse.json(
      { error: "Failed to upload file", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}