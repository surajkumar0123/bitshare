// api/objects/download/route.ts
import { NextRequest, NextResponse } from "next/server";
import { S3Client, GetObjectCommand } from "@aws-sdk/client-s3";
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
    const command = new GetObjectCommand({
      Bucket: process.env.S3_BUCKET_NAME || "bytenow",
      Key: key,
    });

    const response = await s3.send(command);
    const content = await response.Body?.transformToByteArray();

    if (!content) {
      return NextResponse.json({ error: "File not found" }, { status: 404 });
    }

    return new NextResponse(content, {
      headers: {
        "Content-Type": response.ContentType || "application/octet-stream",
        "Content-Disposition": `attachment; filename="${key.split("/").pop()}"`,
        "Content-Length": String(response.ContentLength),
      },
    });
  } catch (error) {
    console.error("Error downloading file:", error);
    return NextResponse.json(
      { error: "Failed to download file", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}