using System;
using System.Collections.Generic;
using System.Text;

namespace Domain.Models
{
    public class notification
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Message { get; set; } = string.Empty;
        public Guid LogId { get; set; }
        public virtual log log { get; set; } = null!;
        public Guid UserId { get; set; }
        public virtual user user { get; set; } = null!;
        public bool IsRead { get; set; } = false;

    }
}
