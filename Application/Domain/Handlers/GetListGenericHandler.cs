using System;
using System.Collections.Generic;
using System.Text;
using Domain.Queries;
using MediatR;
using System.Threading.Tasks;
using System.Threading;
using Domain.Interface;

namespace Domain.Handlers
{
    public class GetListGenericHandler<TEntity> : IRequestHandler<GetListGenericQuery<TEntity>, IEnumerable<TEntity>> where TEntity : class
    {
        private readonly IGenericRepository<TEntity> Repository;
        public GetListGenericHandler(IGenericRepository<TEntity> Repository)
        {
            this.Repository = Repository;
        }

        public async Task<IEnumerable<TEntity>> Handle(GetListGenericQuery<TEntity> request, CancellationToken cancellationToken)
        {

            var result = Repository.GetList(request.Condition, request.Includes, request.Take);
            return await Task.FromResult(result);
        }
    }
}
