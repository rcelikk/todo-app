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
    if (!res.ok) throw new Error((await res.text()) || "Personel eklenemedi");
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

export type Leave = {
    id: number;
    employeeId: number;
    startDate: string;
    endDate: string;
    isPaid: boolean;
    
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
    paidLeaveDays: number;
    unpaidLeaveDays: number;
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
    totalEmployees: number;
    workingNow: number;
    onLeaveToday: number;
    monthlyPayroll: number;
};

export async function getSummary(): Promise<Summary> {
    const res = await fetch(`${API_URL}/api/summary`);
    if (!res.ok) throw new Error("Özet alınamadı");
    return res.json();
}
