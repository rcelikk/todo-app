using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace TodoApi.Controllers;

[ApiController]
[Route("api/employees/{employeeId}/salary")]
public class SalaryController : ControllerBase
{
    private readonly AppDbContext _db;

    public SalaryController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<ActionResult<SalaryResult>> Get(int employeeId, int year, int month)
    {
        if (year < 2000 || year > 2100)
            return BadRequest("Yıl geçersiz.");
        if (month < 1 || month > 12)
            return BadRequest("Ay 1 ile 12 arasında olmalı.");

        var employee = await _db.Employees.FindAsync(employeeId);
        if (employee is null) return NotFound();

        var monthStart = new DateOnly(year, month, 1);
        var monthEnd = monthStart.AddMonths(1).AddDays(-1);

        // Personelin bu ay içinde çalıştığı aralık (işe giriş ve ayrılış tarihine göre)
        var activeStart = employee.HireDate > monthStart ? employee.HireDate : monthStart;
        var activeEnd = employee.TerminationDate is { } termination && termination < monthEnd
            ? termination
            : monthEnd;

        // Bu ay hiç çalışmadıysa maaş yok
        if (activeStart > activeEnd)
            return Ok(new SalaryResult(employee.MonthlySalary, 0, 0, 0, 0m, 0m, 0m));

        // 30 gün esası: tam ay çalışıldıysa 30 gün, kısmi aysa çalışılan takvim günü
        var employedDays = activeEnd.DayNumber - activeStart.DayNumber + 1;
        var workedDays = employedDays >= monthEnd.Day ? 30 : Math.Min(employedDays, 30);

        var leaves = await _db.Leaves
            .Where(l => l.EmployeeId == employeeId
                        && l.StartDate <= activeEnd
                        && l.EndDate >= activeStart)
            .ToListAsync();

        var paidDays = 0;
        var unpaidDays = 0;

        foreach (var leave in leaves)
        {
            var start = leave.StartDate > activeStart ? leave.StartDate : activeStart;
            var end = leave.EndDate < activeEnd ? leave.EndDate : activeEnd;
            var days = end.DayNumber - start.DayNumber + 1;

            if (leave.IsPaid) paidDays += days;
            else unpaidDays += days;
        }

        unpaidDays = Math.Min(unpaidDays, workedDays);

        var dailyRate = employee.MonthlySalary / 30;
        var earned = Math.Round(dailyRate * workedDays, 2);
        var deduction = Math.Round(dailyRate * unpaidDays, 2);
        var net = earned - deduction;

        return Ok(new SalaryResult(
            employee.MonthlySalary, workedDays, paidDays, unpaidDays, earned, deduction, net));
    }
}

public record SalaryResult(
    decimal MonthlySalary,
    int WorkedDays,
    int PaidLeaveDays,
    int UnpaidLeaveDays,
    decimal EarnedSalary,
    decimal Deduction,
    decimal NetSalary);
