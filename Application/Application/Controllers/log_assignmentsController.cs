using Domain.Models;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading.Tasks;
using Data.Context;
using System.Security.Claims;

namespace Application.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class log_assignmentsController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly AppDbContext _context;

        public log_assignmentsController(IMediator mediator, AppDbContext context)
        {
            _mediator = mediator;
            _context = context;
        }

        [HttpGet]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> GetAll()
        {
            var assignments = await _context.LogAssignments
                .Include(la => la.Log)
                .Include(la => la.AssignedToUser)
                .Include(la => la.AssignedByUser)
                .Select(la => new
                {
                    id = la.Id.ToString(),
                    logId = la.LogId.ToString(),
                    assignedToUserId = la.AssignedToUserId.ToString(),
                    assignedToUsername = la.AssignedToUser.Username,
                    assignedByUserId = la.AssignedByUserId.ToString(),
                    assignedByUsername = la.AssignedByUser.Username,
                    assignedAt = la.AssignedAt.ToString("o")
                })
                .ToListAsync();

            return Ok(assignments);
        }

        [HttpGet("my-assignments")]
        public async Task<IActionResult> GetMyAssignments()
        {
            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var userId))
                return Unauthorized();

            var assignments = await _context.LogAssignments
                .Include(la => la.Log)
                .Include(la => la.AssignedToUser)
                .Where(la => la.AssignedToUserId == userId)
                .Select(la => new
                {
                    id = la.Id.ToString(),
                    logId = la.LogId.ToString(),
                    assignedToUserId = la.AssignedToUserId.ToString(),
                    assignedToUsername = la.AssignedToUser.Username,
                    assignedAt = la.AssignedAt.ToString("o")
                })
                .ToListAsync();

            return Ok(assignments);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var assignment = await _context.LogAssignments
                .Include(la => la.Log)
                .Include(la => la.AssignedToUser)
                .Include(la => la.AssignedByUser)
                .FirstOrDefaultAsync(la => la.Id == id);

            if (assignment == null) return NotFound();

            return Ok(new
            {
                id = assignment.Id.ToString(),
                logId = assignment.LogId.ToString(),
                assignedToUserId = assignment.AssignedToUserId.ToString(),
                assignedToUsername = assignment.AssignedToUser.Username,
                assignedByUserId = assignment.AssignedByUserId.ToString(),
                assignedByUsername = assignment.AssignedByUser.Username,
                assignedAt = assignment.AssignedAt.ToString("o")
            });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var deleted = await _mediator.Send(new Domain.Commands.DeleteGenericCommand<log_assignment>(id));
            if (deleted == null) return NotFound();
            return Ok(deleted);
        }
    }
}