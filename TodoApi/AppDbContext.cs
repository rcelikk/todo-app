using Microsoft.EntityFrameworkCore;

namespace TodoApi;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<Todo> Todos => Set<Todo>();
    public DbSet<Employee> Employees => Set<Employee>();
    public DbSet<WorkSession> WorkSessions => Set<WorkSession>();   
    public DbSet<Leave> Leaves => Set<Leave>();   
}