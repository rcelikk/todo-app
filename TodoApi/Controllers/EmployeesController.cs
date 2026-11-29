using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace TodoApi.Controllers;

[ApiController]
[Route("api/[controller]")]
public class EmployeesController : ControllerBase
{
    private readonly AppDbContext _db;

    public EmployeesController(AppDbContext db)
    {
        _db = db;
    }

    [HttpGet]
    public async Task<List<Employee>> GetAll()
    {
        return await _db.Employees.OrderBy(e => e.Id).ToListAsync();
    }

    [HttpPost]
    public async Task<ActionResult<Employee>> Create(Employee employee)
    {
        if (string.IsNullOrWhiteSpace(employee.FullName))
            return BadRequest("Ad soyad boş olamaz.");
        if (employee.MonthlySalary <= 0)
            return BadRequest("Maaş sıfırdan büyük olmalı.");

        employee.FullName = employee.FullName.Trim();
        _db.Employees.Add(employee);
        await _db.SaveChangesAsync();
        return Ok(employee);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, Employee updated)
    {
        if (string.IsNullOrWhiteSpace(updated.FullName))
            return BadRequest("Ad soyad boş olamaz.");
        if (updated.MonthlySalary <= 0)
            return BadRequest("Maaş sıfırdan büyük olmalı.");

        var employee = await _db.Employees.FindAsync(id);
        if (employee is null) return NotFound();

        employee.FullName = updated.FullName.Trim();
        employee.MonthlySalary = updated.MonthlySalary;
        await _db.SaveChangesAsync();
        return NoContent();
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var employee = await _db.Employees.FindAsync(id);
        if (employee is null) return NotFound();

        _db.Employees.Remove(employee);
        await _db.SaveChangesAsync();
        return NoContent();
    }
}