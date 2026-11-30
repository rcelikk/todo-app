using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace TodoApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class TodosController : ControllerBase
{
    private readonly AppDbContext _db;

    public TodosController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<List<Todo>> GetAll()
    {
        return await _db.Todos.OrderBy(t => t.Id).ToListAsync();
    }

    [HttpPost]
    public async Task<ActionResult<Todo>> Create(Todo todo)
    {
        if (string.IsNullOrWhiteSpace(todo.Title))
            return BadRequest("Görev başlığı boş olamaz.");
        if (todo.EmployeeId is { } employeeId
            && !await _db.Employees.AnyAsync(e => e.Id == employeeId))
            return BadRequest("Atanan personel bulunamadı.");

        todo.Title = todo.Title.Trim();
        todo.IsDone = false;
        todo.StartedAt = null;
        todo.CompletedAt = null;
        todo.Employee = null;

        _db.Todos.Add(todo);
        await _db.SaveChangesAsync();
        return Ok(todo);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, Todo updated)
    {
        if (string.IsNullOrWhiteSpace(updated.Title))
            return BadRequest("Görev başlığı boş olamaz.");
        if (updated.EmployeeId is { } employeeId
            && !await _db.Employees.AnyAsync(e => e.Id == employeeId))
            return BadRequest("Atanan personel bulunamadı.");

        var todo = await _db.Todos.FindAsync(id);
        if (todo is null) return NotFound();

        todo.Title = updated.Title.Trim();
        todo.EmployeeId = updated.EmployeeId;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("{id}/start")]
    public async Task<ActionResult<Todo>> Start(int id)
    {
        var todo = await _db.Todos.FindAsync(id);
        if (todo is null) return NotFound();
        if (todo.IsDone)
            return Conflict("Tamamlanmış görev başlatılamaz.");
        if (todo.StartedAt is not null)
            return Conflict("Görev zaten başlatılmış.");

        todo.StartedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(todo);
    }

    [HttpPost("{id}/complete")]
    public async Task<ActionResult<Todo>> Complete(int id)
    {
        var todo = await _db.Todos.FindAsync(id);
        if (todo is null) return NotFound();
        if (todo.IsDone)
            return Conflict("Görev zaten tamamlanmış.");

        todo.IsDone = true;
        todo.CompletedAt = DateTime.UtcNow;
        await _db.SaveChangesAsync();
        return Ok(todo);
    }

    [HttpPost("{id}/reopen")]
    public async Task<ActionResult<Todo>> Reopen(int id)
    {
        var todo = await _db.Todos.FindAsync(id);
        if (todo is null) return NotFound();
        if (!todo.IsDone)
            return Conflict("Görev zaten açık.");

        todo.IsDone = false;
        todo.CompletedAt = null;
        await _db.SaveChangesAsync();
        return Ok(todo);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var todo = await _db.Todos.FindAsync(id);
        if (todo is null) return NotFound();

        _db.Todos.Remove(todo);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}
