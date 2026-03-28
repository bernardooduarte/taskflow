"use client";
import { useState } from "react";

export default function TaskForm({ onAdd }) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [priority, setPriority] = useState("medium");

    async function handleSubmit(e) {
        e.preventDefault();
        if (!title.trim()) return;
        await onAdd({ title, description, priority });
        setTitle("");
        setDescription("");
        setPriority("medium");
    }

    return (
        <form onSubmit={handleSubmit} className="bg-gray-900 p-6 rounded-xl space-y-4 border border-gray-800">
            <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Título da tarefa"
                className="w-full bg-gray-800 rounded-lg px-4 py-2 text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-blue-500"
            />
            <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descrição (opcional)"
                rows={2}
                className="w-full bg-gray-800 rounded-lg px-4 py-2 text-white placeholder-gray-500 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            <div className="flex gap-4 items-center">
                <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="bg-gray-800 rounded-lg px-4 py-2 text-white outline-none"
                >
                    <option value="low">Baixa prioridade</option>
                    <option value="medium">Média prioridade</option>
                    <option value="high">Alta prioridade</option>
                </select>
                <button
                    type="submit"
                    className="bg-blue-600 hover:bg-blue-700 px-6 py-2 rounded-lg font-semibold transition"
                >
                    Adicionar
                </button>
            </div>
        </form>
    );
}