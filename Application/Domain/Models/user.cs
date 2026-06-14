using MediatR;
using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations.Schema;
using System.Data;
using System.Text;

namespace Domain.Models
{
    public class user
    {
        public Guid Id { get; set; } = Guid.NewGuid();
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string PasswordHash { get; set; } = "password";
        public Guid RoleId { get; set; }
        [NotMapped]
        public bool IsActive { get; set; } = true;
        public virtual role Role { get; set; } = null!;
        public virtual ICollection<notification> Notifications { get; set; } = new List<notification>();
    }
}

