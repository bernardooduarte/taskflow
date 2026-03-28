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

function getUserCandidates(session) {
    const userId = session?.user?.id;
    const email = session?.user?.email;
    const base = userId || email || "anonymous";
    return [String(base), normalizeToUuid(base)];
}

export async function GET() {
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
    if (!session || !session?.user?.id) {
        return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const [rawUserId, uuidUserId] = getUserCandidates(session);

    let { data, error } = await supabaseServer
        .from("tasks")
        .select("*")
        .eq("user_id", rawUserId)
        .order("created_at", { ascending: false });

    const invalidUuidInFilter =
        error?.code === "22P02" ||
        /invalid input syntax for type uuid/i.test(error?.message ?? "");

    if (error && invalidUuidInFilter) {
        ({ data, error } = await supabaseServer
            .from("tasks")
            .select("*")
            .eq("user_id", uuidUserId)
            .order("created_at", { ascending: false }));
    }

    if (error) {
        return NextResponse.json({ error: error.message, code: error.code }, { status: 500 });
    }
    return NextResponse.json(data);
}

export async function POST(req) {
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
    if (!session || !session?.user?.id) {
        return NextResponse.json({ error: "Não autenticado" }, { status: 401 });
    }

    const [rawUserId, uuidUserId] = getUserCandidates(session);

    const body = await req.json();
    if (!body?.title?.trim()) {
        return NextResponse.json({ error: "Título é obrigatório" }, { status: 400 });
    }

    let { data, error } = await supabaseServer.from("tasks").insert({
        user_id: rawUserId,
        title: body.title.trim(),
        description: body.description ?? "",
        priority: body.priority ?? "medium",
        completed: false,
    }).select();

    const missingColumn =
        error?.code === "42703" ||
        /column .* does not exist/i.test(error?.message ?? "");

    if (error && missingColumn) {
        ({ data, error } = await supabaseServer
            .from("tasks")
            .insert({
                user_id: rawUserId,
                title: body.title.trim(),
                completed: false,
            })
            .select());
    }

    const invalidUuidOnInsert =
        error?.code === "22P02" ||
        /invalid input syntax for type uuid/i.test(error?.message ?? "");

    if (error && invalidUuidOnInsert) {
        ({ data, error } = await supabaseServer
            .from("tasks")
            .insert({
                user_id: uuidUserId,
                title: body.title.trim(),
                description: body.description ?? "",
                priority: body.priority ?? "medium",
                completed: false,
            })
            .select());
    }

    if (error) {
        return NextResponse.json(
            { error: error.message, code: error.code, details: error.details },
            { status: 500 }
        );
    }

    if (!data?.[0]) {
        return NextResponse.json({ error: "Falha ao criar tarefa" }, { status: 500 });
    }

    return NextResponse.json(data[0]);
}