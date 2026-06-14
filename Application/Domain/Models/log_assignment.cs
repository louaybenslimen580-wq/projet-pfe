using System;
using System.Collections.Generic;

namespace Domain.Models
{
    public class log_assignment
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public Guid LogId { get; set; }
        public virtual log Log { get; set; } = null!;
        public Guid AssignedToUserId { get; set; }
        public virtual user AssignedToUser { get; set; } = null!;
        public Guid AssignedByUserId { get; set; }
        public virtual user AssignedByUser { get; set; } = null!;
        public DateTime AssignedAt { get; set; } = DateTime.UtcNow;
    }
}