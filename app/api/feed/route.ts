import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const token = request.headers.get("Authorization");
  if (!token) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const limit = searchParams.get("limit") || "10";
  const cursor = searchParams.get("cursor");

  const dailyDevUrl = new URL("https://api.daily.dev/public/v1/feeds/foryou");
  dailyDevUrl.searchParams.set("limit", limit);
  if (cursor) {
    dailyDevUrl.searchParams.set("cursor", cursor);
  }

  try {
    const response = await fetch(dailyDevUrl.toString(), {
      headers: {
        Authorization: token,
      },
    });

    if (!response.ok) {
      const errorText = await response.text();
      return new NextResponse(errorText, { status: response.status });
    }

    const data = await response.json();
    return NextResponse.json(data);
  } catch (error) {
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
