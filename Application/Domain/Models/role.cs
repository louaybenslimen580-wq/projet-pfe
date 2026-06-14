using System;
using System.Collections.Generic;
using System.Text;

namespace Domain.Models
{
    public class role
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Name { get; set; } = string.Empty;
        public virtual ICollection<user> user { get; set; } = new List<user>();

    }
}
