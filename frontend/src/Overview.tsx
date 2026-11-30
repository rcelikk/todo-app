import { useEffect, useState } from "react";
import { getSummary, type Summary } from "./api";

function money(value: number) {
    return (
        value.toLocaleString("tr-TR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }) + " ₺"
    );
}

function Overview() {
    const [summary, setSummary] = useState<Summary | null>(null);
    const [error, setError] = useState("");

    useEffect(() => {
        getSummary()
            .then(setSummary)
            .catch(() => setError("Özet alınamadı. API çalışıyor mu?"));
    }, []);

    return (
        <>
            <h1>Özet</h1>

            {error && <p className="error">{error}</p>}

            {summary && (
                <div className="cards">
                    <div className="card">
                        <span className="card-value">{summary.activeEmployees}</span>
                        <span className="card-label">Aktif personel</span>
                    </div>
                    <div className="card">
                        <span className="card-value">{summary.onLeaveToday}</span>
                        <span className="card-label">Bugün izinde</span>
                    </div>
                    <div className="card">
                        <span className="card-value">{summary.terminated}</span>
                        <span className="card-label">İşten ayrılan</span>
                    </div>
                    <div className="card">
                        <span className="card-value">{money(summary.monthlyPayroll)}</span>
                        <span className="card-label">Aylık maaş yükü</span>
                    </div>
                    <div className="card">
                        <span className="card-value">{summary.tasksInProgress}</span>
                        <span className="card-label">Devam eden görev</span>
                    </div>
                    <div className="card">
                        <span className="card-value">{summary.tasksCompleted}</span>
                        <span className="card-label">Tamamlanan görev</span>
                    </div>
                </div>
            )}
        </>
    );
}

export default Overview;
