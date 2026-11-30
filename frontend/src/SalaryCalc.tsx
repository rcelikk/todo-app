import { useState } from "react";
import { getSalary, type Employee, type Salary } from "./api";

type Props = {
    employee: Employee;
};

function money(value: number) {
    return (
        value.toLocaleString("tr-TR", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        }) + " ₺"
    );
}

function SalaryCalc({ employee }: Props) {
    const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
    const [salary, setSalary] = useState<Salary | null>(null);
    const [error, setError] = useState("");

    async function handleCalculate() {
        if (!month) return;

        try {
            setError("");
            const [year, m] = month.split("-").map(Number);
            setSalary(await getSalary(employee.id, year, m));
        } catch (err) {
            setSalary(null);
            setError(err instanceof Error ? err.message : "Bir hata oluştu");
        }
    }

    return (
        <section className="panel">
            <h2>{employee.fullName} - Maaş</h2>

            <div className="panel-actions">
                <input
                    type="month"
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                />
                <button onClick={handleCalculate}>Hesapla</button>
            </div>

            {error && <p className="error">{error}</p>}

            {salary && (
                <ul className="list">
                    <li className="row">
                        <span>Aylık maaş</span>
                        <span>{money(salary.monthlySalary)}</span>
                    </li>
                    <li className="row">
                        <span>Çalışılan gün</span>
                        <span>{salary.workedDays} / 30</span>
                    </li>
                    <li className="row">
                        <span>Hak edilen maaş</span>
                        <span>{money(salary.earnedSalary)}</span>
                    </li>
                    <li className="row">
                        <span>Ücretli izin</span>
                        <span>{salary.paidLeaveDays} gün</span>
                    </li>
                    <li className="row">
                        <span>Ücretsiz izin</span>
                        <span>{salary.unpaidLeaveDays} gün</span>
                    </li>
                    <li className="row">
                        <span>Kesinti</span>
                        <span>- {money(salary.deduction)}</span>
                    </li>
                    <li className="row total">
                        <span>Net maaş</span>
                        <span>{money(salary.netSalary)}</span>
                    </li>
                </ul>
            )}
        </section>
    );
}

export default SalaryCalc;
