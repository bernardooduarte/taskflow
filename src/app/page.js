"use client";
import { signIn, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function Home() {
  const { data: session } = useSession();
  const router = useRouter();

  useEffect(() => {
    if (session) router.push("/dashboard");
  }, [session]);

  return (
    <main className="min-h-screen flex items-center justify-center bg-gray-950">
      <div className="text-center space-y-6">
        <h1 className="text-5xl font-bold text-white">TaskFlow</h1>
        <p className="text-gray-400 text-lg">
          Organize suas tarefas. Entregue seus projetos.
        </p>
        <button
          onClick={() => signIn("github")}
          className="bg-white text-gray-900 font-semibold px-8 py-3 rounded-lg hover:bg-gray-200 transition flex items-center gap-2 mx-auto"
        >
          Entrar com GitHub
        </button>
      </div>
    </main>
  );
}