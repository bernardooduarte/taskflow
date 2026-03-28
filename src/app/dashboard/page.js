"use client";
import { useSession, signOut } from "next-auth/react";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import TaskForm from "@/app/components/TaskForm";
import TaskCard from "@/app/components/TaskCard";
import Sidebar from "@/app/components/Sidebar";

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [tasks, setTasks] = useState([]);
  const [createError, setCreateError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") router.push("/");
  }, [status]);

  useEffect(() => {
    if (session) fetchTasks();
  }, [session]);

  async function fetchTasks() {
    const res = await fetch("/api/tasks");
    const data = await res.json();
    setTasks(Array.isArray(data) ? data : []);
  }

  async function addTask(task) {
    setCreateError("");
    const res = await fetch("/api/tasks", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(task),
    });
    const newTask = await res.json();
    if (!res.ok || !newTask || newTask.error) {
      setCreateError(newTask?.error || "Não foi possível criar a tarefa.");
      if (newTask?.code) {
        console.error("POST /api/tasks failed", newTask);
      }
      fetchTasks();
      return;
    }
    setTasks((prev) => [newTask, ...prev]);
  }

  if (status === "loading") return <p className="text-white p-8">Carregando...</p>;

  return (
    <div className="flex min-h-screen">
      <Sidebar username={session?.user?.username} />
      <main className="flex-1 p-8 space-y-6">
        <div className="flex justify-between items-center">
          <h1 className="text-2xl font-bold">Minhas Tarefas</h1>
          <button
            onClick={() => signOut()}
            className="text-sm text-gray-400 hover:text-white transition"
          >
            Sair
          </button>
        </div>
        <TaskForm onAdd={addTask} />
        {createError && <p className="text-sm text-red-400">{createError}</p>}
        <div className="space-y-3">
          {tasks.map((task, index) => (
            <TaskCard
              key={task?.id ?? `${task?.title ?? "task"}-${task?.created_at ?? ""}-${index}`}
              task={task}
              onUpdate={fetchTasks}
            />
          ))}
        </div>
      </main>
    </div>
  );
}