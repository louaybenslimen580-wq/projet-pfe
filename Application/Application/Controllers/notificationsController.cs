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
    public class notificationsController : ControllerBase
    {
        private readonly IMediator _mediator;

        public notificationsController(IMediator mediator)
        {
            _mediator = mediator;
        }

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var list = await _mediator.Send(new GetListGenericQuery<notification>(null, null));
            if (list == null) return NotFound();
            return Ok(list);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var entity = await _mediator.Send(new GetGenericQuery<notification>(x => x.Id == id, null));
            if (entity == null) return NotFound();
            return Ok(entity);
        }

        [HttpPost]
        public async Task<IActionResult> Post([FromBody] notification entity)
        {
            var created = await _mediator.Send(new AddGenericCommand<notification>(entity));
            if (created == null) return NotFound();
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, created);
        }

        [HttpPut("{id}")]
        public async Task<IActionResult> Put(Guid id, [FromBody] notification entity)
        {
            entity.Id = id;
            var updated = await _mediator.Send(new PutGenericCommand<notification>(entity));
            if (updated == null) return NotFound();
            return Ok(updated);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var deleted = await _mediator.Send(new DeleteGenericCommand<notification>(id));
            if (deleted == null) return NotFound();
            return Ok(deleted);
        }
    }
}
