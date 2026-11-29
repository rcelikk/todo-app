using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace TodoApi.Controllers;

[ApiController]
[Route("api/employees/{employeeId}/worksessions")]
public class WorkSessionsController : ControllerBase
{
    private readonly AppDbContext _db;

    public WorkSessionsController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<List<WorkSession>> GetAll(int employeeId)
    {
        return await _db.WorkSessions
            .Where(w => w.EmployeeId == employeeId)
            .OrderByDescending(w => w.StartedAt)
            .ToListAsync();
    }

    [HttpPost("start")]
    public async Task<ActionResult<WorkSession>> Start(int employeeId)
    {
        var exists = await _db.Employees.AnyAsync(e => e.Id == employeeId);
        if (!exists) return NotFound();

        var alreadyWorking = await _db.WorkSessions
            .AnyAsync(w => w.EmployeeId == employeeId && w.EndedAt == null);
        if (alreadyWorking) return Conflict("Bu personel zaten işe başlamış.");

        var session = new WorkSession
        {
            EmployeeId = employeeId,
            StartedAt = DateTime.UtcNow
        };
        _db.WorkSessions.Add(session);
        await _db.SaveChangesAsync();
        return Ok(session);
    }

    [HttpPost("end")]
    public async Task<ActionResult<WorkSession>> End(int employeeId)
    {
        var session = await _db.WorkSessions
            .FirstOrDefaultAsync(w => w.EmployeeId == employeeId && w.EndedAt == null);
        if (session is null) return Conflict("Açık bir mesai kaydı yok.");

        session.EndedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(session);
    }
}