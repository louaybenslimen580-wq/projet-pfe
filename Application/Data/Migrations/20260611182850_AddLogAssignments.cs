using System;
using Microsoft.EntityFrameworkCore.Migrations;

namespace Data.Migrations
{
    public partial class AddLogAssignments : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.CreateTable(
                name: "LogAssignments",
                columns: table => new
                {
                    Id = table.Column<Guid>(nullable: false),
                    LogId = table.Column<Guid>(nullable: false),
                    AssignedToUserId = table.Column<Guid>(nullable: false),
                    AssignedByUserId = table.Column<Guid>(nullable: false),
                    AssignedAt = table.Column<DateTime>(nullable: false)
                },
                constraints: table =>
                {
                    table.PrimaryKey("PK_LogAssignments", x => x.Id);
                    table.ForeignKey(
                        name: "FK_LogAssignments_Users_AssignedByUserId",
                        column: x => x.AssignedByUserId,
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_LogAssignments_Users_AssignedToUserId",
                        column: x => x.AssignedToUserId,
                        principalTable: "Users",
                        principalColumn: "Id");
                    table.ForeignKey(
                        name: "FK_LogAssignments_Logs_LogId",
                        column: x => x.LogId,
                        principalTable: "Logs",
                        principalColumn: "Id",
                        onDelete: ReferentialAction.Cascade);
                });

            migrationBuilder.CreateIndex(
                name: "IX_LogAssignments_AssignedByUserId",
                table: "LogAssignments",
                column: "AssignedByUserId");

            migrationBuilder.CreateIndex(
                name: "IX_LogAssignments_AssignedToUserId",
                table: "LogAssignments",
                column: "AssignedToUserId");

            migrationBuilder.CreateIndex(
                name: "IX_LogAssignments_LogId",
                table: "LogAssignments",
                column: "LogId");
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropTable(
                name: "LogAssignments");
        }
    }
}