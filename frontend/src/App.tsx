import { useEffect, useState } from "react";
import Employees from "./Employees";
import Overview from "./Overview";
import {
    createTodo,
    deleteTodo,
    getTodos,
    updateTodo,
    type Todo,
} from "./api";

type Page = "overview" | "employees" | "todos";

function errorMessage(err: unknown) {
    return err instanceof Error ? err.message : "Bir hata oluştu";
}

function App() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [title, setTitle] = useState("");
    const [error, setError] = useState("");
    const [page, setPage] = useState<Page>("overview");

    useEffect(() => {
        getTodos()
            .then(setTodos)
            .catch(() => setError("Görevler alınamadı. API çalışıyor mu?"));
    }, []);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!title.trim()) return;

        try {
            setError("");
            const created = await createTodo(title.trim());
            setTodos([...todos, created]);
            setTitle("");
        } catch (err) {
            setError(errorMessage(err));
        }
    }

    async function handleToggle(todo: Todo) {
        try {
            setError("");
            const updated = { ...todo, isDone: !todo.isDone };
            await updateTodo(updated);
            setTodos(todos.map((t) => (t.id === todo.id ? updated : t)));
        } catch (err) {
            setError(errorMessage(err));
        }
    }

    async function handleDelete(id: number) {
        try {
            setError("");
            await deleteTodo(id);
            setTodos(todos.filter((t) => t.id !== id));
        } catch (err) {
            setError(errorMessage(err));
        }
    }

    return (
        <main className="app">
            <nav className="tabs">
                <button
                    className={page === "overview" ? "active" : ""}
                    onClick={() => setPage("overview")}
                >
                    Özet
                </button>
                <button
                    className={page === "employees" ? "active" : ""}
                    onClick={() => setPage("employees")}
                >
                    Personel
                </button>
                <button
                    className={page === "todos" ? "active" : ""}
                    onClick={() => setPage("todos")}
                >
                    Todo'lar
                </button>
            </nav>

            {page === "overview" && <Overview />}

            {page === "employees" && <Employees />}

            {page === "todos" && (
                <>
                    <h1>Todo'lar</h1>

                    <form className="todo-form" onSubmit={handleSubmit}>
                        <input
                            value={title}
                            onChange={(e) => setTitle(e.target.value)}
                            placeholder="Yeni görev..."
                        />
                        <button type="submit">Ekle</button>
                    </form>

                    {error && <p className="error">{error}</p>}

                    {todos.length === 0 && <p className="empty">Henüz görev yok.</p>}

                    <ul className="todo-list">
                        {todos.map((todo) => (
                            <li key={todo.id} className={todo.isDone ? "todo done" : "todo"}>
                                <input
                                    type="checkbox"
                                    checked={todo.isDone}
                                    onChange={() => handleToggle(todo)}
                                />
                                <span>{todo.title}</span>
                                <button className="delete" onClick={() => handleDelete(todo.id)}>
                                    Sil
                                </button>
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </main>
    );
}

export default App;
