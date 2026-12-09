import { env } from "cloudflare:workers";
import { blank } from "@/lib/journal";
import { getChatGPTUser } from "@/app/chatgpt-auth";
export const dynamic = "force-dynamic";
export async function GET() {
  const user = await getChatGPTUser();
  if (!user)
    return Response.json(
      { mode: "local" },
      { headers: { "Cache-Control": "no-store" } },
    );
  if (!env.DB)
    return Response.json(
      { error: "Journal database unavailable." },
      { status: 503 },
    );
  const row = await env.DB.prepare(
    "SELECT document,revision FROM journals WHERE owner=?",
  )
    .bind(user.userId)
    .first<{ document: string; revision: number }>();
  return Response.json(
    {
      mode: "account",
      email: user.email,
      revision: row?.revision ?? 0,
      journal: row ? JSON.parse(row.document) : blank(),
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
export async function PUT(req: Request) {
  const user = await getChatGPTUser();
  if (!user || !env.DB) return new Response(null, { status: 403 });
  const raw = await req.text();
  if (raw.length > 4000000) return new Response(null, { status: 413 });
  const { revision, journal } = JSON.parse(raw);
  if (
    !Number.isSafeInteger(revision) ||
    revision < 0 ||
    !journal ||
    typeof journal !== "object" ||
    !Object.keys(blank()).every(
      (k) => k === "water" || k === "supplements" || k in journal,
    ) ||
    (journal.water !== undefined && !Array.isArray(journal.water)) ||
    (journal.supplements !== undefined && !Array.isArray(journal.supplements))
  )
    return new Response(null, { status: 400 });
  const document = JSON.stringify(journal);
  const result =
    revision === 0
      ? await env.DB.prepare(
          "INSERT INTO journals(owner,revision,document) VALUES(?,1,?) ON CONFLICT(owner) DO NOTHING",
        )
          .bind(user.userId, document)
          .run()
      : await env.DB.prepare(
          "UPDATE journals SET revision=revision+1, document=? WHERE owner=? AND revision=?",
        )
          .bind(document, user.userId, revision)
          .run();
  return Response.json(
    { revision: revision + 1 },
    { status: result.meta.changes === 1 ? 200 : 409 },
  );
}
