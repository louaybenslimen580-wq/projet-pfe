using Microsoft.AspNetCore.Mvc;
using ErrorGenerator.API.Data;
using ErrorGenerator.API.Models;

namespace ErrorGenerator.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class LogGeneratorController : ControllerBase
    {
        private static readonly string[] ErrorMessages = new[] {
            "ERROR Error: Server error",
            "ERROR Error: Database connection failed",
            "ERROR Error: Unauthorized access attempt",
            "ERROR Error: File not found",
            "ERROR Error: Invalid input data",
            "ERROR Error: Timeout exceeded",
            "ERROR Error: Out of memory",
            "ERROR Error: Network failure",
            "ERROR Error: Internal server error",
            "ERROR Error: Service unavailable"
        };

        private static readonly string[] WarningMessages = new[] {
            "WARNING Warning: Deprecated API call – update to v2 before 2025-01-01",
            "WARNING Warning: High memory usage – current usage 890 MB (limit 1 GB)",
            "WARNING Warning: Slow query detected – users table scan took 4.2 seconds",
            "WARNING Warning: Session expiring in 60 seconds – refresh token required",
            "WARNING Warning: Insecure content – mixed HTTP/HTTPS requests detected",
            "WARNING Warning: Falling back to default configuration – custom config missing",
            "WARNING Warning: Large payload size – 2.5 MB (recommended < 1 MB)",
            "WARNING Warning: Retry attempt 3/5 – previous request failed due to timeout",
            "WARNING Warning: Empty response body received – expected non-null data",
            "WARNING Warning: Redundant loop detected – recursion depth > 100",
        };

        private readonly HttpClient _httpClient;
        private readonly IConfiguration _config;
        private readonly AppDbContext _dbContext;

        public LogGeneratorController(HttpClient httpClient, IConfiguration config, AppDbContext dbContext)
        {
            _httpClient = httpClient;
            _config = config;
            _dbContext = dbContext;
        }

        [HttpPost("generate-error")]
        public async Task<IActionResult> GenerateError()
        {
            var randomMessage = ErrorMessages[Random.Shared.Next(ErrorMessages.Length)];
            await CreateAndSendLog(randomMessage, "Error");
            return Ok(new { Message = "Error log generated successfully!" });
        }

        [HttpPost("generate-warning")]
        public async Task<IActionResult> GenerateWarning()
        {
            var randomMessage = WarningMessages[Random.Shared.Next(WarningMessages.Length)];
            await CreateAndSendLog(randomMessage, "Warning");
            return Ok(new { Message = "Warning log generated successfully!" });
        }

        private async Task CreateAndSendLog(string message, string level)
        {
            var appId = _config["MonitoringPlatform:AppId"];
            var userId = _config["MonitoringPlatform:UserId"];

            if (string.IsNullOrEmpty(appId) || string.IsNullOrEmpty(userId))
            {
                // Don't fail the request if config isn't set yet
                return;
            }

            // Create log entry and save to database first
            var logEntry = new LogEntry
            {
                Id = Guid.NewGuid(),
                Message = message,
                Level = level,
                Timestamp = DateTime.UtcNow,
                AppId = Guid.Parse(appId),
                UserId = Guid.Parse(userId),
                IsSentToMonitoring = false
            };

            _dbContext.LogEntries.Add(logEntry);
            await _dbContext.SaveChangesAsync();

            // Now send to Monitoring Platform
            try
            {
                var monitoringUrl = _config["MonitoringPlatform:Url"] ?? "http://localhost:5000";
                var logData = new
                {
                    Message = message,
                    Level = level,
                    AppId = Guid.Parse(appId),
                    UserId = Guid.Parse(userId)
                };

                await _httpClient.PostAsJsonAsync($"{monitoringUrl}/api/Log", logData);

                // Mark log as sent
                logEntry.IsSentToMonitoring = true;
                await _dbContext.SaveChangesAsync();
            }
            catch
            {
                // If sending fails, keep log in database with IsSentToMonitoring = false
                // We could add a background service to retry later if needed
            }
        }
    }
}
