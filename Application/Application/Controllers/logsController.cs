using Domain.Commands;
using Domain.Models;
using Domain.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Linq.Expressions;
using System.Security.Claims;
using System.Threading.Tasks;
using Data.Context;

namespace Application.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class logsController : ControllerBase
    {
        private readonly IMediator _mediator;
        private readonly AppDbContext _context;

        public logsController(IMediator mediator, AppDbContext context)
        {
            _mediator = mediator;
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll([FromQuery] Guid? appId = null, [FromQuery] int? pageSize = null)
        {
            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var currentUserId))
                return Unauthorized();

            var userRole = User.FindFirst(ClaimTypes.Role)?.Value;
            bool isAdminOrManager = userRole == "Admin" || userRole == "Manager";

            // Query logs
            var query = _context.Logs
                .Include(l => l.log_assignments)
                    .ThenInclude(la => la.AssignedToUser)
                .Include(l => l.log_assignments)
                    .ThenInclude(la => la.AssignedByUser)
                .AsQueryable();

            if (appId.HasValue)
                query = query.Where(l => l.AppId == appId.Value);

            // If not admin/manager, only return logs assigned to current user
            if (!isAdminOrManager)
                query = query.Where(l => l.log_assignments.Any(la => la.AssignedToUserId == currentUserId));

            // Apply pagination
            if (pageSize.HasValue)
                query = query.Take(pageSize.Value);

            var logs = await query
                .Select(l => new
                {
                    id = l.Id.ToString(),
                    message = l.Message,
                    level = l.Level,
                    timestamp = l.Timestamp.ToString("o"),
                    appId = l.AppId.ToString(),
                    assignments = l.log_assignments.Select(la => new
                    {
                        id = la.Id.ToString(),
                        logId = la.LogId.ToString(),
                        assignedToUserId = la.AssignedToUserId.ToString(),
                        assignedToUsername = la.AssignedToUser.Username,
                        assignedByUserId = la.AssignedByUserId.ToString(),
                        assignedByUsername = la.AssignedByUser.Username,
                        assignedAt = la.AssignedAt.ToString("o")
                    }).ToList()
                })
                .ToListAsync();

            return Ok(logs);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var entity = await _mediator.Send(new GetGenericQuery<log>(x => x.Id == id, null));
            if (entity == null) return NotFound();
            return Ok(entity);
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Post([FromBody] log entity)
        {
            var created = await _mediator.Send(new AddGenericCommand<log>(entity));
            if (created == null) return NotFound();
            
            // Optionally notify the assigned user immediately if UserId is provided
            if (created.UserId != Guid.Empty)
            {
                await _mediator.Send(new AddGenericCommand<notification>(new notification
                {
                    Id = Guid.NewGuid(),
                    Message = $"New log assigned: {created.Message}",
                    UserId = created.UserId,
                    LogId = created.Id,
                }));
            }
            
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Put(Guid id, [FromBody] log entity)
        {
            entity.Id = id;
            var updated = await _mediator.Send(new PutGenericCommand<log>(entity));
            if (updated == null) return NotFound();
            return Ok(updated);
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var deleted = await _mediator.Send(new DeleteGenericCommand<log>(id));
            if (deleted == null) return NotFound();
            return Ok(deleted);
        }

        [HttpPost("{id}/assign")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> Assign(Guid id, [FromBody] AssignLogRequest request)
        {
            var log = await _context.Logs.FindAsync(id);
            if (log == null) return NotFound(new { message = "Log not found" });

            var assignedUser = await _context.Users.FindAsync(request.UserId);
            if (assignedUser == null) return NotFound(new { message = "User not found" });

            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out var assignedById))
                return Unauthorized();

            // Remove existing assignments for this log (optional, or allow multiple)
            var existingAssignments = _context.LogAssignments.Where(la => la.LogId == id);
            _context.LogAssignments.RemoveRange(existingAssignments);

            // Create new log assignment
            var assignment = new log_assignment
            {
                LogId = id,
                AssignedToUserId = request.UserId,
                AssignedByUserId = assignedById,
                AssignedAt = DateTime.UtcNow
            };

            _context.LogAssignments.Add(assignment);

            await _context.SaveChangesAsync();

            return Ok(new { message = "Log assigned successfully" });
        }
    }

    public class AssignLogRequest
    {
        public Guid UserId { get; set; }
    }
}