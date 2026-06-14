using Microsoft.EntityFrameworkCore;
using ErrorGenerator.API.Models;

namespace ErrorGenerator.API.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<LogEntry> LogEntries { get; set; }
    }
}