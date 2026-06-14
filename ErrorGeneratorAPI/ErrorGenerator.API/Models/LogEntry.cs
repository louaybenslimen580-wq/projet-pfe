namespace ErrorGenerator.API.Models
{
    public class LogEntry
    {
        public Guid Id { get; set; }
        public string Message { get; set; } = string.Empty;
        public string Level { get; set; } = string.Empty;
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
        public Guid AppId { get; set; }
        public Guid UserId { get; set; }
        public bool IsSentToMonitoring { get; set; } = false;
    }
}