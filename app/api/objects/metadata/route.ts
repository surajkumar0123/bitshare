// api/objects/metadata/route.ts
import { NextRequest, NextResponse } from "next/server";
import { S3Client, HeadObjectCommand } from "@aws-sdk/client-s3";
import { getAuth } from "@clerk/nextjs/server";

const s3 = new S3Client({
  credentials: {
    accessKeyId: process.env.AWSKEY as string,
    secretAccessKey: process.env.AWSSECKEY as string,
  },
  region: process.env.AWS_REGION || "us-east-1",
});

export async function GET(request: NextRequest) {
  const { userId } = getAuth(request);
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const key = request.nextUrl.searchParams.get("key");
  if (!key) {
    return NextResponse.json({ error: "Key is required" }, { status: 400 });
  }

  try {
    const command = new HeadObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME || "bytenow",
      Key: key,
    });

    const response = await s3.send(command);
    return NextResponse.json({
      metadata: {
        contentType: response.ContentType,
        contentLength: response.ContentLength,
        lastModified: response.LastModified,
        eTag: response.ETag,
        storageClass: response.StorageClass,
      },
    });
  } catch (error) {
    console.error("Error getting file metadata:", error);
    return NextResponse.json(
      { error: "Failed to get file metadata", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}