// api/objects/route.ts
import { NextRequest, NextResponse } from "next/server";
import { S3Client, ListObjectsV2Command } from "@aws-sdk/client-s3";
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

  const prefix = request.nextUrl.searchParams.get("prefix") ?? "";
  const search = request.nextUrl.searchParams.get("search")?.toLowerCase();
  const limit = Number(request.nextUrl.searchParams.get("limit")) || 100;
  const continuationToken = request.nextUrl.searchParams.get("continuationToken");

  try {
    const command = new ListObjectsV2Command({
      Bucket: process.env.S3_BUCKET_NAME || "bytenow",
      Delimiter: "/",
      Prefix: prefix,
      MaxKeys: limit,
      ContinuationToken: continuationToken || undefined,
    });

    const result = await s3.send(command);

    const files = (result.Contents ?? [])
      .filter((f) => !f.Key?.endsWith("/")) // Exclude directories
      .filter((f) => !search || f.Key?.toLowerCase().includes(search))
      .map((f) => ({
        key: f.Key,
        name: f.Key?.replace(prefix, "").split("/")[0],
        size: f.Size,
        lastModified: f.LastModified,
        etag: f.ETag,
        storageClass: f.StorageClass,
      }));

    const folders = (result.CommonPrefixes ?? [])
      .filter((p) => !search || p.Prefix?.toLowerCase().includes(search))
      .map((p) => ({
        prefix: p.Prefix,
        name: p.Prefix?.replace(prefix, "").split("/")[0],
      }));

    return NextResponse.json({
      files,
      folders,
      isTruncated: result.IsTruncated,
      continuationToken: result.NextContinuationToken,
      keyCount: result.KeyCount,
    });
  } catch (error) {
    console.error("Error listing objects:", error);
    return NextResponse.json(
      { error: "Failed to list objects", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}