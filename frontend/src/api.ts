const API_URL = import.meta.env.VITE_API_URL;

export type Todo = {
    id: number;
    title: string;
    isDone: boolean;
    employeeId: number | null;
    startedAt: string | null;
    completedAt: string | null;
};

export async function getTodos(): Promise<Todo[]> {
    const res = await fetch(`${API_URL}/api/todos`);
    if (!res.ok) throw new Error("Görevler alınamadı");
    return res.json();
}

export async function createTodo(
    title: string,
    employeeId: number | null
): Promise<Todo> {
    const res = await fetch(`${API_URL}/api/todos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, employeeId }),
    });
    if (!res.ok) throw new Error((await res.text()) || "Görev eklenemedi");
    return res.json();
}

export async function updateTodo(todo: Todo): Promise<void> {
    const res = await fetch(`${API_URL}/api/todos/${todo.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            id: todo.id,
            title: todo.title,
            employeeId: todo.employeeId,
        }),
    });
    if (!res.ok) throw new Error((await res.text()) || "Görev güncellenemedi");
}

async function changeTodoStatus(
    id: number,
    action: "start" | "complete" | "reopen"
): Promise<Todo> {
    const res = await fetch(`${API_URL}/api/todos/${id}/${action}`, {
        method: "POST",
    });
    if (!res.ok) throw new Error((await res.text()) || "İşlem başarısız");
    return res.json();
}

export function startTodo(id: number): Promise<Todo> {
    return changeTodoStatus(id, "start");
}

export function completeTodo(id: number): Promise<Todo> {
    return changeTodoStatus(id, "complete");
}

export function reopenTodo(id: number): Promise<Todo> {
    return changeTodoStatus(id, "reopen");
}

export async function deleteTodo(id: number): Promise<void> {
    const res = await fetch(`${API_URL}/api/todos/${id}`, {
        method: "DELETE",
    });
    if (!res.ok) throw new Error("Görev silinemedi");
}

export type Employee = {
    id: number;
    fullName: string;
    monthlySalary: number;
    hireDate: string;
    terminationDate: string | null;
};

export type NewEmployee = Omit<Employee, "id">;

export async function getEmployees(): Promise<Employee[]> {
    const res = await fetch(`${API_URL}/api/employees`);
    if (!res.ok) throw new Error("Personel listesi alınamadı");
    return res.json();
}

export async function createEmployee(employee: NewEmployee): Promise<Employee> {
    const res = await fetch(`${API_URL}/api/employees`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(employee),
    });
    if (!res.ok) throw new Error((await res.text()) || "Personel eklenemedi");
    return res.json();
}

export async function deleteEmployee(id: number): Promise<void> {
    const res = await fetch(`${API_URL}/api/employees/${id}`, {
        method: "DELETE",
    });
    if (!res.ok) throw new Error("Personel silinemedi");
}

export type Leave = {
    id: number;
    employeeId: number;
    startDate: string;
    endDate: string;
    isPaid: boolean;
    
};

export async function getLeaves(
    employeeId: number
): Promise<Leave[]> {
    const res = await fetch(
        `${API_URL}/api/employees/${employeeId}/leaves`
    );
    if (!res.ok) throw new Error("İzin kayıtları alınamadı");
    return res.json();
}

export async function createLeave(
    employeeId: number,
    startDate: string,
    endDate: string,
    isPaid: boolean
): Promise<Leave> {
    const res = await fetch(`${API_URL}/api/employees/${employeeId}/leaves`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ startDate, endDate, isPaid }),
    });
    if (!res.ok) throw new Error((await res.text()) || "İzin eklenemedi");
    return res.json();
}

export async function deleteLeave(
    employeeId: number,
    id: number
): Promise<void> {
    const res = await fetch(
        `${API_URL}/api/employees/${employeeId}/leaves/${id}`,
        { method: "DELETE" }
    );
    if (!res.ok) throw new Error("İzin silinemedi");
}

export type Salary = {
    monthlySalary: number;
    workedDays: number;
    paidLeaveDays: number;
    unpaidLeaveDays: number;
    earnedSalary: number;
    deduction: number;
    netSalary: number;
};

export async function getSalary(
    employeeId: number,
    year: number,
    month: number
): Promise<Salary> {
    const res = await fetch(
        `${API_URL}/api/employees/${employeeId}/salary?year=${year}&month=${month}`
    );
    if (!res.ok) throw new Error((await res.text()) || "Maaş hesaplanamadı");
    return res.json();
}

export async function updateEmployee(employee: Employee): Promise<void> {
    const res = await fetch(`${API_URL}/api/employees/${employee.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(employee),
    });
    if (!res.ok) throw new Error((await res.text()) || "Personel güncellenemedi");
}

export type Summary = {
    activeEmployees: number;
    onLeaveToday: number;
    terminated: number;
    monthlyPayroll: number;
    tasksInProgress: number;
    tasksCompleted: number;
};

export async function getSummary(): Promise<Summary> {
    const res = await fetch(`${API_URL}/api/summary`);
    if (!res.ok) throw new Error("Özet alınamadı");
    return res.json();
}
