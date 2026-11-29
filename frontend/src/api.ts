const API_URL = import.meta.env.VITE_API_URL;

export type Todo = {
    id: number;
    title: string;
    isDone: boolean;
};

export async function getTodos(): Promise<Todo[]> {
    const res = await fetch(`${API_URL}/api/todos`);
    if (!res.ok) throw new Error("Todo'lar alınamadı");
    return res.json();
}

export async function createTodo(title: string): Promise<Todo> {
    const res = await fetch(`${API_URL}/api/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title }),
    });
    if (!res.ok) throw new Error("Todo eklenemedi");
    return res.json();
}

export async function updateTodo(todo: Todo): Promise<void> {
    const res = await fetch(`${API_URL}/api/todos/${todo.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(todo),
    });
    if (!res.ok) throw new Error("Todo güncellenemedi");
}

export async function deleteTodo(id: number): Promise<void> {
    const res = await fetch(`${API_URL}/api/todos/${id}`, {
        method: "DELETE",
    });
    if (!res.ok) throw new Error("Todo silinemedi");
}

export type Employee = {
    id: number;
    fullName: string;
    monthlySalary: number;
};

export async function getEmployees(): Promise<Employee[]> {
    const res = await fetch(`${API_URL}/api/employees`);
    if (!res.ok) throw new Error("Personel listesi alınamadı");
    return res.json();
}

export async function createEmployee(
    fullName: string,
    monthlySalary: number
): Promise<Employee> {
    const res = await fetch(`${API_URL}/api/employees`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, monthlySalary }),
    });
    if (!res.ok) throw new Error("Personel eklenemedi");
    return res.json();
}

export async function deleteEmployee(id: number): Promise<void> {
    const res = await fetch(`${API_URL}/api/employees/${id}`, {
        method: "DELETE",
    });
    if (!res.ok) throw new Error("Personel silinemedi");
}

export type WorkSession = {
    id: number;
    employeeId: number;
    startedAt: string;
    endedAt: string | null;
};

export async function getWorkSessions(
    employeeId: number
): Promise<WorkSession[]> {
    const res = await fetch(
        `${API_URL}/api/employees/${employeeId}/worksessions`
    );
    if (!res.ok) throw new Error("Mesai kayıtları alınamadı");
    return res.json();
}

export async function startWork(employeeId: number): Promise<WorkSession> {
    const res = await fetch(
        `${API_URL}/api/employees/${employeeId}/worksessions/start`,
        { method: "POST" }
    );
    if (!res.ok) throw new Error((await res.text()) || "İşe başlanamadı");
    return res.json();
}

export async function endWork(employeeId: number): Promise<WorkSession> {
    const res = await fetch(
        `${API_URL}/api/employees/${employeeId}/worksessions/end`,
        { method: "POST" }
    );
    if (!res.ok) throw new Error((await res.text()) || "İşi bitirme başarısız");
    return res.json();
}