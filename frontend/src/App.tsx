import { useState } from "react";
import Employees from "./Employees";
import Overview from "./Overview";
import Tasks from "./Tasks";

type Page = "overview" | "employees" | "tasks";

function App() {
    const [page, setPage] = useState<Page>("overview");

    return (
        <main className={page === "tasks" ? "app wide" : "app"}>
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
                    className={page === "tasks" ? "active" : ""}
                    onClick={() => setPage("tasks")}
                >
                    Görevler
                </button>
            </nav>

            {page === "overview" && <Overview />}
            {page === "employees" && <Employees />}
            {page === "tasks" && <Tasks />}
        </main>
    );
}

export default App;
