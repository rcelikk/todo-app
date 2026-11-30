import { useEffect, useState } from "react";
import {
    createEmployee,
    deleteEmployee,
    getEmployees,
    updateEmployee,
    type Employee,
} from "./api";
import Leaves from "./Leaves";
import SalaryCalc from "./SalaryCalc";

function errorMessage(err: unknown) {
    return err instanceof Error ? err.message : "Bir hata oluştu";
}

function formatDate(date: string) {
    return new Date(date).toLocaleDateString("tr-TR", { timeZone: "UTC" });
}

function todayLocal() {
    return new Date().toLocaleDateString("sv-SE");
}

function statusOf(emp: Employee) {
    const today = todayLocal();
    if (emp.hireDate > today) {
        return { label: "Başlamadı", className: "badge pending" };
    }
    if (emp.terminationDate && emp.terminationDate < today) {
        return { label: "Ayrıldı", className: "badge ended" };
    }
    return { label: "Aktif", className: "badge active" };
}

function Employees() {
    const [employees, setEmployees] = useState<Employee[]>([]);
    const [fullName, setFullName] = useState("");
    const [salary, setSalary] = useState("");
    const [hireDate, setHireDate] = useState(todayLocal);
    const [search, setSearch] = useState("");
    const [selectedId, setSelectedId] = useState<number | null>(null);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [editName, setEditName] = useState("");
    const [editSalary, setEditSalary] = useState("");
    const [editHire, setEditHire] = useState("");
    const [editTermination, setEditTermination] = useState("");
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
        if (!fullName.trim() || !salary || !hireDate) return;

        try {
            setError("");
            const created = await createEmployee({
                fullName: fullName.trim(),
                monthlySalary: Number(salary),
                hireDate,
                terminationDate: null,
            });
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
        setEditHire(emp.hireDate);
        setEditTermination(emp.terminationDate ?? "");
    }

    async function handleSave(emp: Employee) {
        if (!editName.trim() || !editSalary || !editHire) return;

        try {
            setError("");
            const updated: Employee = {
                ...emp,
                fullName: editName.trim(),
                monthlySalary: Number(editSalary),
                hireDate: editHire,
                terminationDate: editTermination || null,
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
            `${emp.fullName} silinsin mi? İzin kayıtları da silinir.`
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
                <label className="field">
                    İşe giriş
                    <input
                        type="date"
                        value={hireDate}
                        onChange={(e) => setHireDate(e.target.value)}
                    />
                </label>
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
                {visible.map((emp) => {
                    const status = statusOf(emp);
                    return (
                        <li
                            key={emp.id}
                            className={emp.id === selectedId ? "todo selected" : "todo"}
                        >
                            {editingId === emp.id ? (
                                <div className="edit-grid">
                                    <input
                                        className="edit-input"
                                        value={editName}
                                        onChange={(e) => setEditName(e.target.value)}
                                        placeholder="Ad Soyad"
                                    />
                                    <input
                                        className="edit-input"
                                        type="number"
                                        value={editSalary}
                                        onChange={(e) => setEditSalary(e.target.value)}
                                        placeholder="Aylık maaş"
                                    />
                                    <label className="field">
                                        İşe giriş
                                        <input
                                            type="date"
                                            value={editHire}
                                            onChange={(e) => setEditHire(e.target.value)}
                                        />
                                    </label>
                                    <label className="field">
                                        İşten ayrılış
                                        <input
                                            type="date"
                                            value={editTermination}
                                            min={editHire}
                                            onChange={(e) => setEditTermination(e.target.value)}
                                        />
                                    </label>
                                    <div className="row-actions">
                                        <button
                                            className="secondary"
                                            onClick={() => handleSave(emp)}
                                        >
                                            Kaydet
                                        </button>
                                        <button
                                            className="secondary"
                                            onClick={() => setEditingId(null)}
                                        >
                                            İptal
                                        </button>
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="emp-info">
                                        <span className="emp-name">
                                            {emp.fullName}{" "}
                                            <span className={status.className}>{status.label}</span>
                                        </span>
                                        <span className="emp-meta">
                                            İşe giriş: {formatDate(emp.hireDate)} · İşten ayrılış:{" "}
                                            {emp.terminationDate
                                                ? formatDate(emp.terminationDate)
                                                : "-"}
                                        </span>
                                    </div>
                                    <span className="emp-salary">
                                        {emp.monthlySalary.toLocaleString("tr-TR")} ₺
                                    </span>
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
                    );
                })}
            </ul>

            {selected && (
                <>
                    <Leaves employee={selected} />
                    <SalaryCalc key={selected.id} employee={selected} />
                </>
            )}
        </>
    );
}

export default Employees;
