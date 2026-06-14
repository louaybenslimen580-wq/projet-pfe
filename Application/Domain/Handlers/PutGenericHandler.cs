using System;
using System.Collections.Generic;
using System.Text;
using Domain.Commands;
using MediatR;
using System.Threading.Tasks;
using System.Threading;
using Domain.Interface;

namespace Domain.Handlers
{
    public class PutGenericHandler<TEntity> : IRequestHandler<PutGenericCommand<TEntity>, TEntity> where TEntity : class
    {
        private readonly IGenericRepository<TEntity> Repository;

        public PutGenericHandler(IGenericRepository<TEntity> repository)
        {
            Repository = repository;
        }
        public async Task<TEntity> Handle(PutGenericCommand<TEntity> request, CancellationToken cancellationToken)
        {
            var result = ((IGenericRepository<TEntity>)Repository).Put(request.Entity);
            return result;
        }
    }
  
}
