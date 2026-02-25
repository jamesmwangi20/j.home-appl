console.log("✅ script loaded");

// --- Load cart ---
let cart = JSON.parse(localStorage.getItem("cart")) || [];

// --- Add to cart (use on products page) ---
function addToCart(name, price, image) {
  let existing = cart.find(item => item.name === name);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({
      name,
      price: Number(price),
      image,
      quantity: 1
    });
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  alert(name + " added to cart!");
}

// --- Display cart items (use on cart.html) ---
function displayCart() {
  const container = document.getElementById("cart-items");
  if (!container) return;

  container.innerHTML = "";

  if (cart.length === 0) {
    container.innerHTML = "<h2>Cart is empty</h2>";
    return;
  }

  cart.forEach((item, index) => {
    if (!item.quantity) item.quantity = 1;

    const div = document.createElement("div");
    div.classList.add("cart-item");

    div.innerHTML = `
      <img src="${item.image}" alt="">
      <div class="item-details">
        <h3>${item.name}</h3>
        <p>KES ${item.price}</p>
        <div class="quantity-controls">
          <button onclick="decreaseQty(${index})">-</button>
          <span>${item.quantity}</span>
          <button onclick="increaseQty(${index})">+</button>
        </div>
      </div>
      <button class="remove-btn" onclick="removeItem(${index})">X</button>
    `;

    container.appendChild(div);
  });

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  calculateTotal();
}

// --- Increase / Decrease / Remove ---
function increaseQty(index) {
  cart[index].quantity++;
  localStorage.setItem("cart", JSON.stringify(cart));
  displayCart();
}

function decreaseQty(index) {
  if (cart[index].quantity > 1) {
    cart[index].quantity--;
  } else {
    cart.splice(index, 1);
  }
  localStorage.setItem("cart", JSON.stringify(cart));
  displayCart();
}

function removeItem(index) {
  cart.splice(index, 1);
  localStorage.setItem("cart", JSON.stringify(cart));
  displayCart();
}

// --- Calculate totals ---
function calculateTotal() {
  let subtotal = 0;
  cart.forEach(item => {
    subtotal += item.price * (item.quantity || 1);
  });

  const serviceFee = 30;
  const total = subtotal + serviceFee;

  const subtotalElem = document.getElementById("subtotal");
  const totalElem = document.getElementById("grand-total");

  if (subtotalElem) subtotalElem.innerText = "KES " + subtotal;
  if (totalElem) totalElem.innerText = "KES " + total;

  return total; // return total for checkout
}

// --- WhatsApp order ---
function orderWhatsApp() {
  if (cart.length === 0) {
    alert("Cart is empty!");
    return;
  }

  let message = "Hello, I want to order:\n";
  cart.forEach(item => {
    message += `- ${item.name} x${item.quantity} (KES ${item.price})\n`;
  });
  message += "\nTotal: " + document.getElementById("grand-total").innerText;

  const phone = "254705613566";
  const url = "https://wa.me/" + phone + "?text=" + encodeURIComponent(message);

  window.open(url, "_blank");
}

// --- Continue shopping ---
function goBack() {
  window.location.href = "index.html";
}

// --- Update cart count (for navbar) ---
function updateCartCount() {
  cart = JSON.parse(localStorage.getItem("cart")) || [];
  let totalQty = 0;
  cart.forEach(item => totalQty += item.quantity || 1);

  const countElem = document.getElementById("cart-count");
  if (countElem) countElem.innerText = totalQty;
}

// --- Universal Checkout (works on both pages) ---
function checkoutCart() {
  if (cart.length === 0) {
    alert("Your cart is empty!");
    return;
  }

  const total = calculateTotal(); // calculates total and updates UI
  alert("Total amount to pay: KES " + total);

  // Clear cart
  cart = [];
  localStorage.removeItem("cart");

  // Update UI if on cart.html
  displayCart();
  updateCartCount();

  alert("Checkout successful! Thank you for your purchase.");

  // Redirect to cart page if not already there
  if (!window.location.href.includes("cart.html")) {
    window.location.href = "cart.html";
  }
}

// --- Dark / Light Mode toggle ---
function initDarkMode() {
  const toggleBtn = document.getElementById("theme-toggle");
  if (!toggleBtn) return;

  // Apply saved preference
  const darkPref = localStorage.getItem("darkMode");
  if (darkPref === "true") {
    document.body.classList.add("dark-mode");
    toggleBtn.textContent = "☀️";
  } else {
    toggleBtn.textContent = "🌙";
  }

  toggleBtn.addEventListener("click", () => {
    document.body.classList.toggle("dark-mode");
    const isDark = document.body.classList.contains("dark-mode");
    toggleBtn.textContent = isDark ? "☀️" : "🌙";
    localStorage.setItem("darkMode", isDark);
  });
}

// --- Attach event listeners on page load ---
window.addEventListener("DOMContentLoaded", () => {
  updateCartCount();
  displayCart(); // If cart.html
  initDarkMode(); // Initialize dark/light mode

  const checkoutBtn = document.getElementById("checkout-btn");
  if (checkoutBtn) checkoutBtn.addEventListener("click", checkoutCart);
});