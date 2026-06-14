using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Expressions;
using System.Text;
using MediatR;
using Microsoft.EntityFrameworkCore.Query;

namespace Domain.Queries
{
    public class GetListGenericQuery<TEntity> : IRequest<IEnumerable<TEntity>> where TEntity : class
    {
        public GetListGenericQuery(Expression<Func<TEntity , bool>> condition , 
            Func<IQueryable<TEntity>, IIncludableQueryable<TEntity , object>> includes =null,
            int? take = null)
        {
            Condition = condition;
            Includes = includes;
            Take = take;
        }
        public Expression<Func<TEntity, bool>> Condition { get; } 
        public Func<IQueryable<TEntity>, IIncludableQueryable<TEntity, object>> Includes { get; }
        public int? Take { get; }
    }
}
