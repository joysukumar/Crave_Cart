
const apiBase = 'https://localhost:7024/api';

/* ------------------ Helpers ------------------ */
function getHeaders() {
    const token = localStorage.getItem('token');
    return {
        'Content-Type': 'application/json',
        'Authorization': token ? 'Bearer ' + token : ''
    };
}

function getCurrentUserId() {
    const user = localStorage.getItem('user');
    if (user) {
        try {
            const parsed = JSON.parse(user);
            return parsed.id || parsed.userId;
        } catch {
            return null;
        }
    }
    return localStorage.getItem('userId'); // fallback
}

function cartKey(userId) {
    return `cart_${userId}`;
}

function getCartData(userId) {
    if (!userId) return null;
    const str = localStorage.getItem(cartKey(userId));
    if (str) try { return JSON.parse(str); } catch { return null; }
    return null;
}

function saveCartData(userId, cartData) {
    if (userId) localStorage.setItem(cartKey(userId), JSON.stringify(cartData));
}

/* ------------------ Auth ------------------ */
async function register(event) {
    event.preventDefault();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const res = await fetch(`${apiBase}/Auth/register`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ name, email, password })
    });

    const data = await res.json();
    if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('userId', data.id);
        alert('Registration successful');
        window.location.href = 'restaurant.html';
    } else {
        alert(data.message || 'Registration failed');
    }
}

async function login(event) {
    event.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    const res = await fetch(`${apiBase}/Auth/login`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    if (res.ok) {
        localStorage.setItem('token', data.token);
        localStorage.setItem('userId', data.id);
        window.location.href = 'restaurant.html';
    } else {
        alert('Invalid credentials');
    }
}

function logout() {
    const userId = getCurrentUserId();
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('user');
    localStorage.removeItem('selectedAddressId');
    if (userId) localStorage.removeItem(cartKey(userId));
    window.location.replace('index.html');
}

/* ------------------ Restaurants ------------------ */
async function loadRestaurants() {
    if (!getCurrentUserId()) return alert('User not logged in!');
    const res = await fetch(`${apiBase}/Restaurants`, { headers: getHeaders() });
    if (!res.ok) return alert('Failed to load restaurants');

    const restaurants = await res.json();
    const container = document.getElementById('restaurant-list');
    container.innerHTML = '';

    restaurants.forEach(r => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${r.imageUrl || 'fallback.jpg'}" alt="${r.name}" />
            <div class="card-content">
                <h3>${r.name}</h3>
                <p>${r.cuisine || ''}</p>
                <button onclick="viewMenu(${r.id})">View Menu</button>
            </div>
        `;
        container.appendChild(card);
    });
}

function viewMenu(restaurantId) {
    if (!getCurrentUserId()) return alert('User not logged in!');
    localStorage.setItem('restaurantId', restaurantId);
    window.location.href = 'menu.html';
}

/* ------------------ Menu ------------------ */
async function loadMenu() {
    if (!getCurrentUserId()) return alert('User not logged in!');
    const restaurantId = localStorage.getItem('restaurantId');
    const res = await fetch(`${apiBase}/Restaurants/${restaurantId}`, { headers: getHeaders() });
    if (!res.ok) return alert('Failed to load menu');
    const restaurant = await res.json();

    const container = document.getElementById('menu-list');
    container.innerHTML = '';

    restaurant.menuItems.forEach(item => {
        container.innerHTML += `
            <div class="menu-card">
                <div class="info">
                    <h3>${item.name}</h3>
                    <p class="price">₹${item.price}</p>
                    <p class="desc">${item.description || "Delicious food item"}</p>
                </div>
                <div class="qty-box">
                    <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
                    <input type="text" id="qty-${item.id}" value="1" readonly />
                    <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
                </div>
                <div class="image-box">
                    <img src="${item.imageUrl || 'fallback.jpg'}" alt="${item.name}" />
                    <button onclick="addToCart(${item.id})">ADD</button>
                </div>
            </div>
        `;
    });
}

/* ------------------ Cart ------------------ */
function addToCart(menuItemId) {
    const userId = getCurrentUserId();
    if (!userId) return alert('User not logged in!');

    const restaurantId = localStorage.getItem('restaurantId');
    let cartData = getCartData(userId);

    if (!cartData || cartData.restaurantId !== restaurantId) {
        cartData = { userId, restaurantId, items: [] };
    }

    const input = document.getElementById(`qty-${menuItemId}`);
    const qty = parseInt(input?.value) || 1;

    const idx = cartData.items.findIndex(x => x.menuItemId === menuItemId);
    if (idx > -1) cartData.items[idx].quantity = qty;
    else cartData.items.push({ menuItemId, quantity: qty });

    saveCartData(userId, cartData);
    updateCartCount();
    alert('Added to cart');
}

function changeQty(id, delta) {
    const cartInput = document.getElementById(`cart-qty-${id}`);
    const menuInput = document.getElementById(`qty-${id}`);
    const input = cartInput || menuInput;
    if (!input) return;

    let value = parseInt(input.value) || 1;
    value = Math.max(1, value + delta);
    input.value = value;

    if (cartInput) {
        const userId = getCurrentUserId();
        const cartData = getCartData(userId);
        if (!cartData) return;
        const idx = cartData.items.findIndex(x => x.menuItemId === id);
        if (idx > -1) {
            cartData.items[idx].quantity = value;
            saveCartData(userId, cartData);
            renderCart();
            updateCartCount();
        }
    }
}


async function renderCart() {
    const userId = getCurrentUserId();
    if (!userId) return alert('User not logged in!');

    const cartData = getCartData(userId);
    const container = document.getElementById('cart-list');
    if (!container) return; // safety
    container.innerHTML = '';

    if (!cartData || !Array.isArray(cartData.items) || cartData.items.length === 0) {
        container.innerHTML = '<p>Your cart is empty</p>';
        const totalEl = document.getElementById('cart-total');
        if (totalEl) totalEl.innerText = 'Total: ₹0';
        return;
    }

    const res = await fetch(`${apiBase}/Restaurants/${cartData.restaurantId}`, { headers: getHeaders() });
    if (!res.ok) { container.innerHTML = '<p>Failed to load restaurant data</p>'; return; }
    const restaurant = await res.json();

    let subtotal = 0;
    cartData.items.forEach(item => {
        const menuItem = restaurant.menuItems.find(mi => mi.id === item.menuItemId);
        if (!menuItem) return;
        const itemTotal = menuItem.price * item.quantity;
        subtotal += itemTotal;

        const div = document.createElement('div');
        div.className = 'card';
        div.innerHTML = `
            <img src="${menuItem.imageUrl || ''}" alt="${menuItem.name}" />
            <div class="info">
                <h3>${menuItem.name}</h3>
                <p>Unit Price: ₹${menuItem.price}</p>
                <p>Subtotal: ₹${itemTotal}</p>
            </div>
            <div class="qty-box">
                <button onclick="changeQty(${item.menuItemId}, 1)">+</button>
                <input type="text" id="cart-qty-${item.menuItemId}" value="${item.quantity}" readonly />
                <button onclick="changeQty(${item.menuItemId}, -1)">−</button>
            </div>
            <button class="remove-btn" onclick="removeFromCart(${item.menuItemId})">Remove</button>
        `;
        container.appendChild(div);
    });

    const gstRate = 0.05;
    const deliveryFee = 50;
    const gstAmount = subtotal * gstRate;
    const total = subtotal + gstAmount + deliveryFee;

    const totalsDiv = document.getElementById('cart-totals') || document.createElement('div');
    totalsDiv.id = 'cart-totals';
    totalsDiv.innerHTML = `
        <p>Subtotal: ₹${subtotal.toFixed(2)}</p>
        <p>GST (5%): ₹${gstAmount.toFixed(2)}</p>
        <p>Delivery Fee: ₹${deliveryFee.toFixed(2)}</p>
        <h4>Total Payable: ₹${total.toFixed(2)}</h4>
    `;
    container.appendChild(totalsDiv);

    updateCartCount();
}



function removeFromCart(menuItemId) {
    const userId = getCurrentUserId();
    let cartData = getCartData(userId) || { userId, restaurantId: localStorage.getItem('restaurantId'), items: [] };
    cartData.items = cartData.items.filter(i => i.menuItemId !== menuItemId);
    saveCartData(userId, cartData);
    renderCart();
    updateCartCount();
}

function updateCartCount() {
    const cartLink = document.getElementById('cart-link');
    if (!cartLink) return;
    const userId = getCurrentUserId();
    const cartData = getCartData(userId);
    const count = cartData?.items?.length || 0;
    cartLink.setAttribute('data-count', count);
}



// ---------- Checkout / Place order (use per-user cart items) ----------
function checkout() {
    const userId = getCurrentUserId();
    if (!userId) return alert('User not logged in!');
    const cartData = getCartData(userId);
    if (!cartData || !cartData.items.length) return alert('Cart is empty!');
    window.location.href = 'order.html';
}

/* ------------------ Orders ------------------ */
async function renderOrder() {
    const userId = getCurrentUserId();
    const cart = getCartData(userId);
    const container = document.getElementById('order-list');
    container.innerHTML = '';
    let total = 0;

    const addressContainer = document.getElementById('delivery-address');
    const selectedAddressId = localStorage.getItem('selectedAddressId');
    if (selectedAddressId) {
        const res = await fetch(`${apiBase}/Address/User/${userId}`, { headers: getHeaders() });
        if (res.ok) {
            const addresses = await res.json();
            const addr = addresses.find(a => a.id == selectedAddressId);
            addressContainer.innerHTML = addr
                ? `<h3>Delivery Address</h3><p>${addr.line1} ${addr.line2 || ''}</p><p>${addr.city} - ${addr.pincode}</p>`
                : `<p style="color:red;">Address not found.</p>`;
        }
    } else {
        addressContainer.innerHTML = `<p style="color:gray;">No delivery address selected.</p>`;
    }

    if (!cart?.items?.length) {
        container.innerHTML = '<p>No items to order</p>';
        document.getElementById('order-total').innerText = 'Total: ₹0';
        return;
    }

    const res = await fetch(`${apiBase}/Restaurants/${cart.restaurantId}`, { headers: getHeaders() });
    const restaurant = await res.json();

    cart.items.forEach(item => {
        const menuItem = restaurant.menuItems.find(mi => mi.id === item.menuItemId);
        if (!menuItem) return;
        const subTotal = menuItem.price * item.quantity;
        total += subTotal;
        container.innerHTML += `<div class="order-item"><span>${menuItem.name} × ${item.quantity}</span><span>₹${subTotal}</span></div>`;
    });

    document.getElementById('order-total').innerText = 'Total: ₹' + total;
}


document.addEventListener('DOMContentLoaded', () => {
    // Attach click listener
    const btn = document.getElementById('confirm-order-btn');
    if (btn) {
        btn.addEventListener('click', async () => {
            btn.disabled = true; // prevent multiple clicks
            btn.innerText = 'Placing order...';

            await placeOrder();

            btn.disabled = false;
            btn.innerText = 'Confirm & Place Order';
        });
    }
});

// --------------------- PLACE ORDER ---------------------
async function placeOrder() {
    console.log("placeOrder() called");

    const userId = getCurrentUserId();
    console.log("userId:", userId);
    if (!userId) return alert('User not logged in!');

    const cart = getCartData(userId);
    console.log("cart:", cart);
    if (!cart || !cart.items?.length) return alert('Cart is empty!');

    try {
        console.log("Sending order to backend...");
        const res = await fetch(`${apiBase}/Orders/place`, {
            method: 'POST',
            headers: getHeaders(),
            body: JSON.stringify({
                Items: cart.items.map(i => ({
                    MenuItemId: i.menuItemId,
                    Quantity: i.quantity
                }))
            })
        });

        console.log("Fetch completed, status:", res.status);
        const text = await res.text();
        console.log("Response text:", text);

        if (!res.ok) {
            alert('Order failed: ' + text);
            return;
        }

        const data = JSON.parse(text);

        // Clear cart
        localStorage.removeItem(`cart_${userId}`);
        updateCartCount();

        // Show success alert with Order ID
        alert(`Order placed successfully!`);

        // Optionally, reload page or redirect to restaurants
        window.location.href = 'restaurant.html';

    } catch (err) {
        console.error('Place order error:', err);
        alert('Error placing order: ' + err.message);
    }
}


// -------------------- Cart Addresses --------------------
async function renderAddresses(userId) {
    const container = document.getElementById('address-list');
    container.innerHTML = 'Loading...';

    try {
        const res = await fetch(`${apiBase}/Address/User/${userId}`, { headers: getHeaders() });
        if (res.status === 404) {
            // No addresses found
            container.innerHTML = '<p>No addresses found.</p>';
            return;
        }

        if (!res.ok) throw new Error(`Server error: ${res.status}`);


        const addresses = await res.json();
        container.innerHTML = '';
        if (addresses.length === 0) {
            container.innerHTML = '<p>No addresses found.</p>';
            return;
        }

        addresses.forEach(addr => {
            const div = document.createElement('div');
            div.className = 'address-card';
            div.innerHTML = `
        <div class="address-select">
            <input type="radio" name="selectedAddress" value="${addr.id}">
        </div>
        <div class="address-text">
            <p>${addr.line1} ${addr.line2 || ''}</p>
            <p>${addr.city} - ${addr.pincode}</p>
        </div>
    `;
            container.appendChild(div);
        });


    } catch (error) {
        container.innerHTML = `<p>Error loading addresses: ${error.message}</p>`;
    }
}


async function addNewAddress1() {
    const userId = getCurrentUserId();
    if (!userId) return alert('User not logged in!');
    const line1 = prompt("Enter address line 1:");
    const city = prompt("Enter city:");
    const pincode = prompt("Enter pincode:");
    if (!line1 || !city || !pincode) return alert("All fields are required");

    const res = await fetch(`${apiBase}/Address`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ userId, line1, city, pincode })
    });

    if (res.ok) {
        alert('Address added successfully!');
        renderAddresses(userId);
    } else {
        alert('Failed to add address');
    }
}

// -------------------- Profile - Addresses --------------------
async function renderAddress(userId) {
    const container = document.getElementById('address-list1');
    container.innerHTML = 'Loading...';

    try {
        const res = await fetch(`${apiBase}/Address/User/${userId}`, { headers: getHeaders() });
        if (res.status === 404) {
            container.innerHTML = '<p>No addresses found.</p>';
            return;
        }

        if (!res.ok) throw new Error(`Server error: ${res.status}`);

        const addresses = await res.json();
        container.innerHTML = '';

        if (addresses.length === 0) {
            container.innerHTML = '<p>No addresses found.</p>';
            return;
        }

        // Get user name from localStorage (do NOT store in DB)
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        const userName = user.name || '';

        addresses.forEach(addr => {
            const div = document.createElement('div');
            div.className = 'address-card1';
            div.dataset.id = addr.id;

            div.innerHTML = `
                <div class="address-text1">
                    <p class="addr-name">${userName}</p> <!-- Display user name -->
                    <p class="addr-line1">${addr.line1} ${addr.line2 || ''}</p>
                    <p class="addr-line2">${addr.city} - ${addr.zip || addr.pincode}</p>
                </div>
                <div class="address-actions1">
                    <button onclick="editAddress(${addr.id})">Edit</button>
                    <button onclick="deleteAddress(${addr.id})">Delete</button>
                </div>
            `;

            container.appendChild(div);
        });
    } catch (error) {
        container.innerHTML = `<p>Error loading addresses: ${error.message}</p>`;
    }
}


async function addNewAddress() {
    const userId = getCurrentUserId();
    if (!userId) return alert('User not logged in!');
    const line1 = prompt("Enter address line 1:");
    const city = prompt("Enter city:");
    const pincode = prompt("Enter pincode:");
    if (!line1 || !city || !pincode) return alert("All fields are required");

    const res = await fetch(`${apiBase}/Address`, {
        method: 'POST',
        headers: getHeaders(),
        body: JSON.stringify({ userId, line1, city, pincode })
    });

    if (res.ok) {
        alert('Address added successfully!');
        renderAddress(userId);
    } else {
        alert('Failed to add address');
    }
}

async function deleteAddress(id) {
    if (!confirm('Are you sure you want to delete this address?')) return;
    const res = await fetch(`${apiBase}/Address/${id}`, { method: 'DELETE', headers: getHeaders() });
    if (res.ok) {
        alert('Address deleted');
        renderAddress(getCurrentUserId());
    } else {
        alert('Delete failed');
    }
}


async function editAddress(id) {
    const card = document.querySelector(`.address-card1[data-id='${id}']`);
    const line1El = card.querySelector('.addr-line1');
    const line2El = card.querySelector('.addr-line2');

    // Parse city, state, pincode
    const [cityState, pincode] = line2El.innerText.split(' - ');
    const [city, state] = cityState.split(', ');

    const newLine1 = prompt('Address Line 1:', line1El.innerText) || line1El.innerText;
    const newCity = prompt('City:', city) || city;
    const newPincode = prompt('Pincode:', pincode) || pincode;

    const updatedAddress = {
        id: id,
        userId: getCurrentUserId(),
        line1: newLine1,
        city: newCity,
        pincode: newPincode
    };

    try {
        const res = await fetch(`${apiBase}/Address/${id}`, {
            method: 'PUT',
            headers: getHeaders(),
            body: JSON.stringify(updatedAddress)
        });

        if (!res.ok) {
            const text = await res.text();
            return alert('Update failed: ' + text);
        }

        alert('Address updated successfully!');
        renderAddresses(getCurrentUserId());
    } catch (err) {
        console.error('Error updating address:', err);
        alert('Error updating address: ' + err.message);
    }
}


/* ------------------ Init ------------------ */
window.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    document.getElementById('logout-btn')?.addEventListener('click', e => {
        e.preventDefault();
        logout();
    });
});
