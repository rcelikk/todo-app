import { useEffect, useState } from "react";
import {
    createEmployee,
    deleteEmployee,
    getEmployees,
    updateEmployee,
    type Employee,
} from "./api";
import WorkLog from "./WorkLog";
import Leaves from "./Leaves";
import SalaryCalc from "./SalaryCalc";

function errorMessage(err: unknown) {
    return err instanceof Error ? err.message : "Bir hata oluştu";
}

function Employees() {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [fullName, setFullName] = useState("");
    const [salary, setSalary] = useState("");
    const [search, setSearch] = useState("");
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editName, setEditName] = useState("");
    const [editSalary, setEditSalary] = useState("");
    const [error, setError] = useState("");

    const selected = employees.find((emp) => emp.id === selectedId);
    const query = search.trim().toLocaleLowerCase("tr-TR");
    const visible = employees.filter((emp) =>
        emp.fullName.toLocaleLowerCase("tr-TR").includes(query)
    );

    useEffect(() => {
        getEmployees()
            .then(setEmployees)
            .catch(() => setError("Personel listesi alınamadı. API çalışıyor mu?"));
    }, []);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!fullName.trim() || !salary) return;

        try {
            setError("");
            const created = await createEmployee(fullName.trim(), Number(salary));
            setEmployees([...employees, created]);
            setFullName("");
            setSalary("");
        } catch (err) {
            setError(errorMessage(err));
        }
    }

    function startEdit(emp: Employee) {
        setEditingId(emp.id);
        setEditName(emp.fullName);
        setEditSalary(String(emp.monthlySalary));
    }

    async function handleSave(emp: Employee) {
        if (!editName.trim() || !editSalary) return;

        try {
            setError("");
            const updated: Employee = {
                ...emp,
                fullName: editName.trim(),
                monthlySalary: Number(editSalary),
            };
            await updateEmployee(updated);
            setEmployees(employees.map((e) => (e.id === emp.id ? updated : e)));
            setEditingId(null);
        } catch (err) {
            setError(errorMessage(err));
        }
    }

    async function handleDelete(emp: Employee) {
        const ok = window.confirm(
            `${emp.fullName} silinsin mi? Mesai ve izin kayıtları da silinir.`
        );
        if (!ok) return;

        try {
            setError("");
            await deleteEmployee(emp.id);
            setEmployees(employees.filter((e) => e.id !== emp.id));
        } catch (err) {
            setError(errorMessage(err));
        }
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

            {error && <p className="error">{error}</p>}

            {employees.length > 0 && (
                <input
                    className="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Personel ara..."
                />
            )}

            {employees.length === 0 && <p className="empty">Henüz personel yok.</p>}
            {employees.length > 0 && visible.length === 0 && (
                <p className="empty">Aramayla eşleşen personel yok.</p>
            )}

            <ul className="todo-list">
                {visible.map((emp) => (
                    <li
                        key={emp.id}
                        className={emp.id === selectedId ? "todo selected" : "todo"}
                    >
                        {editingId === emp.id ? (
                            <>
                                <input
                                    className="edit-input"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                />
                                <input
                                    className="edit-input"
                                    type="number"
                                    value={editSalary}
                                    onChange={(e) => setEditSalary(e.target.value)}
                                />
                                <button className="secondary" onClick={() => handleSave(emp)}>
                                    Kaydet
                                </button>
                                <button
                                    className="secondary"
                                    onClick={() => setEditingId(null)}
                                >
                                    İptal
                                </button>
                            </>
                        ) : (
                            <>
                                <span>{emp.fullName}</span>
                                <span>{emp.monthlySalary.toLocaleString("tr-TR")} ₺</span>
                                <button
                                    className="secondary"
                                    onClick={() => setSelectedId(emp.id)}
                                >
                                    Detay
                                </button>
                                <button className="secondary" onClick={() => startEdit(emp)}>
                                    Düzenle
                                </button>
                                <button className="delete" onClick={() => handleDelete(emp)}>
                                    Sil
                                </button>
                            </>
                        )}
                    </li>
                ))}
            </ul>

            {selected && (
                <>
                    <WorkLog employee={selected} />
                    <Leaves employee={selected} />
                    <SalaryCalc key={selected.id} employee={selected} />
                </>
            )}
        </>
    );
}

export default Employees;
