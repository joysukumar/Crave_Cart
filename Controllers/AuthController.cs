using Microsoft.AspNetCore.Mvc;
using SwiggyCloneApi.DTOs;
using SwiggyCloneApi.Services;

namespace SwiggyCloneApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IUserService _users;
        public AuthController(IUserService users) { _users = users; }

        [HttpPost("register")]
        public async Task<IActionResult> Register(RegisterDto dto)
        {
            var res = await _users.RegisterAsync(dto);
            if (res == null) return BadRequest(new { message = "Email already exists" });
            return Ok(res);
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login(LoginDto dto)
        {
            var res = await _users.LoginAsync(dto);
            if (res == null) return Unauthorized();
            return Ok(res);
        }
    }
}
