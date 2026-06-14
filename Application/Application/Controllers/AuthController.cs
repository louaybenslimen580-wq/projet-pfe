using Microsoft.AspNetCore.Mvc;
using Data.Context;
using Domain.Models;
using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;
using Microsoft.AspNetCore.Authorization;
using System.Security.Claims;

namespace Application.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AuthController(AppDbContext context)
        {
            _context = context;
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginRequest request)
        {
            var user = await _context.Users
                .Include(u => u.Role)
                .FirstOrDefaultAsync(u => u.Username == request.Username);
            if (user == null)
            {
                return Unauthorized(new { message = "Invalid username or password" });
            }

            var hasher = new Microsoft.AspNetCore.Identity.PasswordHasher<Domain.Models.user>();
            var verification = hasher.VerifyHashedPassword(user, user.PasswordHash, request.Password);
            
            // Fallback for plain text passwords
            bool isPlainTextMatch = user.PasswordHash == request.Password;

            if (verification == Microsoft.AspNetCore.Identity.PasswordVerificationResult.Failed && !isPlainTextMatch)
            {
                return Unauthorized(new { message = "Invalid username or password" });
            }

            // generate JWT
            var config = HttpContext.RequestServices.GetService(typeof(Microsoft.Extensions.Configuration.IConfiguration)) as Microsoft.Extensions.Configuration.IConfiguration;
            var secret = config?["Jwt:Key"] ?? "dev-key-change-this";
            var key = new Microsoft.IdentityModel.Tokens.SymmetricSecurityKey(System.Text.Encoding.ASCII.GetBytes(secret));

            var creds = new Microsoft.IdentityModel.Tokens.SigningCredentials(key, Microsoft.IdentityModel.Tokens.SecurityAlgorithms.HmacSha256);

            var claims = new List<System.Security.Claims.Claim>
            {
                new System.Security.Claims.Claim("UserId", user.Id.ToString()),
                new System.Security.Claims.Claim(System.Security.Claims.ClaimTypes.Name, user.Username),
                new System.Security.Claims.Claim(System.Security.Claims.ClaimTypes.Role, user.Role?.Name ?? "User")
            };

            var tokenDescriptor = new Microsoft.IdentityModel.Tokens.SecurityTokenDescriptor
            {
                Subject = new System.Security.Claims.ClaimsIdentity(claims),
                Expires = DateTime.UtcNow.AddHours(1),
                SigningCredentials = creds
            };

            var tokenHandler = new System.IdentityModel.Tokens.Jwt.JwtSecurityTokenHandler();
            var token = tokenHandler.CreateToken(tokenDescriptor);
            var tokenString = tokenHandler.WriteToken(token);

            return Ok(new { token = tokenString, user = new { id = user.Id.ToString(), username = user.Username, email = user.Email, roleId = user.RoleId.ToString(), roleName = user.Role?.Name ?? "User" } });
        }

        [Authorize]
        [HttpPost("change-password")]
        public async Task<IActionResult> ChangePassword([FromBody] ChangePasswordRequest request)
        {
            var userIdClaim = User.FindFirst("UserId")?.Value;
            if (string.IsNullOrEmpty(userIdClaim) || !Guid.TryParse(userIdClaim, out Guid userId))
            {
                return Unauthorized();
            }

            var user = await _context.Users.FindAsync(userId);
            if (user == null)
            {
                return NotFound(new { message = "User not found" });
            }

            var hasher = new Microsoft.AspNetCore.Identity.PasswordHasher<Domain.Models.user>();
            var verification = hasher.VerifyHashedPassword(user, user.PasswordHash, request.CurrentPassword);
            
            // Fallback for plain text passwords (common in dev/initial data)
            bool isPlainTextMatch = user.PasswordHash == request.CurrentPassword;
            
            if (verification == Microsoft.AspNetCore.Identity.PasswordVerificationResult.Failed && !isPlainTextMatch)
            {
                return BadRequest(new { message = "Incorrect current password" });
            }

            user.PasswordHash = hasher.HashPassword(user, request.NewPassword);
            await _context.SaveChangesAsync();

            return Ok(new { message = "Password changed successfully" });
        }
    }

    public class LoginRequest
    {
        public string Username { get; set; } = string.Empty;
        public string Password { get; set; } = string.Empty;
    }

    public class ChangePasswordRequest
    {
        public string CurrentPassword { get; set; } = string.Empty;
        public string NewPassword { get; set; } = string.Empty;
    }
}
