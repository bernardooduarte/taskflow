import { getServerSession } from "next-auth";
import { hasSupabaseServerConfig, supabaseServer } from "@/app/lib/supabaseServer";
import { NextResponse } from "next/server";
import { authOptions } from "@/app/api/auth/[...nextauth]/route";
import { createHash } from "crypto";

function normalizeToUuid(value) {
  const clean = String(value || "").toLowerCase();
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(clean)) {
    return clean;
  }

  const hash = createHash("md5").update(clean || "anonymous").digest("hex");
  const bytes = hash.split("");
  bytes[12] = "4";
  bytes[16] = ["8", "9", "a", "b"][parseInt(bytes[16], 16) % 4];
  const hex = bytes.join("");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20, 32)}`;
}

export async function PATCH(req, { params }) {
  if (!hasSupabaseServerConfig || !supabaseServer) {
    return NextResponse.json(
      {
        error:
          "Configuração ausente do Supabase no servidor. Defina NEXT_PUBLIC_SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY no .env.local e reinicie o dev server.",
      },
      { status: 500 }
    );
  }

  const session = await getServerSession(authOptions);
  const rawUserId = session?.user?.id;
  if (!session || !rawUserId) return NextResponse.json({ error: "Não autenticado" }, { status: 401 });

  const body = await req.json();
  const { id: taskId } = await params;

  let { error } = await supabaseServer
    .from("tasks")
    .update(body)
    .eq("id", taskId)
    .eq("user_id", rawUserId);

  const invalidUuidInFilter =
    error?.code === "22P02" ||
    /invalid input syntax for type uuid/i.test(error?.message ?? "");

  if (error && invalidUuidInFilter) {
    ({ error } = await supabaseServer
      .from("tasks")
      .update(body)
      .eq("id", taskId)
      .eq("user_id", normalizeToUuid(rawUserId)));
  }

  if (error) {
    return NextResponse.json({ error: error.message, code: error.code }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}