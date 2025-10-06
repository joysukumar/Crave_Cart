using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SwiggyCloneApi.Services;

namespace SwiggyCloneApi.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class OrdersController : ControllerBase
    {
        private readonly IOrderService _orders;
        public OrdersController(IOrderService orders) { _orders = orders; }

        [HttpPost("place")]
        [Authorize]
        public async Task<IActionResult> Place(OrderPlaceDto dto)
        {
            // Extract userId from JWT claims
            var userIdClaim = User.FindFirst("id")?.Value; // use "sub" if your token uses that
            if (userIdClaim == null) return Unauthorized();

            int userId = int.Parse(userIdClaim);
            var order = await _orders.PlaceOrderAsync(userId, dto.Items.Select(i => (i.MenuItemId, i.Quantity)));
            return Ok(order);
        }

        [HttpGet("{id:int}")]
        [Authorize]
        public async Task<IActionResult> Get(int id)
        {
            var order = await _orders.GetOrderAsync(id);
            if (order == null) return NotFound();
            return Ok(order);
        }
    }

    public record OrderPlaceDto( IEnumerable<OrderItemDto> Items);
    public record OrderItemDto(int MenuItemId, int Quantity);
}
