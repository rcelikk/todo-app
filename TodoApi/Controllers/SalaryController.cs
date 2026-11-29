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

        var leaves = await _db.Leaves
            .Where(l => l.EmployeeId == employeeId
                        && l.StartDate <= monthEnd
                        && l.EndDate >= monthStart)
            .ToListAsync();

        var paidDays = 0;
        var unpaidDays = 0;

        foreach (var leave in leaves)
        {
            var start = leave.StartDate > monthStart ? leave.StartDate : monthStart;
            var end = leave.EndDate < monthEnd ? leave.EndDate : monthEnd;
            var days = end.DayNumber - start.DayNumber + 1;

            if (leave.IsPaid) paidDays += days;
            else unpaidDays += days;
        }

        unpaidDays = Math.Min(unpaidDays, 30);
        var deduction = Math.Round(employee.MonthlySalary / 30 * unpaidDays, 2);
        var net = employee.MonthlySalary - deduction;

        return Ok(new SalaryResult(
            employee.MonthlySalary, paidDays, unpaidDays, deduction, net));
    }
}

public record SalaryResult(
    decimal MonthlySalary,
    int PaidLeaveDays,
    int UnpaidLeaveDays,
    decimal Deduction,
    decimal NetSalary);