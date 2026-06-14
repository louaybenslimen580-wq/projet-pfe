using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Data.Context;
using Domain.Models;
using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;

namespace Application.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [AllowAnonymous]
    public class SeedController : ControllerBase
    {
        private readonly AppDbContext _context;

        public SeedController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost]
        public async Task<IActionResult> Seed()
        {
            // Delete all existing data to start fresh
            var existingNotifications = await _context.Notifications.ToListAsync();
            _context.Notifications.RemoveRange(existingNotifications);
            var existingLogs = await _context.Logs.ToListAsync();
            _context.Logs.RemoveRange(existingLogs);
            var existingUsers = await _context.Users.ToListAsync();
            _context.Users.RemoveRange(existingUsers);
            var existingRoles = await _context.Roles.ToListAsync();
            _context.Roles.RemoveRange(existingRoles);
            var existingApps = await _context.Apps.ToListAsync();
            _context.Apps.RemoveRange(existingApps);
            await _context.SaveChangesAsync();
            
            var adminRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "Admin");
            var managerRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "Manager");
            var userRole = await _context.Roles.FirstOrDefaultAsync(r => r.Name == "User");
            
            if (adminRole == null || managerRole == null || userRole == null)
            {
                if (adminRole == null)
                {
                    adminRole = new role { Name = "Admin" };
                    _context.Roles.Add(adminRole);
                }
                if (managerRole == null)
                {
                    managerRole = new role { Name = "Manager" };
                    _context.Roles.Add(managerRole);
                }
                if (userRole == null)
                {
                    userRole = new role { Name = "User" };
                    _context.Roles.Add(userRole);
                }
                await _context.SaveChangesAsync();
            }

            var adminUser = await _context.Users.FirstOrDefaultAsync(u => u.Username == "admin");
            var managerUser = await _context.Users.FirstOrDefaultAsync(u => u.Username == "manager");
            var regularUser = await _context.Users.FirstOrDefaultAsync(u => u.Username == "user");
            
            var hasher = new Microsoft.AspNetCore.Identity.PasswordHasher<Domain.Models.user>();
            
            if (adminUser == null)
            {
                adminUser = new user
                {
                    Username = "admin",
                    Email = "admin@monitoring.com",
                    PasswordHash = "admin123",
                    RoleId = adminRole.Id
                };
                adminUser.PasswordHash = hasher.HashPassword(adminUser, adminUser.PasswordHash);
                _context.Users.Add(adminUser);
            }
            else
            {
                adminUser.PasswordHash = hasher.HashPassword(adminUser, "admin123");
            }
            
            if (managerUser == null)
            {
                managerUser = new user
                {
                    Username = "manager",
                    Email = "manager@monitoring.com",
                    PasswordHash = "manager123",
                    RoleId = managerRole.Id
                };
                managerUser.PasswordHash = hasher.HashPassword(managerUser, managerUser.PasswordHash);
                _context.Users.Add(managerUser);
            }
            else
            {
                managerUser.PasswordHash = hasher.HashPassword(managerUser, "manager123");
            }
            
            if (regularUser == null)
            {
                regularUser = new user
                {
                    Username = "user",
                    Email = "user@monitoring.com",
                    PasswordHash = "user123",
                    RoleId = userRole.Id
                };
                regularUser.PasswordHash = hasher.HashPassword(regularUser, regularUser.PasswordHash);
                _context.Users.Add(regularUser);
            }
            else
            {
                regularUser.PasswordHash = hasher.HashPassword(regularUser, "user123");
            }
            
            await _context.SaveChangesAsync();

            // --- Seed Apps ---
            var defaultApp = new application { Name = "Default App", Description = "Sample monitoring app", Url = "http://localhost:5020" };
            _context.Apps.Add(defaultApp);
            await _context.SaveChangesAsync();

            // --- Seed Logs ---
            var logs = new[]
            {
                new log { Message = "System started", Level = "Info", AppId = defaultApp.Id, Timestamp = DateTime.UtcNow.AddMinutes(-10), UserId = adminUser.Id },
                new log { Message = "Connection established", Level = "Info", AppId = defaultApp.Id, Timestamp = DateTime.UtcNow.AddMinutes(-5), UserId = adminUser.Id },
                new log { Message = "Unexpected error", Level = "Error", AppId = defaultApp.Id, Timestamp = DateTime.UtcNow.AddMinutes(-1), UserId = adminUser.Id }
            };
            _context.Logs.AddRange(logs);
            await _context.SaveChangesAsync();

            // --- Seed Log Assignments ---
            var logAssignment = new log_assignment
            {
                LogId = logs[0].Id,
                AssignedToUserId = regularUser.Id,
                AssignedByUserId = adminUser.Id,
                AssignedAt = DateTime.UtcNow
            };
            _context.LogAssignments.Add(logAssignment);
            await _context.SaveChangesAsync();

            // --- Seed Notifications ---
            foreach (var log in logs)
            {
                _context.Notifications.Add(new notification
                {
                    Message = log.Message,
                    LogId = log.Id,
                    UserId = adminUser.Id,
                    IsRead = false
                });
            }
            await _context.SaveChangesAsync();

            // Ensure LogAssignments table exists
            try
            {
                // Check if LogAssignments table exists by trying to query it
                await _context.LogAssignments.Take(1).ToListAsync();
            }
            catch
            {
                // If it fails, run raw SQL to create table
                var createTableSql = @"
                    IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'LogAssignments')
                    BEGIN
                        CREATE TABLE [LogAssignments] (
                            [Id] UNIQUEIDENTIFIER NOT NULL,
                            [LogId] UNIQUEIDENTIFIER NOT NULL,
                            [AssignedToUserId] UNIQUEIDENTIFIER NOT NULL,
                            [AssignedByUserId] UNIQUEIDENTIFIER NOT NULL,
                            [AssignedAt] DATETIME2 NOT NULL,
                            CONSTRAINT [PK_LogAssignments] PRIMARY KEY ([Id])
                        );
                        
                        IF NOT EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_LogAssignments_Logs_LogId')
                            ALTER TABLE [LogAssignments] ADD CONSTRAINT [FK_LogAssignments_Logs_LogId] FOREIGN KEY ([LogId]) REFERENCES [Logs] ([Id]) ON DELETE CASCADE;
                        
                        IF NOT EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_LogAssignments_Users_AssignedByUserId')
                            ALTER TABLE [LogAssignments] ADD CONSTRAINT [FK_LogAssignments_Users_AssignedByUserId] FOREIGN KEY ([AssignedByUserId]) REFERENCES [Users] ([Id]);
                        
                        IF NOT EXISTS (SELECT * FROM sys.foreign_keys WHERE name = 'FK_LogAssignments_Users_AssignedToUserId')
                            ALTER TABLE [LogAssignments] ADD CONSTRAINT [FK_LogAssignments_Users_AssignedToUserId] FOREIGN KEY ([AssignedToUserId]) REFERENCES [Users] ([Id]);
                        
                        IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_LogAssignments_LogId')
                            CREATE INDEX [IX_LogAssignments_LogId] ON [LogAssignments] ([LogId]);
                        
                        IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_LogAssignments_AssignedToUserId')
                            CREATE INDEX [IX_LogAssignments_AssignedToUserId] ON [LogAssignments] ([AssignedToUserId]);
                        
                        IF NOT EXISTS (SELECT * FROM sys.indexes WHERE name = 'IX_LogAssignments_AssignedByUserId')
                            CREATE INDEX [IX_LogAssignments_AssignedByUserId] ON [LogAssignments] ([AssignedByUserId]);
                    END
                ";
                await _context.Database.ExecuteSqlRawAsync(createTableSql);
                await _context.SaveChangesAsync();
            }

            return Ok("Seeded roles, users, apps, logs, assignments, and notifications");
        }
    }
}
