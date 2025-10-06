using Microsoft.EntityFrameworkCore;
using SwiggyCloneApi.Data;
using SwiggyCloneApi.Models;

namespace SwiggyCloneApi.Services
{
    public class OrderService : IOrderService
    {
        private readonly AppDbContext _db;
        public OrderService(AppDbContext db) { _db = db; }

        public async Task<Order> PlaceOrderAsync(int userId, IEnumerable<(int menuItemId,int qty)> items)
        {
            var order = new Order { UserId = userId, CreatedAt = DateTime.UtcNow, Status = OrderStatus.Confirmed };
            order.Items = new List<OrderItem>();

            foreach (var (menuItemId, qty) in items)
            {
                var menu = await _db.MenuItems.FindAsync(menuItemId);
                if (menu == null) throw new Exception($"MenuItem {menuItemId} not found");
                order.Items.Add(new OrderItem { MenuItemId = menuItemId, Quantity = qty, UnitPrice = menu.Price });
                order.Total += menu.Price * qty;
            }

            _db.Orders.Add(order);
            await _db.SaveChangesAsync();
            return order;
        }

        public Task<Order?> GetOrderAsync(int orderId) =>
            _db.Orders.Include(o => o.Items!).ThenInclude(i => i.MenuItem).FirstOrDefaultAsync(o => o.Id == orderId);
    }
}
