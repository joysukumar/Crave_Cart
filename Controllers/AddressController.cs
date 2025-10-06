using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SwiggyCloneApi.Data;
using SwiggyCloneApi.Models;

namespace Crave_Cart.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class AddressController : ControllerBase
    {
            private readonly AppDbContext _context;

            public AddressController(AppDbContext context)
            {
                _context = context;
            }

            // GET: api/Address/User/5
            [HttpGet("User/{userId}")]
            public async Task<IActionResult> GetAddresses(int userId)
            {
                var addresses = await _context.Addresses
                    .Where(a => a.UserId == userId)
                    .ToListAsync();

                if (addresses == null || addresses.Count == 0)
                    return NotFound("No addresses found for this user.");

                return Ok(addresses);
            }



            // POST: api/Address
            [HttpPost]
            public async Task<IActionResult> AddAddress([FromBody] Address address)
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                _context.Addresses.Add(address);
                await _context.SaveChangesAsync();

                return CreatedAtAction(nameof(GetAddresses), new { userId = address.UserId }, address);
            }

            // PUT: api/Address/5
            [HttpPut("{id}")]
            public async Task<IActionResult> UpdateAddress(int id, [FromBody] Address address)
            {
                if (id != address.Id)
                    return BadRequest("Address ID mismatch.");

                _context.Entry(address).State = EntityState.Modified;

                try
                {
                    await _context.SaveChangesAsync();
                }
                catch (DbUpdateConcurrencyException)
                {
                    if (!_context.Addresses.Any(a => a.Id == id))
                        return NotFound("Address not found.");
                    else
                        throw;
                }

                return NoContent();
            }

            // DELETE: api/Address/5
            [HttpDelete("{id}")]
            public async Task<IActionResult> DeleteAddress(int id)
            {
                var address = await _context.Addresses.FindAsync(id);
                if (address == null)
                    return NotFound("Address not found.");

                _context.Addresses.Remove(address);
                await _context.SaveChangesAsync();

                return NoContent();
            }
        }
    }