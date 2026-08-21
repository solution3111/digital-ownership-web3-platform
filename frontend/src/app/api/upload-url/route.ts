import { NextResponse } from "next/server";

const BACKEND_URL =
  process.env.BACKEND_URL ||
  "https://digital-ownership-web3-platform-par.onrender.com";

export async function POST() {
  try {
    const response = await fetch(`${BACKEND_URL}/api/upload-url`, {
      method: "POST",
      headers: {
        "content-type": "application/json",
      },
      cache: "no-store",
    });

    const data = await response.json();

    return NextResponse.json(data, {
      status: response.status,
    });
  } catch (error) {
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error
            ? error.message
            : "Unable to create upload URL",
      },
      { status: 500 }
    );
  }
}
