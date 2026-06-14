using Domain.Models;
using MediatR;
using Microsoft.EntityFrameworkCore;
using System;
using System.Collections.Generic;
using System.Data;
using System.Text;

namespace Data.Context
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }
        public DbSet<application> Apps { get; set; }
        public DbSet<log> Logs { get; set; }
        public DbSet<user> Users { get; set; }
        public DbSet<role> Roles { get; set; }
        public DbSet<notification> Notifications { get; set; }
        public DbSet<log_assignment> LogAssignments { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            // App->Logs
            modelBuilder.Entity<application>()
                .HasMany(a => a.logs)
                .WithOne(l => l.application)
                .HasForeignKey(l => l.AppId)
                .OnDelete(DeleteBehavior.Cascade);

            // Role -> Users
            modelBuilder.Entity<role>()
                .HasMany(r => r.user)
                .WithOne(u => u.Role)
                .HasForeignKey(u => u.RoleId)
                .OnDelete(DeleteBehavior.Restrict);

            // Log -> Notifications
            modelBuilder.Entity<log>()
                .HasMany(l => l.notifications)
                .WithOne(n => n.log)
                .HasForeignKey(n => n.LogId)
                .OnDelete(DeleteBehavior.Cascade);

            // User -> Notifications
            modelBuilder.Entity<user>()
                .HasMany(u => u.Notifications)
                .WithOne(n => n.user)
                .HasForeignKey(n => n.UserId)
                .OnDelete(DeleteBehavior.NoAction);

            // Log -> LogAssignments
            modelBuilder.Entity<log>()
                .HasMany(l => l.log_assignments)
                .WithOne(la => la.Log)
                .HasForeignKey(la => la.LogId)
                .OnDelete(DeleteBehavior.Cascade);

            // LogAssignment -> AssignedToUser
            modelBuilder.Entity<log_assignment>()
                .HasOne(la => la.AssignedToUser)
                .WithMany()
                .HasForeignKey(la => la.AssignedToUserId)
                .OnDelete(DeleteBehavior.NoAction);

            // LogAssignment -> AssignedByUser
            modelBuilder.Entity<log_assignment>()
                .HasOne(la => la.AssignedByUser)
                .WithMany()
                .HasForeignKey(la => la.AssignedByUserId)
                .OnDelete(DeleteBehavior.NoAction);

            // Seed Roles
            var adminRoleId = Guid.Parse("f2a3b4c5-d6e7-48f9-a0b1-c2d3e4f5a6b7");
            var managerRoleId = Guid.Parse("c4d5e6f7-7e8f-4c9a-8b0a-1a2b3c4d5e6f");
            var userRoleId = Guid.Parse("d5e6f7a8-8f9a-4d0b-9c1b-2b3c4d5e6f7a");

            modelBuilder.Entity<role>().HasData(
                new role { Id = adminRoleId, Name = "Admin" },
                new role { Id = managerRoleId, Name = "Manager" },
                new role { Id = userRoleId, Name = "User" }
            );

            // Seed Users (we'll use a dummy password hash, but the SeedController will hash properly)
            var adminUserId = Guid.Parse("9a0b374b-4a75-401b-bbd2-39764477c0fb");
            var managerUserId = Guid.Parse("b1c2d3e4-5f6a-478b-8c9d-0e1f2a3b4c5d");
            var regularUserId = Guid.Parse("c2d3e4f5-6a7b-489c-9d0e-1f2a3b4c5d6e");

            modelBuilder.Entity<user>().HasData(
                new user 
                { 
                    Id = adminUserId, 
                    Username = "admin", 
                    Email = "admin@monitoring.com", 
                    PasswordHash = "AQAAAAIAAYagAAAAEEG2lQaZqT8v8QZ8Dk7Ht3w0qBd0F+u7oO2zK7Hc2zO8Z6vE4w==", // Dummy hash, SeedController will overwrite if needed
                    RoleId = adminRoleId 
                },
                new user 
                { 
                    Id = managerUserId, 
                    Username = "manager", 
                    Email = "manager@monitoring.com", 
                    PasswordHash = "AQAAAAIAAYagAAAAEEG2lQaZqT8v8QZ8Dk7Ht3w0qBd0F+u7oO2zK7Hc2zO8Z6vE4w==", 
                    RoleId = managerRoleId 
                },
                new user 
                { 
                    Id = regularUserId, 
                    Username = "user", 
                    Email = "user@monitoring.com", 
                    PasswordHash = "AQAAAAIAAYagAAAAEEG2lQaZqT8v8QZ8Dk7Ht3w0qBd0F+u7oO2zK7Hc2zO8Z6vE4w==", 
                    RoleId = userRoleId 
                }
            );

            // Seed App
            modelBuilder.Entity<application>().HasData(
                new application 
                { 
                    Id = Guid.Parse("7d2695b3-ab67-48d3-a94a-fa32a5a58d81"), 
                    Name = "Default App", 
                    Description = "Auto-generated app" 
                }
            );
        }
    }
}
