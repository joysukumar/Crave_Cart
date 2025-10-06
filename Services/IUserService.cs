using SwiggyCloneApi.DTOs;
using SwiggyCloneApi.Models;

namespace SwiggyCloneApi.Services
{
    public interface IUserService
    {
        Task<AuthResultDto?> RegisterAsync(RegisterDto dto);
        Task<AuthResultDto?> LoginAsync(LoginDto dto);
        Task<User?> GetByEmailAsync(string email);
    }
}
