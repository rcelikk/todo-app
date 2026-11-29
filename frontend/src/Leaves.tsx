import { useEffect, useState } from "react";
import {
    createLeave,
    deleteLeave,
    getLeaves,
    type Employee,
    type Leave,
} from "./api";

type Props = {
    employee: Employee;
};

function formatDate(date: string) {
    return new Date(date).toLocaleDateString("tr-TR", { timeZone: "UTC" });
}

function dayCount(start: string, end: string) {
    const ms = new Date(end).getTime() - new Date(start).getTime();
    return Math.round(ms / 86400000) + 1;
}

function Leaves({ employee }: Props) {
    const [leaves, setLeaves] = useState<Leave[]>([]);
    const [startDate, setStartDate] = useState("");
    const [endDate, setEndDate] = useState("");
    const [isPaid, setIsPaid] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        getLeaves(employee.id)
            .then(setLeaves)
            .catch(() => setError("İzinler alınamadı. API çalışıyor mu?"));
    }, [employee.id]);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        if (!startDate || !endDate) return;

        try {
            setError("");
            const created = await createLeave(
                employee.id,
                startDate,
                endDate,
                isPaid
            );
            setLeaves([created, ...leaves]);
            setStartDate("");
            setEndDate("");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Bir hata oluştu");
        }
    }

    async function handleDelete(id: number) {
        try {
            setError("");
            await deleteLeave(employee.id, id);
            setLeaves(leaves.filter((l) => l.id !== id));
        } catch (err) {
            setError(err instanceof Error ? err.message : "Bir hata oluştu");
        }
    }

    return (
        <section className="worklog">
            <h2>{employee.fullName} - İzinler</h2>

            <form className="todo-form" onSubmit={handleSubmit}>
                <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                />
                <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                />
                <label>
                    <input
                        type="checkbox"
                        checked={isPaid}
                        onChange={(e) => setIsPaid(e.target.checked)}
                    />
                    Ücretli
                </label>
                <button type="submit">Ekle</button>
            </form>

            {error && <p className="error">{error}</p>}

            {leaves.length === 0 && <p className="empty">Henüz izin yok.</p>}

            <ul className="todo-list">
                {leaves.map((l) => (
                    <li key={l.id} className="todo">
                        <span>
                            {formatDate(l.startDate)} → {formatDate(l.endDate)} (
                            {dayCount(l.startDate, l.endDate)} gün)
                        </span>
                        <span>{l.isPaid ? "Ücretli" : "Ücretsiz"}</span>
                        <button className="delete" onClick={() => handleDelete(l.id)}>
                            Sil
                        </button>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default Leaves;
