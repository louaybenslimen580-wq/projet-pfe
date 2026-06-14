using System;
using System.Collections.Generic;
using System.Linq.Expressions;
using System.Linq;
using System.Text;
using Microsoft.EntityFrameworkCore.Query;
using Microsoft.EntityFrameworkCore;
using System.Threading.Tasks;
using Data.Context;
using Domain.Interface;


namespace Data.Repositories
{
    public class GenericRepository<TEntity> : IGenericRepository<TEntity> where TEntity : class
    {
        protected readonly AppDbContext context;
        private DbSet<TEntity> table = null;

        #region Constructor
        public GenericRepository(AppDbContext context)
        {
            this.context = context;
            table = this.context.Set<TEntity>();
        }
        #endregion

        #region Create Funtion
        public TEntity Add(TEntity entity)
        {
            try
            {
                table.Add(entity);
                context.SaveChanges();
                return entity;
            }
            catch (Exception ex)
            {
                Console.WriteLine(entity);
                throw;
            }
        }
        #endregion

        #region Read Function
        public TEntity Get(Expression<Func<TEntity, bool>> condition, Func<IQueryable<TEntity>, IIncludableQueryable<TEntity, object>> includes = null)
        {
            try
            {
                IQueryable<TEntity> query = table;

                if (includes != null)
                {
                    query = includes(query);
                }
                if (condition != null)
                    return query.FirstOrDefault(condition);
                else
                    return query.FirstOrDefault();
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex);
                throw;
            }
        }

        public IEnumerable<TEntity> GetList(Expression<Func<TEntity, bool>> condition, Func<IQueryable<TEntity>, IIncludableQueryable<TEntity, object>> includes = null, int? take = null)
        {
            try
            {

                IQueryable<TEntity> query = table;

                if (includes != null)
                {
                    query = includes(query);
                }
                if (condition != null)
                    query = query.Where(condition);

                if (take.HasValue)
                    query = query.Take(take.Value);

                return query.ToList();
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex);
                throw;
            }

        }
        #endregion

        #region Update Function
        public TEntity Put(TEntity entity)
        {
            try
            {
                table.Attach(entity);
                context.Entry(entity).State = EntityState.Modified;
                context.SaveChanges();
                return entity;


            }
            catch (Exception ex)
            {
                Console.WriteLine(ex);
                throw;
            }

        }
        #endregion

        #region Remove Function
        public TEntity Remove(Guid id)
        {
            try
            {
                TEntity entity = table.Find(id);
                if (entity == null)
                    return null;
                else
                {
                    table.Remove(entity);
                    context.SaveChanges();
                    return entity;
                }
            }
            catch (Exception ex)
            {
                Console.WriteLine(ex);
                throw;
            }
        }
        #endregion
        public async Task<TEntity> FirstOrDefaultAsync(Expression<Func<TEntity, bool>> predicate)
        {
            return await context.Set<TEntity>().FirstOrDefaultAsync(predicate);
        }

        public async Task<IEnumerable<TEntity>> GetListAsync(Expression<Func<TEntity, bool>> predicate, Func<IQueryable<TEntity>, IOrderedQueryable<TEntity>> orderBy = null)
        {
            IQueryable<TEntity> query = table.Where(predicate);

            if (orderBy != null)
            {
                query = orderBy(query);
            }

            return await query.ToListAsync();
        }

        public async Task<IEnumerable<TEntity>> GetListAsync()
        {
            return await table.ToListAsync();
        }
    }
}
