using MediatR;
using System;
using System.Collections.Generic;
using System.Text;

namespace Domain.Models
{
    public class log
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Message { get; set; } = string.Empty;
        public string Level { get; set; } = string.Empty; // e.g., "Error", "Warning", "Info"
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;
        public Guid AppId { get; set; }
        public virtual application application { get; set; } = null!;
        public Guid UserId { get; set; }
        public virtual ICollection<notification> notifications { get; set; } = new List<notification>();
        public virtual ICollection<log_assignment> log_assignments { get; set; } = new List<log_assignment>();

    }
}
