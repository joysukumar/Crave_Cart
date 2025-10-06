using System.ComponentModel.DataAnnotations;

namespace SwiggyCloneApi.Models
{
    public class Restaurant
    {
        public int Id { get; set; }
        [Required] public string Name { get; set; } = null!;
        public string? Description { get; set; }
        public string? Cuisine { get; set; }
        public string? ImageUrl { get; set; }
        public ICollection<MenuItem>? MenuItems { get; set; }
    }
}
