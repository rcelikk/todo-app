import { useEffect, useState } from "react";
import Employees from "./Employees";
import {
    createTodo,
    deleteTodo,
    getTodos,
    updateTodo,
    type Todo,
} from "./api";

function App() {
    const [todos, setTodos] = useState<Todo[]>([]);
    const [title, setTitle] = useState("");
    const [page, setPage] = useState<"todos" | "employees">("todos");

    useEffect(() => {
        getTodos().then(setTodos);
    }, []);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!title.trim()) return;

        const created = await createTodo(title.trim());
        setTodos([...todos, created]);
        setTitle("");
    }

    async function handleToggle(todo: Todo) {
        const updated = { ...todo, isDone: !todo.isDone };
        await updateTodo(updated);
        setTodos(todos.map((t) => (t.id === todo.id ? updated : t)));
    }

    async function handleDelete(id: number) {
        await deleteTodo(id);
        setTodos(todos.filter((t) => t.id !== id));
    }


    return (
        <main className="app">
            <nav className="tabs">
                <button
                    className={page === "todos" ? "active" : ""}
                    onClick={() => setPage("todos")}
                >
                    Todo'lar
                </button>
                <button
                    className={page === "employees" ? "active" : ""}
                    onClick={() => setPage("employees")}
                >
                    Personel
                </button>
            </nav>

            {page === "todos" ? (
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
            ) : (
                <Employees />
            )}
        </main>
    );
}

export default App;