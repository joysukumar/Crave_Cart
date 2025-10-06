namespace SwiggyCloneApi.DTOs
{
    public record RegisterDto(string Name, string Email, string Password);
    public record LoginDto(string Email, string Password);
    public record AuthResultDto(int Id, string Token, string Email, string Name);
}
