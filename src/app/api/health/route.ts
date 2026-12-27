export const dynamic = "force-dynamic";

export function GET() {
  const ai = process.env.AI_PROVIDER === "mock" ? "mock" : process.env.GROQ_API_KEY || process.env.ANTHROPIC_API_KEY ? "configured" : "missing";
  return Response.json({ status: "ok", ai });
}
