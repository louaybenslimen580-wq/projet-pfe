using System;
using System.Collections.Generic;
using System.Text;
using System.Threading;
using System.Threading.Tasks;
using Domain.Commands;
using Domain.Interface;
using MediatR;

namespace Domain.Handlers
{
    public class AddGenericHandler<TEntity> : IRequestHandler<AddGenericCommand<TEntity>, TEntity > where TEntity :class 
    {
        private readonly IGenericRepository<TEntity> Repository;

        public AddGenericHandler(IGenericRepository<TEntity> repository)
        {
            Repository = repository;
        }
        public async Task<TEntity> Handle(AddGenericCommand<TEntity> request ,CancellationToken cancellationToken)
        {
            var result = ((IGenericRepository<TEntity>)Repository).Add(request.Entity);
            return result;
        }
    }
}
