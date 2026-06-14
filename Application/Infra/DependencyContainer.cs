using System;
using System.Collections.Generic;
using System.Text;
using Data.Repositories;
using Domain.Commands;
using Domain.Handlers;
using Domain.Interface;
using Domain.Models;
using Domain.Queries;
using MediatR;
using Microsoft.Extensions.DependencyInjection;

namespace Infra
{
    public class DependencyContainer
    {
        public static void RegisterServices(IServiceCollection services)
        {
            // Generic Repository
            services.AddScoped(typeof(IGenericRepository<>), typeof(GenericRepository<>));

            // application
            services.AddTransient<IRequestHandler<GetListGenericQuery<application>, IEnumerable<application>>, GetListGenericHandler<application>>();
            services.AddTransient<IRequestHandler<GetGenericQuery<application>, application>, GetGenericHandler<application>>();
            services.AddTransient<IRequestHandler<PutGenericCommand<application>, application>, PutGenericHandler<application>>();
            services.AddTransient<IRequestHandler<DeleteGenericCommand<application>, application>, DeleteGenericHandler<application>>();
            services.AddTransient<IRequestHandler<AddGenericCommand<application>, application>, AddGenericHandler<application>>();

            // log
            services.AddTransient<IRequestHandler<GetListGenericQuery<log>, IEnumerable<log>>, GetListGenericHandler<log>>();
            services.AddTransient<IRequestHandler<GetGenericQuery<log>, log>, GetGenericHandler<log>>();
            services.AddTransient<IRequestHandler<PutGenericCommand<log>, log>, PutGenericHandler<log>>();
            services.AddTransient<IRequestHandler<DeleteGenericCommand<log>, log>, DeleteGenericHandler<log>>();
            services.AddTransient<IRequestHandler<AddGenericCommand<log>, log>, AddGenericHandler<log>>();

            // user
            services.AddTransient<IRequestHandler<GetListGenericQuery<user>, IEnumerable<user>>, GetListGenericHandler<user>>();
            services.AddTransient<IRequestHandler<GetGenericQuery<user>, user>, GetGenericHandler<user>>();
            services.AddTransient<IRequestHandler<PutGenericCommand<user>, user>, PutGenericHandler<user>>();
            services.AddTransient<IRequestHandler<DeleteGenericCommand<user>, user>, DeleteGenericHandler<user>>();
            services.AddTransient<IRequestHandler<AddGenericCommand<user>, user>, AddGenericHandler<user>>();

            // role
            services.AddTransient<IRequestHandler<GetListGenericQuery<role>, IEnumerable<role>>, GetListGenericHandler<role>>();
            services.AddTransient<IRequestHandler<GetGenericQuery<role>, role>, GetGenericHandler<role>>();
            services.AddTransient<IRequestHandler<PutGenericCommand<role>, role>, PutGenericHandler<role>>();
            services.AddTransient<IRequestHandler<DeleteGenericCommand<role>, role>, DeleteGenericHandler<role>>();
            services.AddTransient<IRequestHandler<AddGenericCommand<role>, role>, AddGenericHandler<role>>();

            // notification
            services.AddTransient<IRequestHandler<GetListGenericQuery<notification>, IEnumerable<notification>>, GetListGenericHandler<notification>>();
            services.AddTransient<IRequestHandler<GetGenericQuery<notification>, notification>, GetGenericHandler<notification>>();
            services.AddTransient<IRequestHandler<PutGenericCommand<notification>, notification>, PutGenericHandler<notification>>();
            services.AddTransient<IRequestHandler<DeleteGenericCommand<notification>, notification>, DeleteGenericHandler<notification>>();
            services.AddTransient<IRequestHandler<AddGenericCommand<notification>, notification>, AddGenericHandler<notification>>();
        }
    }
}
