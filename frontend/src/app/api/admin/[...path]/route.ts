import { revalidateTag } from "next/cache";
import type { NextRequest } from "next/server";
import { API_URL, JOBS_TAG } from "@/lib/api";

const REQUEST_HEADERS = ["accept", "content-type", "cookie", "x-xsrf-token", "x-api-key", "x-forwarded-for", "x-forwarded-proto"];
const TIMEOUT_MS = 15_000;

interface Context {
  params: Promise<{ path: string[] }>;
}

async function forward(request: NextRequest, { params }: Context): Promise<Response> {
  const { path } = await params;
  if (path.some((part) => part === "." || part === "..")) return problem(404, "Not found.");

  const headers = new Headers();
  for (const name of REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value !== null) headers.set(name, value);
  }

  let answer: Response;
  try {
    answer = await fetch(`${API_URL}/api/admin/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`, {
      method: request.method,
      headers,
      body: request.method === "GET" ? undefined : await request.arrayBuffer(),
      cache: "no-store",
      redirect: "manual",
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch {
    return problem(502, "The server is not responding. Wait a minute, then try again.");
  }

  if (answer.ok && request.method !== "GET" && (path[0] === "jobs" || path[0] === "updates")) revalidateTag(JOBS_TAG, { expire: 0 });

  const responseHeaders = new Headers({ "Cache-Control": "no-store" });
  const contentType = answer.headers.get("content-type");
  if (contentType) responseHeaders.set("Content-Type", contentType);
  for (const cookie of answer.headers.getSetCookie()) responseHeaders.append("Set-Cookie", cookie);
  return new Response(answer.status === 204 ? null : await answer.arrayBuffer(), {
    status: answer.status,
    headers: responseHeaders,
  });
}

function problem(status: number, detail: string): Response {
  return Response.json({ status, detail }, { status, headers: { "Content-Type": "application/problem+json" } });
}

export { forward as DELETE, forward as GET, forward as PATCH, forward as POST, forward as PUT };
