import { useEffect, useState } from "react";
import {
    createEmployee,
    deleteEmployee,
    getEmployees,
    type Employee,
} from "./api";
import WorkLog from "./WorkLog";

function Employees() {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [fullName, setFullName] = useState("");
    const [salary, setSalary] = useState("");
    const [selectedId, setSelectedId] = useState<number | null>(null);

    const selected = employees.find((emp) => emp.id === selectedId);

    useEffect(() => {
        getEmployees().then(setEmployees);
    }, []);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!fullName.trim() || !salary) return;

        const created = await createEmployee(fullName.trim(), Number(salary));
        setEmployees([...employees, created]);
        setFullName("");
        setSalary("");
    }

    async function handleDelete(id: number) {
        await deleteEmployee(id);
        setEmployees(employees.filter((emp) => emp.id !== id));
    }

    return (
        <>
            <h1>Personel</h1>

            <form className="todo-form" onSubmit={handleSubmit}>
                <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Ad Soyad"
                />
                <input
                    type="number"
                    value={salary}
                    onChange={(e) => setSalary(e.target.value)}
                    placeholder="Aylık maaş"
                />
                <button type="submit">Ekle</button>
            </form>

            {employees.length === 0 && <p className="empty">Henüz personel yok.</p>}

            <ul className="todo-list">
                {employees.map((emp) => (
                    <li key={emp.id} className="todo">
                        <span>{emp.fullName}</span>
                        <span>{emp.monthlySalary.toLocaleString("tr-TR")} ₺</span>
                        <button className="secondary" onClick={() => setSelectedId(emp.id)}>
                            Mesai
                        </button>
                        <button className="delete" onClick={() => handleDelete(emp.id)}>
                            Sil
                        </button>
                    </li>
                ))}
            </ul>

            {selected && <WorkLog employee={selected} />}
        </>
    );
}

export default Employees;