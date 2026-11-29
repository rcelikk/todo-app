using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace TodoApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SummaryController : ControllerBase
{
    private readonly AppDbContext _db;

    public SummaryController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<SummaryResult> Get()
    {
        var today = DateOnly.FromDateTime(DateTime.Now);

        var totalEmployees = await _db.Employees.CountAsync();
        var monthlyPayroll = await _db.Employees
            .SumAsync(e => (decimal?)e.MonthlySalary) ?? 0m;
        var workingNow = await _db.WorkSessions
            .CountAsync(w => w.EndedAt == null);
        var onLeaveToday = await _db.Leaves
            .Where(l => l.StartDate <= today && l.EndDate >= today)
            .Select(l => l.EmployeeId)
            .Distinct()
            .CountAsync();

        return new SummaryResult(
            totalEmployees, workingNow, onLeaveToday, monthlyPayroll);
    }
}

public record SummaryResult(
    int TotalEmployees,
    int WorkingNow,
    int OnLeaveToday,
    decimal MonthlyPayroll);
