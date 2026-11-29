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
                        <span className="card-value">{summary.totalEmployees}</span>
                        <span className="card-label">Toplam personel</span>
                    </div>
                    <div className="card">
                        <span className="card-value">{summary.workingNow}</span>
                        <span className="card-label">Şu an işte</span>
                    </div>
                    <div className="card">
                        <span className="card-value">{summary.onLeaveToday}</span>
                        <span className="card-label">Bugün izinde</span>
                    </div>
                    <div className="card">
                        <span className="card-value">{money(summary.monthlyPayroll)}</span>
                        <span className="card-label">Toplam aylık maaş</span>
                    </div>
                </div>
            )}
        </>
    );
}

export default Overview;
