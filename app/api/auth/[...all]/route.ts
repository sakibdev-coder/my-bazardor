import { getAuth, getMissingAuthEnv } from "@/lib/auth";

async function handler(request: Request) {
  const missing = getMissingAuthEnv();
  if (missing.length) {
    console.error(`Authentication is not configured. Missing: ${missing.join(", ")}`);
    return Response.json(
      { code: "AUTH_NOT_CONFIGURED", message: "Authentication is not configured" },
      { status: 503 },
    );
  }
  return getAuth().handler(request);
}

export { handler as GET, handler as POST };
