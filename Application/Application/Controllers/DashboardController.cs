using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Data.Context;
using Domain.Models;
using System.Globalization;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace Application.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class DashboardController : ControllerBase
    {
        private readonly AppDbContext _context;

        public DashboardController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            try
            {
                var userIdClaim = User.FindFirst("UserId")?.Value;
                if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var currentUserId))
                    return Unauthorized();

                var userRole = User.FindFirst(ClaimTypes.Role)?.Value;
                bool isAdminOrManager = userRole == "Admin" || userRole == "Manager";

                var now = DateTime.UtcNow;
                var currentMonthStart = new DateTime(now.Year, now.Month, 1);
                var lastMonthStart = currentMonthStart.AddMonths(-1);

                // Filter logs based on user role
                IQueryable<log> filteredLogs = _context.Logs;
                if (!isAdminOrManager)
                {
                    filteredLogs = filteredLogs.Where(l => l.log_assignments.Any(la => la.AssignedToUserId == currentUserId));
                }

                // --- 1. Active Apps ---
                var activeAppsCount = await _context.Apps.CountAsync();
                
                // --- 2. Total Logs & Trend ---
                var totalLogsCount = await filteredLogs.CountAsync();
                var currentMonthLogs = await filteredLogs.CountAsync(l => l.Timestamp >= currentMonthStart);
                var lastMonthLogs = await filteredLogs.CountAsync(l => l.Timestamp >= lastMonthStart && l.Timestamp < currentMonthStart);
                
                double logsTrendPercentage = 0;
                if (lastMonthLogs > 0)
                {
                    logsTrendPercentage = ((double)(currentMonthLogs - lastMonthLogs) / lastMonthLogs) * 100;
                }

                // --- 3. Error Rate & Trend ---
                double errorRate = 0;
                if (totalLogsCount > 0)
                {
                    var errorLogsCount = await filteredLogs.CountAsync(l => l.Level == "Error");
                    errorRate = ((double)errorLogsCount / totalLogsCount) * 100;
                }

                var currentMonthErrors = await filteredLogs.CountAsync(l => l.Level == "Error" && l.Timestamp >= currentMonthStart);
                var lastMonthErrors = await filteredLogs.CountAsync(l => l.Level == "Error" && l.Timestamp >= lastMonthStart && l.Timestamp < currentMonthStart);
                
                double currentMonthErrorRate = currentMonthLogs > 0 ? ((double)currentMonthErrors / currentMonthLogs) * 100 : 0;
                double lastMonthErrorRate = lastMonthLogs > 0 ? ((double)lastMonthErrors / lastMonthLogs) * 100 : 0;
                double errorRateTrend = currentMonthErrorRate - lastMonthErrorRate;

                // --- 4. Avg Uptime (Dynamic Calculation based on Errors) ---
                double uptime = 100 - (errorRate / 10);
                if (uptime > 100) uptime = 100;
                if (uptime < 0) uptime = 0;

                // --- 5. Activity Chart Data (last 6 months) ---
                var last6Months = Enumerable.Range(0, 6)
                    .Select(i => DateTime.UtcNow.AddMonths(-i))
                    .OrderBy(d => d)
                    .ToList();

                var activityData = new List<ChartDataDto>();
                foreach (var month in last6Months)
                {
                    var count = await filteredLogs
                        .CountAsync(l => l.Timestamp.Month == month.Month && l.Timestamp.Year == month.Year);
                    
                    activityData.Add(new ChartDataDto
                    {
                        Label = month.ToString("MMM", CultureInfo.InvariantCulture),
                        Value = count
                    });
                }

                // --- 6. Recent Notifications (Filtered for current user if not admin/manager) ---
                IQueryable<notification> filteredNotifications = _context.Notifications.Include(n => n.log);
                if (!isAdminOrManager)
                {
                    filteredNotifications = filteredNotifications.Where(n => n.UserId == currentUserId);
                }
                var recentNotifications = await filteredNotifications
                    .OrderByDescending(n => n.log.Timestamp)
                    .Take(5)
                    .Select(n => new RecentNotificationDto
                    {
                        Id = n.Id,
                        Title = n.log.Level == "Error" ? "System Error" : "Log Alert",
                        Message = n.Message,
                        Time = FormatTimeAgo(n.log.Timestamp),
                        Type = n.log.Level == "Error" ? "error" : "info"
                    })
                    .ToListAsync();

                // --- 7. Recent Logs (Filtered for current user if not admin/manager) ---
                var recentLogs = await filteredLogs
                    .Include(l => l.application)
                    .OrderByDescending(l => l.Timestamp)
                    .Select(l => new RecentLogDto
                    {
                        Id = l.Id,
                        Message = l.Message,
                        Level = l.Level,
                        AppName = l.application.Name,
                        Time = FormatTimeAgo(l.Timestamp)
                    })
                    .ToListAsync();

                var statsDto = new DashboardStatsDto
                {
                    ActiveApps = new StatItemDto { Value = activeAppsCount.ToString(), Trend = "up", Percentage = 8 },
                    TotalLogs = new StatItemDto 
                    { 
                        Value = FormatNumber(totalLogsCount), 
                        Trend = logsTrendPercentage >= 0 ? "up" : "down", 
                        Percentage = Math.Round(Math.Abs(logsTrendPercentage), 1) 
                    },
                    ErrorRate = new StatItemDto 
                    { 
                        Value = $"{Math.Round(errorRate, 1)}%", 
                        Trend = errorRateTrend <= 0 ? "down" : "up", 
                        Percentage = Math.Round(Math.Abs(errorRateTrend), 1) 
                    },
                    AvgUptime = new StatItemDto 
                    { 
                        Value = $"{Math.Round(uptime, 1)}%", 
                        Trend = "up", 
                        Percentage = 0.1 
                    },
                    ActivityData = activityData,
                    RecentNotifications = recentNotifications,
                    RecentLogs = recentLogs
                };

                return Ok(statsDto);
            }
            catch (Exception ex)
            {
                return StatusCode(500, $"An error occurred: {ex.Message}");
            }
        }

        private static string FormatNumber(int num)
        {
            if (num >= 1000) return (num / 1000.0).ToString("0.0k");
            return num.ToString();
        }

        private static string FormatTimeAgo(DateTime timestamp)
        {
            var diff = DateTime.UtcNow - timestamp;
            if (diff.TotalMinutes < 60) return $"{(int)diff.TotalMinutes}m ago";
            if (diff.TotalHours < 24) return $"{(int)diff.TotalHours}h ago";
            return $"{(int)diff.TotalDays}d ago";
        }
    }
}
