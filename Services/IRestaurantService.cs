using SwiggyCloneApi.Models;

namespace SwiggyCloneApi.Services
{
    public interface IRestaurantService
    {
        Task<IEnumerable<Restaurant>> GetAllAsync();
        Task<Restaurant?> GetByIdAsync(int id);
    }
}
