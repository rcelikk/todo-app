import { useEffect, useState } from "react";
import {
    endWork,
    getWorkSessions,
    startWork,
    type Employee,
    type WorkSession,
} from "./api";

type Props = {
    employee: Employee;
};

function formatTime(iso: string) {
    return new Date(iso).toLocaleString("tr-TR", {
        dateStyle: "short",
        timeStyle: "short",
    });
}

function formatDuration(start: string, end: string | null) {
    if (!end) return "devam ediyor";
    const minutes = Math.round(
        (new Date(end).getTime() - new Date(start).getTime()) / 60000
    );
    return `${Math.floor(minutes / 60)} sa ${minutes % 60} dk`;
}

function WorkLog({ employee }: Props) {
    const [sessions, setSessions] = useState<WorkSession[]>([]);
    const [error, setError] = useState("");

    useEffect(() => {
        getWorkSessions(employee.id)
            .then(setSessions)
            .catch(() => setError("Mesai kayıtları alınamadı. API çalışıyor mu?"));
    }, [employee.id]);

    const isWorking = sessions.some((s) => s.endedAt === null);

    async function handleStart() {
        try {
            setError("");
            const created = await startWork(employee.id);
            setSessions([created, ...sessions]);
        } catch (err) {
            setError(err instanceof Error ? err.message : "Bir hata oluştu");
        }
    }

    async function handleEnd() {
        try {
            setError("");
            const ended = await endWork(employee.id);
            setSessions(sessions.map((s) => (s.id === ended.id ? ended : s)));
        } catch (err) {
            setError(err instanceof Error ? err.message : "Bir hata oluştu");
        }
    }

    return (
        <section className="worklog">
            <h2>{employee.fullName} - Mesai</h2>

            <div className="worklog-actions">
                <button onClick={handleStart} disabled={isWorking}>
                    İşe başla
                </button>
                <button onClick={handleEnd} disabled={!isWorking}>
                    İşi bitir
                </button>
            </div>

            {error && <p className="error">{error}</p>}

            {sessions.length === 0 && <p className="empty">Henüz kayıt yok.</p>}

            <ul className="todo-list">
                {sessions.map((s) => (
                    <li key={s.id} className="todo">
            <span>
              {formatTime(s.startedAt)} →{" "}
                {s.endedAt ? formatTime(s.endedAt) : "..."}
            </span>
                        <span>{formatDuration(s.startedAt, s.endedAt)}</span>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export default WorkLog;