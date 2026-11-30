using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace TodoApi.Controllers;

[ApiController]
[Route("api/employees/{employeeId}/leaves")]
public class LeavesController : ControllerBase
{
    private readonly AppDbContext _db;

    public LeavesController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<List<Leave>> GetAll(int employeeId)
    {
        return await _db.Leaves
            .Where(l => l.EmployeeId == employeeId)
            .OrderByDescending(l => l.StartDate)
            .ToListAsync();
    }

    [HttpPost]
    public async Task<ActionResult<Leave>> Create(int employeeId, Leave leave)
    {
        var employee = await _db.Employees.FindAsync(employeeId);
        if (employee is null) return NotFound();

        if (leave.EndDate < leave.StartDate)
            return BadRequest("Bitiş tarihi başlangıçtan önce olamaz.");

        if (leave.StartDate < employee.HireDate)
            return BadRequest("İzin, işe giriş tarihinden önce başlayamaz.");
        if (employee.TerminationDate is { } termination && leave.EndDate > termination)
            return BadRequest("İzin, işten ayrılış tarihinden sonra bitemez.");

        var overlaps = await _db.Leaves.AnyAsync(l =>
            l.EmployeeId == employeeId
            && l.StartDate <= leave.EndDate
            && l.EndDate >= leave.StartDate);
        if (overlaps)
            return Conflict("Bu tarihlerde bu personelin zaten bir izni var.");

        leave.EmployeeId = employeeId;
        _db.Leaves.Add(leave);
        await _db.SaveChangesAsync();
        return Ok(leave);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int employeeId, int id)
    {
        var leave = await _db.Leaves
            .FirstOrDefaultAsync(l => l.Id == id && l.EmployeeId == employeeId);
        if (leave is null) return NotFound();

        _db.Leaves.Remove(leave);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}