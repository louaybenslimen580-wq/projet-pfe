using Domain.Commands;
using Domain.Models;
using Domain.Queries;
using MediatR;
using Microsoft.AspNetCore.Mvc;
using System;
using System.Threading.Tasks;

namespace Application.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AppController : ControllerBase
    {
        private readonly IMediator _mediator;

        public AppController(IMediator mediator)
        {
            _mediator = mediator;
        }


        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var list = await _mediator.Send(new GetListGenericQuery<application>(null, null));
            if (list == null) return NotFound();
            return Ok(list);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var entity = await _mediator.Send(new GetGenericQuery<application>(x => x.Id == id, null));
            if (entity == null) return NotFound();
            return Ok(entity);
        }

        [HttpPost]
        public async Task<IActionResult> Post([FromBody] application entity)
        {
            var created = await _mediator.Send(new AddGenericCommand<application>(entity));
            if (created == null) return NotFound();

            // Automatically create a log for the new application
            await _mediator.Send(new AddGenericCommand<log>(new log
            {
                Id = Guid.NewGuid(),
                Message = $"Application '{created.Name}' was successfully created.",
                Level = "Info",
                AppId = created.Id,
                Timestamp = DateTime.UtcNow
            }));

            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(Guid id, [FromBody] application entity)
        {
            entity.Id = id;
            var updated = await _mediator.Send(new PutGenericCommand<application>(entity));
            if (updated == null) return NotFound();
            return Ok(updated);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var deleted = await _mediator.Send(new DeleteGenericCommand<application>(id));
            if (deleted == null) return NotFound();
            return Ok(deleted);
        }
    }
}
