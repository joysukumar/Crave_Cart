using Microsoft.EntityFrameworkCore;
using SwiggyCloneApi.Data;
using SwiggyCloneApi.Models;

namespace SwiggyCloneApi.Services
{
    public class RestaurantService : IRestaurantService
    {
        private readonly AppDbContext _db;
        public RestaurantService(AppDbContext db) { _db = db; }

        public async Task<IEnumerable<Restaurant>> GetAllAsync() =>
            await _db.Restaurants.Include(r => r.MenuItems).ToListAsync();

        public Task<Restaurant?> GetByIdAsync(int id) =>
            _db.Restaurants.Include(r => r.MenuItems).FirstOrDefaultAsync(r => r.Id == id);
    }
}
