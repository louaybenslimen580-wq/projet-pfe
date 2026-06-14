using Domain.Commands;
using Domain.Models;
using Domain.Queries;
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
    public class rolesController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly AppDbContext _context;

        public rolesController(IMediator mediator, AppDbContext context)
        {
            _mediator = mediator;
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var roles = await _context.Roles
                .Select(r => new
                {
                    id = r.Id.ToString(),
                    name = r.Name
                })
                .ToListAsync();
            return Ok(roles);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var role = await _context.Roles.FindAsync(id);
            if (role == null) return NotFound();
            return Ok(new
            {
                id = role.Id.ToString(),
                name = role.Name
            });
        }

        [HttpPost]
        public async Task<IActionResult> Post([FromBody] role entity)
        {
            var created = await _mediator.Send(new AddGenericCommand<role>(entity));
            if (created == null) return NotFound();
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(Guid id, [FromBody] role entity)
        {
            entity.Id = id;
            var updated = await _mediator.Send(new PutGenericCommand<role>(entity));
            if (updated == null) return NotFound();
            return Ok(updated);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var deleted = await _mediator.Send(new DeleteGenericCommand<role>(id));
            if (deleted == null) return NotFound();
            return Ok(deleted);
        }
    }
}
