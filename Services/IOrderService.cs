using Microsoft.AspNetCore.Mvc;
using SwiggyCloneApi.Models;

namespace SwiggyCloneApi.Services
{
    public interface IOrderService
    {

        Task<Order?> GetOrderAsync(int orderId);

            Task<Order> PlaceOrderAsync(int userId, IEnumerable<(int menuItemId, int qty)> items);

    }
}
