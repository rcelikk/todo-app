namespace TodoApi;

public class Employee
{
    public int Id { get; set; }
    public string FullName { get; set; } = string.Empty;
    public decimal MonthlySalary { get; set; }
    public DateOnly HireDate { get; set; }
    public DateOnly? TerminationDate { get; set; }
}
