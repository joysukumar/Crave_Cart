using System.ComponentModel.DataAnnotations;

namespace SwiggyCloneApi.Models
{
    public enum OrderStatus { Pending, Confirmed, Preparing, OutForDelivery, Delivered, Cancelled }

    public class Order
    {
        public int Id { get; set; }
        public int UserId { get; set; }
        public User? User { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public OrderStatus Status { get; set; } = OrderStatus.Pending;
        public ICollection<OrderItem>? Items { get; set; }
        public decimal Total { get; set; }
        public string? PaymentReference { get; set; }
    }

    public class OrderItem
    {
        public int Id { get; set; }
        public int MenuItemId { get; set; }
        public MenuItem? MenuItem { get; set; }
        public int Quantity { get; set; }
        public decimal UnitPrice { get; set; }
        public int OrderId { get; set; }
        public Order? Order { get; set; }
    }
}
