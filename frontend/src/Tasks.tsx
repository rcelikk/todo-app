import { useEffect, useState } from "react";
import {
    completeTodo,
    createTodo,
    deleteTodo,
    getEmployees,
    getTodos,
    reopenTodo,
    startTodo,
    updateTodo,
    type Employee,
    type Todo,
} from "./api";

type Status = "todo" | "inprogress" | "done";

const COLUMNS: { status: Status; title: string }[] = [
    { status: "todo", title: "Yapılacak" },
    { status: "inprogress", title: "Devam ediyor" },
    { status: "done", title: "Tamamlandı" },
];

function errorMessage(err: unknown) {
    return err instanceof Error ? err.message : "Bir hata oluştu";
}

function statusOf(task: Todo): Status {
    if (task.isDone) return "done";
    if (task.startedAt) return "inprogress";
    return "todo";
}

function isActive(emp: Employee) {
    const today = new Date().toLocaleDateString("sv-SE");
    return !(emp.terminationDate && emp.terminationDate < today);
}

function formatTime(iso: string) {
    return new Date(iso).toLocaleString("tr-TR", {
        dateStyle: "short",
        timeStyle: "short",
    });
}

function formatDuration(start: string, end: string) {
    const minutes = Math.max(
        0,
        Math.round((new Date(end).getTime() - new Date(start).getTime()) / 60000)
    );
    return `${Math.floor(minutes / 60)} sa ${minutes % 60} dk`;
}

function Tasks() {
    const [tasks, setTasks] = useState<Todo[]>([]);
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [title, setTitle] = useState("");
    const [assigneeId, setAssigneeId] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        Promise.all([getTodos(), getEmployees()])
            .then(([loadedTasks, loadedEmployees]) => {
                setTasks(loadedTasks);
                setEmployees(loadedEmployees);
            })
            .catch(() => setError("Görevler alınamadı. API çalışıyor mu?"));
    }, []);

    async function run(action: () => Promise<void>) {
        try {
            setError("");
            await action();
        } catch (err) {
            setError(errorMessage(err));
        }
    }

    function replaceTask(updated: Todo) {
        setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!title.trim()) return;

        await run(async () => {
            const created = await createTodo(
                title.trim(),
                assigneeId ? Number(assigneeId) : null
            );
            setTasks((prev) => [...prev, created]);
            setTitle("");
        });
    }

    async function handleStart(task: Todo) {
        await run(async () => replaceTask(await startTodo(task.id)));
    }

    async function handleComplete(task: Todo) {
        await run(async () => replaceTask(await completeTodo(task.id)));
    }

    async function handleReopen(task: Todo) {
        await run(async () => replaceTask(await reopenTodo(task.id)));
    }

    async function handleAssign(task: Todo, value: string) {
        await run(async () => {
            const updated = { ...task, employeeId: value ? Number(value) : null };
            await updateTodo(updated);
            replaceTask(updated);
        });
    }

    async function handleDelete(task: Todo) {
        if (!window.confirm(`"${task.title}" görevi silinsin mi?`)) return;

        await run(async () => {
            await deleteTodo(task.id);
            setTasks((prev) => prev.filter((t) => t.id !== task.id));
        });
    }

    return (
        <>
            <h1>Görevler</h1>

            <form className="todo-form" onSubmit={handleSubmit}>
                <input
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Yeni görev..."
                />
                <select
                    value={assigneeId}
                    onChange={(e) => setAssigneeId(e.target.value)}
                >
                    <option value="">Atanmamış</option>
                    {employees.filter(isActive).map((emp) => (
                        <option key={emp.id} value={emp.id}>
                            {emp.fullName}
                        </option>
                    ))}
                </select>
                <button type="submit">Ekle</button>
            </form>

            {error && <p className="error">{error}</p>}

            <div className="board">
                {COLUMNS.map((column) => {
                    const items = tasks.filter((t) => statusOf(t) === column.status);

                    return (
                        <section key={column.status} className="column">
                            <h2>
                                {column.title} <span className="count">{items.length}</span>
                            </h2>

                            {items.length === 0 && <p className="empty">Görev yok.</p>}

                            {items.map((task) => (
                                <article key={task.id} className="task">
                                    <p className="task-title">{task.title}</p>

                                    <select
                                        className="assignee"
                                        value={task.employeeId ?? ""}
                                        onChange={(e) => handleAssign(task, e.target.value)}
                                    >
                                        <option value="">Atanmamış</option>
                                        {employees
                                            .filter((emp) => isActive(emp) || emp.id === task.employeeId)
                                            .map((emp) => (
                                                <option key={emp.id} value={emp.id}>
                                                    {emp.fullName}
                                                </option>
                                            ))}
                                    </select>

                                    {task.startedAt && (
                                        <p className="task-meta">
                                            Başladı: {formatTime(task.startedAt)}
                                        </p>
                                    )}
                                    {task.completedAt && (
                                        <p className="task-meta">
                                            Bitti: {formatTime(task.completedAt)}
                                        </p>
                                    )}
                                    {task.startedAt && task.completedAt && (
                                        <p className="task-meta">
                                            Süre: {formatDuration(task.startedAt, task.completedAt)}
                                        </p>
                                    )}

                                    <div className="task-actions">
                                        {column.status === "todo" && (
                                            <>
                                                <button
                                                    className="primary"
                                                    onClick={() => handleStart(task)}
                                                >
                                                    Başlat
                                                </button>
                                                <button
                                                    className="secondary"
                                                    onClick={() => handleComplete(task)}
                                                >
                                                    Bitir
                                                </button>
                                            </>
                                        )}
                                        {column.status === "inprogress" && (
                                            <button
                                                className="primary"
                                                onClick={() => handleComplete(task)}
                                            >
                                                Bitir
                                            </button>
                                        )}
                                        {column.status === "done" && (
                                            <button
                                                className="secondary"
                                                onClick={() => handleReopen(task)}
                                            >
                                                Yeniden aç
                                            </button>
                                        )}
                                        <button className="delete" onClick={() => handleDelete(task)}>
                                            Sil
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </section>
                    );
                })}
            </div>
        </>
    );
}

export default Tasks;
