using System.ComponentModel.DataAnnotations;

namespace SwiggyCloneApi.Models
{
    public class Address
    {
        public int Id { get; set; }
        [Required] public string Line1 { get; set; } = null!;
        public string? Line2 { get; set; }
        [Required] public string City { get; set; } = null!;
        [Required] public string Pincode { get; set; } = null!;
        public int UserId { get; set; }
        public User? User { get; set; }
    }
}
