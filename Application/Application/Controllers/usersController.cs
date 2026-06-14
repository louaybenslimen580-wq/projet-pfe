using Domain.Models;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading.Tasks;
using Data.Context;

namespace Application.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class usersController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly AppDbContext _context;

        public usersController(IMediator mediator, AppDbContext context)
        {
            _mediator = mediator;
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var users = await _context.Users
                .Include(u => u.Role)
                .Select(u => new
                {
                    id = u.Id.ToString(),
                    username = u.Username,
                    email = u.Email,
                    roleId = u.RoleId.ToString(),
                    roleName = u.Role.Name
                })
                .ToListAsync();
            return Ok(users);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.Id == id);
            if (user == null) return NotFound();
            return Ok(new
            {
                id = user.Id.ToString(),
                username = user.Username,
                email = user.Email,
                roleId = user.RoleId.ToString(),
                roleName = user.Role.Name
            });
        }

        [HttpPost]
        public async Task<IActionResult> Post([FromBody] user entity)
        {
            if (!string.IsNullOrEmpty(entity.PasswordHash))
            {
                var hasher = new Microsoft.AspNetCore.Identity.PasswordHasher<Domain.Models.user>();
                entity.PasswordHash = hasher.HashPassword(entity, entity.PasswordHash);
            }
            var created = await _mediator.Send(new Domain.Commands.AddGenericCommand<user>(entity));
            if (created == null) return NotFound();
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(Guid id, [FromBody] user entity)
        {
            entity.Id = id;
            if (!string.IsNullOrEmpty(entity.PasswordHash))
            {
                var hasher = new Microsoft.AspNetCore.Identity.PasswordHasher<Domain.Models.user>();
                entity.PasswordHash = hasher.HashPassword(entity, entity.PasswordHash);
            }
            var updated = await _mediator.Send(new Domain.Commands.PutGenericCommand<user>(entity));
            if (updated == null) return NotFound();
            return Ok(updated);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var deleted = await _mediator.Send(new Domain.Commands.DeleteGenericCommand<user>(id));
            if (deleted == null) return NotFound();
            return Ok(deleted);
        }
    }
}
