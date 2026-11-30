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
        var problem = Validate(employee);
        if (problem is not null) return BadRequest(problem);

        employee.FullName = employee.FullName.Trim();
        _db.Employees.Add(employee);
        await _db.SaveChangesAsync();
        return Ok(employee);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, Employee updated)
    {
        var problem = Validate(updated);
        if (problem is not null) return BadRequest(problem);

        var employee = await _db.Employees.FindAsync(id);
        if (employee is null) return NotFound();

        employee.FullName = updated.FullName.Trim();
        employee.MonthlySalary = updated.MonthlySalary;
        employee.HireDate = updated.HireDate;
        employee.TerminationDate = updated.TerminationDate;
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

    private static string? Validate(Employee employee)
    {
        if (string.IsNullOrWhiteSpace(employee.FullName))
            return "Ad soyad boş olamaz.";
        if (employee.MonthlySalary <= 0)
            return "Maaş sıfırdan büyük olmalı.";
        if (employee.HireDate == default)
            return "İşe giriş tarihi gerekli.";
        if (employee.TerminationDate is { } termination && termination < employee.HireDate)
            return "İşten ayrılış tarihi işe giriş tarihinden önce olamaz.";
        return null;
    }
}
