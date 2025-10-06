using System.ComponentModel.DataAnnotations;

namespace SwiggyCloneApi.Models
{
    public enum Role { Customer, Restaurant, Admin, DeliveryPartner }

    public class User
    {
        public int Id { get; set; }
        [Required] public string Name { get; set; } = null!;
        [Required] public string Email { get; set; } = null!;
        [Required] public string PasswordHash { get; set; } = null!;
        public Role Role { get; set; } = Role.Customer;
        public ICollection<Address>? Addresses { get; set; }
    }
}
