using System;
using System.Collections.Generic;

namespace Domain.Models
{
    public class DashboardStatsDto
    {
        public StatItemDto ActiveApps { get; set; } = new StatItemDto();
        public StatItemDto TotalLogs { get; set; } = new StatItemDto();
        public StatItemDto ErrorRate { get; set; } = new StatItemDto();
        public StatItemDto AvgUptime { get; set; } = new StatItemDto();
        public List<ChartDataDto> ActivityData { get; set; } = new List<ChartDataDto>();
        public List<RecentNotificationDto> RecentNotifications { get; set; } = new List<RecentNotificationDto>();
        public List<RecentLogDto> RecentLogs { get; set; } = new List<RecentLogDto>();
    }

    public class StatItemDto
    {
        public string Value { get; set; } = string.Empty;
        public string Trend { get; set; } = "up"; // "up" or "down"
        public double Percentage { get; set; }
    }

    public class ChartDataDto
    {
        public string Label { get; set; } = string.Empty;
        public int Value { get; set; }
    }

    public class RecentNotificationDto
    {
        public Guid Id { get; set; }
        public string Title { get; set; } = string.Empty;
        public string Message { get; set; } = string.Empty;
        public string Time { get; set; } = string.Empty;
        public string Type { get; set; } = "info";
    }

    public class RecentLogDto
    {
        public Guid Id { get; set; }
        public string Message { get; set; } = string.Empty;
        public string Level { get; set; } = string.Empty;
        public string AppName { get; set; } = string.Empty;
        public string Time { get; set; } = string.Empty;
    }
}
