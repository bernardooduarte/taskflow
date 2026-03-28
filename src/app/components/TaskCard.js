"use client";

const priorityColors = {
    low: "border-green-500",
    medium: "border-yellow-500",
    high: "border-red-500",
};

const priorityLabels = {
    low: "Baixa",
    medium: "Média",
    high: "Alta",
};

export default function TaskCard({ task, onUpdate }) {
    const priority = task?.priority ?? "medium";
    const isCompleted = Boolean(task?.completed);

    async function toggleComplete() {
        await fetch(`/api/tasks/${task.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ completed: !isCompleted }),
        });
        onUpdate();
    }

    return (
        <div className={`bg-gray-900 border-l-4 ${priorityColors[priority]} p-4 rounded-xl flex justify-between items-start`}>
            <div>
                <p className={`font-semibold ${isCompleted ? "line-through text-gray-500" : "text-white"}`}>
                    {task.title}
                </p>
                {task.description && (
                    <p className="text-sm text-gray-400 mt-1">{task.description}</p>
                )}
                <span className="text-xs text-gray-500 mt-2 block">
                    Prioridade: {priorityLabels[priority]}
                </span>
            </div>
            <button
                onClick={toggleComplete}
                className={`text-sm px-3 py-1 rounded-lg transition ${isCompleted
                        ? "bg-gray-700 text-gray-300 hover:bg-gray-600"
                        : "bg-blue-600 hover:bg-blue-700 text-white"
                    }`}
            >
                {isCompleted ? "Desfazer" : "Concluir"}
            </button>
        </div>
    );
}