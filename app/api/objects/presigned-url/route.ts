// api/objects/presigned-url/route.ts
import { NextRequest, NextResponse } from "next/server";
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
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

  const { fileName, fileType, prefix = "" } = await request.json();

  if (!fileName || !fileType) {
    return NextResponse.json(
      { error: "File name and type are required" },
      { status: 400 }
    );
  }

  // Extract filename and extension
  const extension = path.extname(fileName);
  const baseName = path.basename(fileName, extension);
  
  // Create new filename with UUID
  const newFileName = `${baseName}__${uuidv4()}${extension}`;
  const key = `${prefix}${newFileName}`;

  try {
    const command = new PutObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME || "bytenow",
      Key: key,
      ContentType: fileType,
    });

    const url = await getSignedUrl(s3, command, { expiresIn: 3600 });

    return NextResponse.json({
      url,
      key,
      method: "PUT",
      fields: {}, // For POST policies if needed
    });
  } catch (error) {
    console.error("Error generating presigned URL:", error);
    return NextResponse.json(
      { error: "Failed to generate presigned URL", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}