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

        var active = _db.Employees.Where(e =>
            e.HireDate <= today
            && (e.TerminationDate == null || e.TerminationDate >= today));

        var activeEmployees = await active.CountAsync();
        var monthlyPayroll = await active
            .SumAsync(e => (decimal?)e.MonthlySalary) ?? 0m;
        var terminated = await _db.Employees
            .CountAsync(e => e.TerminationDate != null && e.TerminationDate < today);
        var onLeaveToday = await _db.Leaves
            .Where(l => l.StartDate <= today && l.EndDate >= today)
            .Select(l => l.EmployeeId)
            .Distinct()
            .CountAsync();

        var tasksInProgress = await _db.Todos
            .CountAsync(t => !t.IsDone && t.StartedAt != null);
        var tasksCompleted = await _db.Todos.CountAsync(t => t.IsDone);

        return new SummaryResult(
            activeEmployees, onLeaveToday, terminated, monthlyPayroll,
            tasksInProgress, tasksCompleted);
    }
}

public record SummaryResult(
    int ActiveEmployees,
    int OnLeaveToday,
    int Terminated,
    decimal MonthlyPayroll,
    int TasksInProgress,
    int TasksCompleted);
