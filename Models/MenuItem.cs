using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;

namespace SwiggyCloneApi.Models
{
    public class MenuItem
    {
        public int Id { get; set; }
        [Required] public string Name { get; set; } = null!;
        public string? Description { get; set; }
        public decimal Price { get; set; }
        public string? ImageUrl { get; set; }
        public int RestaurantId { get; set; }
        [JsonIgnore]
        public Restaurant? Restaurant { get; set; }
    }
}
