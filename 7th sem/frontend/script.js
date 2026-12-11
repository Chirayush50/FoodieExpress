
/* =====================================
   FOODIEEXPRESS BACKEND API URL
===================================== */

const API_URL = "http://127.0.0.1:8000";

const adminToken = localStorage.getItem("foodie_token");

const adminUser = JSON.parse(
    localStorage.getItem("foodie_user") || "null"
);


/* =====================================
   SHOPPING CART
===================================== */

let cart = [];

window.foodieFoods = {};


/* =====================================
   SEARCH AND FILTER VARIABLES
===================================== */

let allFoodItems = [];
let selectedCategory = "all";
let selectedRestaurantId = "all";


/* =====================================
   ADD FOOD TO CART
===================================== */

function addToCart(foodId) {

    const food = window.foodieFoods[foodId];

    if (!food || !food.is_available) return;

    const existingItem = cart.find(
        item => item.food_id === foodId
    );

    if (existingItem) {

        existingItem.quantity += 1;

    } else {

        cart.push({
            food_id: food.food_id,
            food_name: food.food_name,
            price: Number(food.price),
            quantity: 1
        });

    }

    renderCart();
}


/* =====================================
   INCREASE QUANTITY
===================================== */

function increaseQuantity(foodId) {

    const item = cart.find(
        item => item.food_id === foodId
    );

    if (item) item.quantity += 1;

    renderCart();
}


/* =====================================
   DECREASE QUANTITY
===================================== */

function decreaseQuantity(foodId) {

    const item = cart.find(
        item => item.food_id === foodId
    );

    if (item) {

        item.quantity -= 1;

        if (item.quantity <= 0) {

            cart = cart.filter(
                cartItem => cartItem.food_id !== foodId
            );

        }

    }

    renderCart();
}


/* =====================================
   REMOVE ITEM FROM CART
===================================== */

function removeFromCart(foodId) {

    cart = cart.filter(
        item => item.food_id !== foodId
    );

    renderCart();
}


/* =====================================
   DISPLAY SHOPPING CART
===================================== */

function renderCart() {

    const cartContainer = document.getElementById("cart-items");
    const totalElement = document.getElementById("cart-total");
    const countElement = document.getElementById("cart-count");
    const checkoutButton = document.getElementById("checkout-btn");
    const checkoutTotal = document.getElementById("checkout-total");

    if (!cartContainer || !totalElement || !countElement || !checkoutButton) {
        console.error("Shopping cart HTML elements are missing.");
        return;
    }

    cartContainer.innerHTML = "";

    let total = 0;
    let count = 0;

    if (cart.length === 0) {
        cartContainer.innerHTML = "<p>Your cart is currently empty.</p>";
    }

    cart.forEach(item => {

        const itemTotal = item.price * item.quantity;

        total += itemTotal;
        count += item.quantity;

        const cartItem = document.createElement("div");

        cartItem.className = "cart-item";

        cartItem.innerHTML = `
            <div>
                <h3>${item.food_name}</h3>
                <p>₹${item.price.toFixed(2)} each</p>
            </div>

            <div class="quantity-controls">
                <button onclick="decreaseQuantity(${item.food_id})">-</button>
                <span>${item.quantity}</span>
                <button onclick="increaseQuantity(${item.food_id})">+</button>
            </div>

            <p>₹${itemTotal.toFixed(2)}</p>

            <button
                class="remove-btn"
                onclick="removeFromCart(${item.food_id})">
                Remove
            </button>
        `;

        cartContainer.appendChild(cartItem);

    });

    totalElement.textContent = total.toFixed(2);
    countElement.textContent = count;

    checkoutButton.disabled = cart.length === 0;

    if (checkoutTotal) {
        checkoutTotal.textContent = total.toFixed(2);
    }

}


/* =====================================
   FETCH FOOD ITEMS
===================================== */

async function loadFoods() {

    const container = document.getElementById("food-container");

    if (!container) return;

    try {

        container.innerHTML = "<p>Loading delicious food...</p>";

        const response = await fetch(`${API_URL}/api/foods`);

        if (!response.ok) {
            throw new Error("Unable to fetch food items");
        }

        const foods = await response.json();

        window.foodieFoods = {};
        allFoodItems = [];

        if (!Array.isArray(foods) || foods.length === 0) {
            container.innerHTML = "<p>No food items available.</p>";
            return;
        }

        allFoodItems = foods;

        foods.forEach(food => {
            window.foodieFoods[food.food_id] = food;
        });

        displayFoods(allFoodItems);

        setupFoodSearch();

    } catch (error) {

        console.error("Food loading error:", error);

        container.innerHTML =
            "<p>Unable to load foods. Please check the backend server.</p>";

    }

}


/* =====================================
   STEP 11.3: MODERN FOOD CARD DISPLAY
===================================== */

function displayFoods(foods) {

    const container = document.getElementById("food-container");

    if (!container) return;

    container.innerHTML = "";

    if (!foods || foods.length === 0) {
        container.innerHTML = "<p>No matching food items found.</p>";
        return;
    }

    foods.forEach(food => {

        const foodCard = document.createElement("div");
        foodCard.className = "food-card";

        const foodImage = document.createElement("img");

        foodImage.className = "food-image";
        foodImage.alt = food.food_name || "Food image";
        foodImage.loading = "lazy";

        if (food.image_url) {

            const imageURL = food.image_url.startsWith("http")
                ? food.image_url
                : `${API_URL}${food.image_url.startsWith("/") ? "" : "/"}${food.image_url}`;

            foodImage.src = imageURL;

        } else {

            foodImage.src =
                "data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";

        }

        foodImage.onerror = function () {

            this.onerror = null;

            const placeholder = document.createElement("div");
            placeholder.className = "food-placeholder";
            placeholder.textContent = "🍽️";

            this.replaceWith(placeholder);

        };

        const foodDetails = document.createElement("div");
        foodDetails.className = "food-details";

        const foodName = document.createElement("h3");
        foodName.textContent = food.food_name || "Unnamed Food";

        const foodDescription = document.createElement("p");
        foodDescription.className = "food-description";

        foodDescription.textContent =
            food.description || "Delicious food prepared with care.";

        const availability = document.createElement("span");

        availability.className = food.is_available
            ? "food-availability available"
            : "food-availability unavailable";

        availability.textContent = food.is_available
            ? "Available"
            : "Currently Unavailable";

        const foodPrice = document.createElement("h4");
        foodPrice.className = "food-price";

        foodPrice.textContent =
            `₹${Number(food.price).toFixed(2)}`;

        const addButton = document.createElement("button");

        addButton.className = "add-cart-btn";
        addButton.textContent = "Add to Cart";
        addButton.disabled = !food.is_available;

        addButton.addEventListener("click", function () {
            addToCart(food.food_id);
        });

        foodDetails.appendChild(foodName);
        foodDetails.appendChild(foodDescription);
        foodDetails.appendChild(availability);
        foodDetails.appendChild(foodPrice);
        foodDetails.appendChild(addButton);

        foodCard.appendChild(foodImage);
        foodCard.appendChild(foodDetails);

        container.appendChild(foodCard);

    });

}


/* =====================================
   SEARCH AND CATEGORY FILTER
===================================== */

function setupFoodSearch() {

    const searchInput = document.getElementById("food-search");

    if (searchInput && !searchInput.dataset.listenerAdded) {

        searchInput.addEventListener("input", filterFoods);
        searchInput.dataset.listenerAdded = "true";

    }

    const categoryButtons =
        document.querySelectorAll(".category-filter");

    categoryButtons.forEach(button => {

        if (button.dataset.listenerAdded) return;

        button.addEventListener("click", function () {

            selectedCategory = this.dataset.category || "all";

            categoryButtons.forEach(btn => {
                btn.classList.remove("active");
            });

            this.classList.add("active");

            filterFoods();

        });

        button.dataset.listenerAdded = "true";

    });

}


/* =====================================
   APPLY SEARCH AND CATEGORY FILTER
===================================== */


/* =====================================
   STEP 15.9: SEARCH, CATEGORY AND RESTAURANT FILTER
===================================== */

function filterFoods() {

    const searchInput = document.getElementById("food-search");

    const searchText = searchInput
        ? searchInput.value.toLowerCase().trim()
        : "";

    // Get foods belonging to the selected restaurant
    let restaurantFoods = allFoodItems;

    if (selectedRestaurantId !== "all") {

        restaurantFoods = allFoodItems.filter(food =>
            String(food.restaurant_id) === selectedRestaurantId
        );

        // Check whether this restaurant has any available food
        const availableFoods = restaurantFoods.filter(
            food => food.is_available
        );

        if (availableFoods.length === 0) {

            document.getElementById("food-container").innerHTML =
                "<p>No food items are currently available in this restaurant.</p>";

            return;

        }

        // Show only available foods for the selected restaurant
        restaurantFoods = availableFoods;

    }

    const filteredFoods = restaurantFoods.filter(food => {

        const matchesSearch =
            (food.food_name || "").toLowerCase().includes(searchText);

        const matchesCategory =
            selectedCategory === "all" ||
            String(food.category_id) === selectedCategory;

        return matchesSearch && matchesCategory;

    });

    displayFoods(filteredFoods);

}


/* =====================================
   FETCH AND DISPLAY RESTAURANTS
===================================== */


/* =====================================
   STEP 15.9: FETCH AND DISPLAY RESTAURANTS
===================================== */

async function loadRestaurants() {

    const container = document.getElementById("restaurant-container");

    if (!container) return;

    try {

        container.innerHTML = "<p>Loading restaurants...</p>";

        const response = await fetch(`${API_URL}/api/restaurants`);

        if (!response.ok) {
            throw new Error("Unable to fetch restaurants.");
        }

        const restaurants = await response.json();

        container.replaceChildren();

        if (!Array.isArray(restaurants) || restaurants.length === 0) {
            container.innerHTML = "<p>No restaurants available.</p>";
            return;
        }

        restaurants.forEach(restaurant => {

            const card = document.createElement("div");
            card.className = "restaurant-card";

            const name = document.createElement("h3");
            name.textContent = restaurant.name || "Unnamed Restaurant";

            const address = document.createElement("p");
            address.textContent = restaurant.address || "Address not available";

            const status = document.createElement("p");
            status.textContent = restaurant.is_active
                ? "Open for orders"
                : "Currently unavailable";

            const viewButton = document.createElement("button");
            viewButton.type = "button";
            viewButton.textContent = "View Menu";
            viewButton.disabled = !restaurant.is_active;

            viewButton.addEventListener("click", function() {

                selectedRestaurantId = String(restaurant.restaurant_id);

                // Reset search and category filters
                selectedCategory = "all";

                const searchInput = document.getElementById("food-search");

                if (searchInput) {
                    searchInput.value = "";
                }

                document.querySelectorAll(".category-filter").forEach(button => {

                    button.classList.toggle(
                        "active",
                        button.dataset.category === "all"
                    );

                });

                renderRestaurantFilterStatus(restaurant.name);

                filterFoods();

                document.getElementById("foods").scrollIntoView({
                    behavior: "smooth",
                    block: "start"
                });

            });

            card.appendChild(name);
            card.appendChild(address);
            card.appendChild(status);
            card.appendChild(viewButton);

            container.appendChild(card);

        });

    } catch (error) {

        console.error("Restaurant loading error:", error);

        container.innerHTML =
            "<p>Unable to load restaurants. Please check the backend server.</p>";

    }

}


/* =====================================
   STEP 15.9: RESTAURANT FILTER STATUS
===================================== */

function renderRestaurantFilterStatus(restaurantName = "") {

    const foodContainer = document.getElementById("food-container");

    if (!foodContainer) return;

    let statusContainer = document.getElementById(
        "restaurant-filter-status"
    );

    if (!statusContainer) {

        statusContainer = document.createElement("div");
        statusContainer.id = "restaurant-filter-status";

        foodContainer.parentNode.insertBefore(
            statusContainer,
            foodContainer
        );

    }

    statusContainer.replaceChildren();

    if (selectedRestaurantId === "all") {
        return;
    }

    const heading = document.createElement("p");

    heading.textContent = `Showing menu for: ${restaurantName}`;

    const clearButton = document.createElement("button");

    clearButton.type = "button";
    clearButton.textContent = "Show All Foods";

    clearButton.addEventListener("click", function() {

        selectedRestaurantId = "all";

        renderRestaurantFilterStatus();

        filterFoods();

    });

    statusContainer.appendChild(heading);
    statusContainer.appendChild(clearButton);

}


/* =====================================
   CHECKOUT
===================================== */

function setupCheckout() {

    const checkoutButton = document.getElementById("checkout-btn");

    if (checkoutButton) {

        checkoutButton.addEventListener("click", () => {

            if (cart.length === 0) return;

            document.getElementById("checkout").scrollIntoView({
                behavior: "smooth"
            });

        });

    }

    const checkoutForm = document.getElementById("checkout-form");

    if (!checkoutForm) return;

    checkoutForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        if (cart.length === 0) {
            alert("Your cart is empty!");
            return;
        }

        const customerName =
            document.getElementById("customer-name").value.trim();

        const customerPhone =
            document.getElementById("customer-phone").value.trim();

        const deliveryAddress =
            document.getElementById("delivery-address").value.trim();

        const message =
            document.getElementById("checkout-message");

        const placeOrderButton =
            document.getElementById("place-order-btn");

        if (!customerName || !customerPhone || !deliveryAddress) {

            message.textContent = "Please complete all checkout fields.";
            message.style.color = "red";
            return;

        }

        if (!/^[0-9]{10}$/.test(customerPhone)) {

            message.textContent =
                "Please enter a valid 10-digit phone number.";

            message.style.color = "red";
            return;

        }

        const orderData = {

            customer_name: customerName,
            customer_phone: customerPhone,
            delivery_address: deliveryAddress,

            items: cart.map(item => ({
                food_id: item.food_id,
                quantity: item.quantity
            }))

        };

        try {

            placeOrderButton.disabled = true;
            placeOrderButton.textContent = "Placing Order...";

            message.textContent = "Please wait...";
            message.style.color = "black";

            const token = localStorage.getItem("foodie_token");

            const headers = {
                "Content-Type": "application/json"
            };

            if (token) {
                headers["Authorization"] = `Bearer ${token}`;
            }

            const response = await fetch(`${API_URL}/api/orders`, {

                method: "POST",
                headers: headers,
                body: JSON.stringify(orderData)

            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.detail || "Unable to place order."
                );
            }

            message.textContent =
                `Order placed successfully! Your Order ID is ${result.order_id}. Total: ₹${Number(result.total_amount).toFixed(2)}.`;

            message.style.color = "green";

            cart = [];

            renderCart();

            await loadOrderHistory();

            checkoutForm.reset();

            autofillCheckoutDetails();

        } catch (error) {

            console.error("Order placement error:", error);

            message.textContent = error.message;
            message.style.color = "red";

        } finally {

            placeOrderButton.disabled = false;
            placeOrderButton.textContent = "Place Order";

        }

    });

}


/* =====================================
   ORDER TRACKING TIMELINE
===================================== */

function generateTrackingHTML(order) {

    const trackingStatuses = [
        "pending",
        "confirmed",
        "preparing",
        "out_for_delivery",
        "delivered"
    ];

    const trackingLabels = [
        "Order Placed",
        "Confirmed",
        "Preparing",
        "Out for Delivery",
        "Delivered"
    ];

    const currentStatus = order.order_status;

    const currentIndex = trackingStatuses.indexOf(currentStatus);

    if (currentStatus === "cancelled") {

        return `
            <div class="order-tracking">
                <h4>Order Tracking</h4>
                <p style="color: red; font-weight: bold;">
                    This order has been cancelled.
                </p>
            </div>
        `;

    }

    if (currentIndex === -1) {

        return `
            <div class="order-tracking">
                <h4>Order Tracking</h4>
                <p>Status: ${currentStatus}</p>
            </div>
        `;

    }

    return `
        <div class="order-tracking">
            <h4>Order Tracking</h4>

            ${trackingStatuses.map((status, index) => {

                let stepClass = "";

                if (index < currentIndex) {
                    stepClass = "completed";
                } else if (index === currentIndex) {
                    stepClass = "current";
                }

                return `
                    <div class="tracking-step ${stepClass}">
                        <div class="tracking-icon">
                            ${stepClass === "completed" ? "✓" : index + 1}
                        </div>

                        <div class="tracking-info">
                            <h5>${trackingLabels[index]}</h5>
                            <p>
                                ${stepClass === "completed" ? "Completed" :
                                stepClass === "current" ? "Current Status" : "Waiting"}
                            </p>
                        </div>
                    </div>
                `;

            }).join("")}

        </div>
    `;

}


/* =====================================
   STEP 12.22.5: LOAD CUSTOMER ORDER HISTORY
===================================== */

async function loadOrderHistory() {

    const container = document.getElementById(
        "order-history-container"
    );

    if (!container) return;

    const token = localStorage.getItem("foodie_token");

    if (!token) {

        container.innerHTML =
            "<p>Please login to view your order history.</p>";

        return;

    }

    container.innerHTML = "<p>Loading your orders...</p>";

    try {

        const response = await fetch(`${API_URL}/api/orders`, {

            method: "GET",

            headers: {
                "Authorization": `Bearer ${token}`
            }

        });

        if (response.status === 401) {
            throw new Error(
                "Your session has expired. Please login again."
            );
        }

        if (!response.ok) {
            throw new Error("Unable to fetch order history.");
        }

        const orders = await response.json();

        container.innerHTML = "";

        if (!Array.isArray(orders)) {
            throw new Error("Invalid order history response.");
        }

        if (orders.length === 0) {
            container.innerHTML = "<p>No orders found yet.</p>";
            return;
        }

        orders.forEach(order => {

            const orderCard = document.createElement("div");

            orderCard.className = "order-card";

            const foodList = (order.items || []).map(item => `
                <li>
                    ${item.food_name}
                    — Quantity: ${item.quantity}
                    — ₹${Number(item.item_total).toFixed(2)}
                </li>
            `).join("");

            const trackingHTML = generateTrackingHTML(order);

            orderCard.innerHTML = `
                <h3>Order #${order.order_id}</h3>

                <p>
                    <strong>Total:</strong>
                    ₹${Number(order.total_amount).toFixed(2)}
                </p>

                <p>
                    <strong>Date:</strong>
                    ${order.created_at
                        ? new Date(order.created_at).toLocaleString()
                        : "Not available"}
                </p>

                <span class="order-status">
                    ${order.order_status}
                </span>

                ${trackingHTML}

                <h4>Ordered Items:</h4>

                <ul class="order-food-list">
                    ${foodList}
                </ul>
            `;

            container.appendChild(orderCard);

        });

    } catch (error) {

        console.error("Order history error:", error);

        container.innerHTML =
            `<p>${error.message || "Unable to load orders. Please try again."}</p>`;

    }

}


/* =====================================
   REFRESH ORDER HISTORY
===================================== */

function setupOrderHistory() {

    const refreshButton = document.getElementById(
        "refresh-orders-btn"
    );

    if (refreshButton) {

        refreshButton.addEventListener("click", () => {
            loadOrderHistory();
        });

    }

}


/* =====================================
   LOAD DATA WHEN PAGE OPENS
===================================== */

document.addEventListener("DOMContentLoaded", () => {

    loadFoods();
    loadRestaurants();
    renderCart();
    setupCheckout();
    loadOrderHistory();
    setupOrderHistory();

});


/* =====================================
   AUTHENTICATION UI
===================================== */

const authSection = document.getElementById("auth-section");

const loginBtn = document.getElementById("login-btn");
const logoutBtn = document.getElementById("logout-btn");

const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

const showLoginBtn = document.getElementById("show-login-btn");
const showRegisterBtn = document.getElementById("show-register-btn");


/* =====================================
   CUSTOMER PROFILE ELEMENTS
===================================== */

const profileLink = document.getElementById("profile-link");
const profileSection = document.getElementById("profile-section");
const profileForm = document.getElementById("profile-form");
const profileMessage = document.getElementById("profile-message");

const adminDashboardLink = document.getElementById(
    "admin-dashboard-link"
);


/* =====================================
   STEP 13.9: LOAD ADMIN DASHBOARD DATA
===================================== */

async function loadAdminDashboard() {

    const token = localStorage.getItem("foodie_token");

    const message = document.getElementById(
        "admin-dashboard-message"
    );

    if (!message || !token) {

        if (message) {
            message.textContent = "Please login as an admin.";
        }

        return;

    }

    message.textContent = "Loading dashboard statistics...";

    try {

        const response = await fetch(
            `${API_URL}/api/admin/dashboard`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Unable to load dashboard statistics."
            );
        }

        document.getElementById(
            "admin-total-customers"
        ).textContent = data.total_customers;

        document.getElementById(
            "admin-total-foods"
        ).textContent = data.total_foods;

        document.getElementById(
            "admin-total-orders"
        ).textContent = data.total_orders;

        document.getElementById(
            "admin-total-restaurants"
        ).textContent = data.total_restaurants;

        document.getElementById(
            "admin-total-revenue"
        ).textContent = new Intl.NumberFormat("en-IN", {
            style: "currency",
            currency: "INR"
        }).format(data.total_revenue);

        message.textContent =
            "Dashboard statistics loaded successfully.";

    } catch (error) {

        console.error("Admin dashboard error:", error);
        message.textContent = error.message;

    }

}


/* =====================================
   STEP 14.6: ADMIN ORDER FILTER
===================================== */

const adminOrderStatusFilter = document.getElementById(
    "admin-order-status-filter"
);

const adminOrderSearch = document.getElementById(
    "admin-order-search"
);


/* =====================================
   STEP 14.8: ORDER PAGINATION VARIABLES
===================================== */

let currentAdminOrderPage = 1;

const adminOrdersPerPage = 5;

const adminOrderPrev = document.getElementById(
    "admin-order-prev"
);

const adminOrderNext = document.getElementById(
    "admin-order-next"
);

const adminOrderPageInfo = document.getElementById(
    "admin-order-page-info"
);


/* =====================================
   STEP 13.13: LOAD ADMIN RECENT ORDERS
===================================== */

async function loadAdminRecentOrders() {

    const tableBody = document.getElementById(
        "admin-recent-orders-body"
    );

    const token = localStorage.getItem("foodie_token");

    if (!tableBody || !token) return;

    tableBody.textContent = "Loading recent orders...";

    try {

        const response = await fetch(
            `${API_URL}/api/admin/orders`,
            {
                method: "GET",
                headers: {
                    "Authorization": `Bearer ${token}`
                }
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Unable to load recent orders."
            );
        }

        const orders = data.orders || [];


        /* =====================================
           STEP 14.5: ORDER STATUS SUMMARY
        ===================================== */

        const statusCounts = {
            pending: 0,
            confirmed: 0,
            preparing: 0,
            out_for_delivery: 0,
            delivered: 0,
            cancelled: 0
        };

        orders.forEach(order => {

            const status = String(
                order.order_status || ""
            ).toLowerCase();

            if (
                Object.prototype.hasOwnProperty.call(
                    statusCounts,
                    status
                )
            ) {
                statusCounts[status]++;
            }

        });

        const statusElements = {
            pending: "admin-pending-orders",
            confirmed: "admin-confirmed-orders",
            preparing: "admin-preparing-orders",
            out_for_delivery: "admin-out-for-delivery-orders",
            delivered: "admin-delivered-orders",
            cancelled: "admin-cancelled-orders"
        };

        Object.entries(statusElements).forEach(
            ([status, elementId]) => {

                const element = document.getElementById(elementId);

                if (element) {
                    element.textContent = statusCounts[status];
                }

            }
        );


        /* =====================================
           STEP 14.6: APPLY STATUS FILTER
        ===================================== */

        const selectedStatus = adminOrderStatusFilter
            ? adminOrderStatusFilter.value
            : "all";


        /* =====================================
           STEP 14.7: APPLY ORDER SEARCH
        ===================================== */

        const searchTerm = adminOrderSearch
            ? adminOrderSearch.value.trim().toLowerCase()
            : "";

        const filteredOrders = orders.filter(order => {

            const orderStatus = String(
                order.order_status || ""
            ).toLowerCase();

            const customerName = String(
                order.customer_name || ""
            ).toLowerCase();

            const orderId = String(
                order.order_id || ""
            );

            const matchesStatus =
                selectedStatus === "all" ||
                orderStatus === selectedStatus;

            const matchesSearch =
                orderId.includes(searchTerm) ||
                customerName.includes(searchTerm);

            return matchesStatus && matchesSearch;

        });


        /* =====================================
           STEP 14.8: CALCULATE TOTAL PAGES
        ===================================== */

        const totalPages = Math.max(
            1,
            Math.ceil(
                filteredOrders.length / adminOrdersPerPage
            )
        );

        if (currentAdminOrderPage > totalPages) {
            currentAdminOrderPage = totalPages;
        }

        const startIndex =
            (currentAdminOrderPage - 1) * adminOrdersPerPage;

        const endIndex =
            startIndex + adminOrdersPerPage;


        /* =====================================
           STEP 14.8: UPDATE PAGINATION UI
        ===================================== */

        if (adminOrderPageInfo) {

            adminOrderPageInfo.textContent =
                `Page ${currentAdminOrderPage} of ${totalPages}`;

        }

        if (adminOrderPrev) {

            adminOrderPrev.disabled =
                currentAdminOrderPage === 1;

        }

        if (adminOrderNext) {

            adminOrderNext.disabled =
                currentAdminOrderPage === totalPages;

        }


        /* =====================================
           CLEAR TABLE
        ===================================== */

        tableBody.replaceChildren();


        /* =====================================
           EMPTY ORDERS MESSAGE
        ===================================== */

        if (filteredOrders.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 6;

            cell.textContent =
                orders.length === 0
                    ? "No orders found."
                    : "No orders found for this search or status.";

            row.appendChild(cell);
            tableBody.appendChild(row);

            return;

        }


        /* =====================================
           STEP 14.8: DISPLAY CURRENT PAGE
        ===================================== */

        const currentPageOrders = filteredOrders.slice(
            startIndex,
            endIndex
        );

        currentPageOrders.forEach(order => {

            const row = document.createElement("tr");

            const orderDate = order.created_at
                ? new Date(order.created_at).toLocaleString("en-IN")
                : "N/A";

            const values = [
                order.order_id,
                order.customer_name,
                `₹${Number(order.total_amount).toFixed(2)}`,
                order.order_status,
                orderDate
            ];


            /* =====================================
               ORDER INFORMATION COLUMNS
            ===================================== */

            values.forEach((value, index) => {

                const cell = document.createElement("td");

                cell.textContent = value;

                if (index === 3) {

                    const statusClass = String(value)
                        .toLowerCase()
                        .trim()
                        .replace(/\s+/g, "_");

                    const allowedStatuses = [
                        "pending",
                        "confirmed",
                        "preparing",
                        "out_for_delivery",
                        "delivered",
                        "cancelled"
                    ];

                    cell.classList.add("admin-order-status");

                    if (allowedStatuses.includes(statusClass)) {
                        cell.classList.add(statusClass);
                    }

                }

                row.appendChild(cell);

            });


            /* =====================================
               STEP 14.1: MANAGE ORDER COLUMN
            ===================================== */

            const manageCell = document.createElement("td");

            const statusSelect = document.createElement("select");

            statusSelect.className =
                "admin-order-status-select";

            statusSelect.dataset.orderId = order.order_id;

            const allowedStatuses = [
                "pending",
                "confirmed",
                "preparing",
                "out_for_delivery",
                "delivered",
                "cancelled"
            ];

            allowedStatuses.forEach(status => {

                const option = document.createElement("option");

                option.value = status;

                option.textContent = status
                    .replace(/_/g, " ")
                    .replace(/\b\w/g, letter => letter.toUpperCase());

                if (status === order.order_status) {
                    option.selected = true;
                }

                statusSelect.appendChild(option);

            });


            /* UPDATE BUTTON */

            const updateButton = document.createElement("button");

            updateButton.type = "button";
            updateButton.className = "admin-update-order-btn";
            updateButton.textContent = "Update";
            updateButton.dataset.orderId = order.order_id;

            manageCell.appendChild(statusSelect);
            manageCell.appendChild(updateButton);


            /* VIEW DETAILS BUTTON */

            const detailsButton = document.createElement("button");

            detailsButton.type = "button";
            detailsButton.className = "admin-view-order-btn";
            detailsButton.textContent = "View Details";
            detailsButton.dataset.orderId = order.order_id;

            manageCell.appendChild(detailsButton);

            row.appendChild(manageCell);

            tableBody.appendChild(row);

        });

    } catch (error) {

        console.error("Recent orders error:", error);

        tableBody.textContent = error.message;

    }

}


/* =====================================
   STEP 14.6: APPLY ORDER STATUS FILTER
===================================== */

if (adminOrderStatusFilter) {

    adminOrderStatusFilter.addEventListener("change", function() {

        currentAdminOrderPage = 1;

        loadAdminRecentOrders();

    });

}


/* =====================================
   STEP 14.7: APPLY ORDER SEARCH
===================================== */

if (adminOrderSearch) {

    adminOrderSearch.addEventListener("input", function() {

        currentAdminOrderPage = 1;

        loadAdminRecentOrders();

    });

}


/* =====================================
   STEP 14.8: PREVIOUS PAGE
===================================== */

if (adminOrderPrev) {

    adminOrderPrev.addEventListener("click", function() {

        if (currentAdminOrderPage > 1) {

            currentAdminOrderPage--;

            loadAdminRecentOrders();

        }

    });

}


/* =====================================
   STEP 14.8: NEXT PAGE
===================================== */

if (adminOrderNext) {

    adminOrderNext.addEventListener("click", function() {

        currentAdminOrderPage++;

        loadAdminRecentOrders();

    });

}


/* =====================================
   STEP 14.1: UPDATE ORDER STATUS
   VIEW ORDER DETAILS
===================================== */

const adminOrdersBody = document.getElementById(
    "admin-recent-orders-body"
);

if (adminOrdersBody) {

    adminOrdersBody.addEventListener("click", async function(event) {


        /* VIEW ORDER DETAILS */

        const detailsButton = event.target.closest(
            ".admin-view-order-btn"
        );

        if (detailsButton) {

            const orderId = detailsButton.dataset.orderId;

            const modal = document.getElementById(
                "admin-order-details-modal"
            );

            const detailsBody = document.getElementById(
                "admin-order-details-body"
            );

            const token = localStorage.getItem("foodie_token");

            if (!modal || !detailsBody) return;

            modal.hidden = false;

            detailsBody.textContent = "Loading order details...";

            try {

                const response = await fetch(
                    `${API_URL}/api/admin/orders`,
                    {
                        headers: {
                            "Authorization": `Bearer ${token}`
                        }
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.detail || "Unable to load order details."
                    );
                }

                const order = data.orders.find(
                    item => String(item.order_id) === String(orderId)
                );

                if (!order) {
                    throw new Error("Order not found.");
                }

                detailsBody.replaceChildren();

                const heading = document.createElement("h3");

                heading.textContent = `Order #${order.order_id}`;

                detailsBody.appendChild(heading);

                const orderInfo = [
                    `Customer: ${order.customer_name}`,
                    `Email: ${order.customer_email || "N/A"}`,
                    `Phone: ${order.customer_phone || "N/A"}`,
                    `Delivery Address: ${order.delivery_address}`,
                    `Status: ${order.order_status}`,
                    `Total Amount: ₹${Number(order.total_amount).toFixed(2)}`
                ];

                orderInfo.forEach(info => {

                    const paragraph = document.createElement("p");

                    paragraph.textContent = info;

                    detailsBody.appendChild(paragraph);

                });

                const itemsHeading = document.createElement("h4");

                itemsHeading.textContent = "Ordered Items";

                detailsBody.appendChild(itemsHeading);

                (order.items || []).forEach(item => {

                    const paragraph = document.createElement("p");

                    paragraph.textContent =
                        `${item.food_name} × ${item.quantity} — ₹${Number(item.item_total).toFixed(2)}`;

                    detailsBody.appendChild(paragraph);

                });

            } catch (error) {

                console.error("Order details error:", error);

                detailsBody.textContent = error.message;

            }

            return;

        }


        /* UPDATE ORDER STATUS */

        const updateButton = event.target.closest(
            ".admin-update-order-btn"
        );

        if (!updateButton) return;

        const orderId = updateButton.dataset.orderId;

        const statusSelect = adminOrdersBody.querySelector(
            `.admin-order-status-select[data-order-id="${orderId}"]`
        );

        if (!statusSelect) return;

        const token = localStorage.getItem("foodie_token");

        const newStatus = statusSelect.value;

        const confirmUpdate = confirm(
            `Are you sure you want to change Order #${orderId} status to ${newStatus.replace(/_/g, " ")}?`
        );

        if (!confirmUpdate) return;

        updateButton.disabled = true;
        updateButton.textContent = "Updating...";

        try {

            const response = await fetch(
                `${API_URL}/api/orders/${orderId}/status`,
                {
                    method: "PATCH",
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        order_status: newStatus
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || "Unable to update order status."
                );
            }

            alert("Order status updated successfully!");

            await loadAdminRecentOrders();

        } catch (error) {

            console.error("Order update error:", error);

            alert(error.message);

        }

    });

}


/* =====================================
   STEP 14.3 PART D:
   CLOSE ORDER DETAILS MODAL
===================================== */

const closeOrderDetails = document.getElementById(
    "close-order-details"
);

const orderDetailsModal = document.getElementById(
    "admin-order-details-modal"
);

if (closeOrderDetails && orderDetailsModal) {

    closeOrderDetails.addEventListener("click", function() {
        orderDetailsModal.hidden = true;
    });

}

if (orderDetailsModal) {

    orderDetailsModal.addEventListener("click", function(event) {

        if (event.target === orderDetailsModal) {
            orderDetailsModal.hidden = true;
        }

    });

}


/* =====================================
   STEP 13.15: REFRESH ADMIN DASHBOARD
===================================== */

const refreshAdminDashboard = document.getElementById(
    "refresh-admin-dashboard"
);

if (refreshAdminDashboard) {

    refreshAdminDashboard.addEventListener("click", async function() {

        refreshAdminDashboard.disabled = true;

        refreshAdminDashboard.textContent = "Refreshing...";

        try {

            await Promise.all([
                loadAdminDashboard(),
                loadAdminRecentOrders()
            ]);

        } finally {

            refreshAdminDashboard.disabled = false;

            refreshAdminDashboard.textContent = "Refresh Statistics";

        }

    });

}


/* =====================================
   STEP 13.8: ADMIN DASHBOARD NAVIGATION
===================================== */

if (adminDashboardLink) {

    adminDashboardLink.addEventListener("click", function(event) {

        event.preventDefault();

        const dashboardSection = document.getElementById(
            "admin-dashboard"
        );

        if (dashboardSection) {

            dashboardSection.hidden = false;

            dashboardSection.scrollIntoView({
                behavior: "smooth",
                block: "start"
            });

            loadAdminDashboard();

            // loadAdminRecentOrders();

        }

    });

}


/* =====================================
   SHOW AUTHENTICATION SECTION
===================================== */

function showAuthSection(formType = "login") {

    if (!authSection || !loginForm || !registerForm) return;

    authSection.hidden = false;

    if (formType === "register") {

        loginForm.hidden = true;
        registerForm.hidden = false;

        showLoginBtn.classList.remove("active");
        showRegisterBtn.classList.add("active");

    } else {

        loginForm.hidden = false;
        registerForm.hidden = true;

        showLoginBtn.classList.add("active");
        showRegisterBtn.classList.remove("active");

    }

    authSection.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });

}


if (loginBtn) {
    loginBtn.addEventListener("click", function() {
        showAuthSection("login");
    });
}

if (showLoginBtn) {
    showLoginBtn.addEventListener("click", function() {
        showAuthSection("login");
    });
}

if (showRegisterBtn) {
    showRegisterBtn.addEventListener("click", function() {
        showAuthSection("register");
    });
}


/* =====================================
   STEP 12.21.4: REGISTRATION API
===================================== */

if (registerForm) {

    registerForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const submitButton = document.getElementById("register-submit-btn");

        const message = document.getElementById("register-message");

        const name = document.getElementById("register-name").value.trim();

        const email = document.getElementById("register-email").value.trim();

        const password = document.getElementById("register-password").value;

        const phone = document.getElementById("register-phone").value.trim();

        const address = document.getElementById("register-address").value.trim();

        message.textContent = "";

        submitButton.disabled = true;
        submitButton.textContent = "Creating Account...";

        try {

            const response = await fetch(`${API_URL}/api/register`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    name,
                    email,
                    password,
                    phone: phone || null,
                    address: address || null
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Registration failed.");
            }

            message.style.color = "green";

            message.textContent =
                "Registration successful! Please login.";

            registerForm.reset();

            document.getElementById("login-email").value = email;

            setTimeout(function() {
                showAuthSection("login");
            }, 1200);

        } catch (error) {

            message.style.color = "#dc2626";

            message.textContent = error.message;

        } finally {

            submitButton.disabled = false;

            submitButton.textContent = "Create Account";

        }

    });

}


/* =====================================
   STEP 12.21.5: LOGIN API
===================================== */

if (loginForm) {

    loginForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const submitButton = document.getElementById("login-submit-btn");

        const message = document.getElementById("login-message");

        const email = document.getElementById("login-email").value.trim();

        const password = document.getElementById("login-password").value;

        message.textContent = "";

        submitButton.disabled = true;
        submitButton.textContent = "Logging in...";

        try {

            const response = await fetch(`${API_URL}/api/login`, {

                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    email,
                    password
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.detail || "Login failed.");
            }

            localStorage.setItem("foodie_token", data.access_token);

            localStorage.setItem(
                "foodie_user",
                JSON.stringify(data.user)
            );

            message.style.color = "green";
            message.textContent = "Login successful!";

            loginForm.reset();

            updateAuthUI();

            authSection.hidden = true;

            if (profileSection) {
                profileSection.hidden = true;
            }

            await loadOrderHistory();

            autofillCheckoutDetails();

        } catch (error) {

            message.style.color = "#dc2626";

            message.textContent = error.message;

        } finally {

            submitButton.disabled = false;

            submitButton.textContent = "Login";

        }

    });

}


/* =====================================
   STEP 12.21.6: UPDATE AUTH UI
===================================== */

function updateAuthUI() {

    const userNameElement = document.getElementById("auth-user-name");

    const token = localStorage.getItem("foodie_token");

    const savedUser = localStorage.getItem("foodie_user");

    if (token && savedUser) {

        try {

            const user = JSON.parse(savedUser);

            loginBtn.hidden = true;
            logoutBtn.hidden = false;

            if (userNameElement) {

                userNameElement.textContent =
                    "Welcome, " + user.name;

                userNameElement.hidden = false;

            }

            if (profileLink) {
                profileLink.hidden = false;
            }

            if (adminDashboardLink) {
                adminDashboardLink.hidden =
                    user.role !== "admin";
            }

        } catch (error) {

            console.error("Unable to read saved user:", error);

        }

    } else {

        if (loginBtn) loginBtn.hidden = false;

        if (logoutBtn) logoutBtn.hidden = true;

        if (userNameElement) {

            userNameElement.textContent = "";
            userNameElement.hidden = true;

        }

        if (profileLink) profileLink.hidden = true;

        if (adminDashboardLink) adminDashboardLink.hidden = true;

        if (profileSection) profileSection.hidden = true;

    }

}


/* =====================================
   DISPLAY SAVED LOGIN STATE
===================================== */

updateAuthUI();


/* =====================================
   STEP 12.21.7: USER LOGOUT
===================================== */

if (logoutBtn) {

    logoutBtn.addEventListener("click", function() {

        localStorage.removeItem("foodie_token");

        localStorage.removeItem("foodie_user");

        updateAuthUI();

        if (loginForm) loginForm.reset();

        if (registerForm) registerForm.reset();

        const loginMessage = document.getElementById("login-message");

        const registerMessage = document.getElementById("register-message");

        if (loginMessage) loginMessage.textContent = "";

        if (registerMessage) registerMessage.textContent = "";

        if (profileForm) profileForm.reset();

        if (profileMessage) profileMessage.textContent = "";

        showAuthSection("login");

        const orderHistoryContainer = document.getElementById(
            "order-history-container"
        );

        if (orderHistoryContainer) {

            orderHistoryContainer.innerHTML =
                "<p>Please login to view your order history.</p>";

        }

        alert("You have been logged out successfully!");

    });

}


/* =====================================
   STEP 12.21.8: VERIFY SAVED SESSION
===================================== */

async function verifySavedSession() {

    const token = localStorage.getItem("foodie_token");

    if (!token) {
        updateAuthUI();
        return;
    }

    try {

        const response = await fetch(`${API_URL}/api/me`, {

            method: "GET",

            headers: {
                "Authorization": `Bearer ${token}`
            }

        });

        if (!response.ok) {
            throw new Error("Session expired or invalid.");
        }

        const data = await response.json();

        const savedUser = JSON.parse(
            localStorage.getItem("foodie_user") || "{}"
        );

        savedUser.user_id = data.user_id;
        savedUser.name = data.name;
        savedUser.email = data.email;
        savedUser.role = data.role;

        localStorage.setItem(
            "foodie_user",
            JSON.stringify(savedUser)
        );

        updateAuthUI();

        await loadOrderHistory();

    } catch (error) {

        localStorage.removeItem("foodie_token");

        localStorage.removeItem("foodie_user");

        updateAuthUI();

        const orderHistoryContainer = document.getElementById(
            "order-history-container"
        );

        if (orderHistoryContainer) {

            orderHistoryContainer.innerHTML =
                "<p>Please login to view your order history.</p>";

        }

        console.log("Authentication session ended:", error.message);

    }

}


verifySavedSession();


/* =====================================
   STEP 12.21.9: AUTO-FILL CHECKOUT DETAILS
===================================== */

function autofillCheckoutDetails() {

    const savedUser = localStorage.getItem("foodie_user");

    if (!savedUser) return;

    try {

        const user = JSON.parse(savedUser);

        const customerName = document.getElementById("customer-name");

        const customerPhone = document.getElementById("customer-phone");

        const deliveryAddress = document.getElementById("delivery-address");

        if (user.name && customerName) {
            customerName.value = user.name;
        }

        if (user.phone && customerPhone) {
            customerPhone.value = user.phone;
        }

        if (user.address && deliveryAddress) {
            deliveryAddress.value = user.address;
        }

    } catch (error) {

        console.error("Unable to load customer details:", error);

    }

}


/* =====================================
   WRAP AUTH UI UPDATE
===================================== */

const originalUpdateAuthUI = updateAuthUI;

updateAuthUI = function() {

    originalUpdateAuthUI();

    if (localStorage.getItem("foodie_token")) {
        autofillCheckoutDetails();
    }

};


/* =====================================
   STEP 12.23.8: LOAD CUSTOMER PROFILE
===================================== */

async function loadCustomerProfile() {

    const token = localStorage.getItem("foodie_token");

    if (!token || !profileMessage) return;

    profileMessage.textContent = "Loading profile...";

    profileMessage.style.color = "#6b35a8";

    try {

        const response = await fetch(`${API_URL}/api/profile`, {

            method: "GET",

            headers: {
                "Authorization": `Bearer ${token}`
            }

        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(
                data.detail || "Unable to load your profile."
            );
        }

        const user = data.user;

        document.getElementById("profile-name").value =
            user.name || "";

        document.getElementById("profile-email").value =
            user.email || "";

        document.getElementById("profile-phone").value =
            user.phone || "";

        document.getElementById("profile-address").value =
            user.address || "";

        profileMessage.textContent = "";

    } catch (error) {

        console.error("Profile loading error:", error);

        profileMessage.textContent = error.message;

        profileMessage.style.color = "#dc2626";

    }

}


/* =====================================
   STEP 12.23.8: OPEN CUSTOMER PROFILE
===================================== */

if (profileLink) {

    profileLink.addEventListener("click", async function(event) {

        event.preventDefault();

        if (!localStorage.getItem("foodie_token")) return;

        profileSection.hidden = false;

        profileSection.scrollIntoView({
            behavior: "smooth",
            block: "start"
        });

        await loadCustomerProfile();

    });

}


/* =====================================
   STEP 12.23.8: UPDATE CUSTOMER PROFILE
===================================== */

if (profileForm) {

    profileForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const token = localStorage.getItem("foodie_token");

        if (!token) {

            profileMessage.textContent =
                "Please login to update your profile.";

            profileMessage.style.color = "#dc2626";

            return;

        }

        const saveButton = document.getElementById("profile-save-btn");

        const name = document.getElementById("profile-name").value.trim();

        const phone = document.getElementById("profile-phone").value.trim();

        const address = document.getElementById("profile-address").value.trim();

        if (name.length < 2) {

            profileMessage.textContent =
                "Name must contain at least 2 characters.";

            profileMessage.style.color = "#dc2626";

            return;

        }

        if (phone && !/^[0-9]{10}$/.test(phone)) {

            profileMessage.textContent =
                "Please enter a valid 10-digit phone number.";

            profileMessage.style.color = "#dc2626";

            return;

        }

        saveButton.disabled = true;

        saveButton.textContent = "Saving Changes...";

        profileMessage.textContent = "Updating your profile...";

        profileMessage.style.color = "#6b35a8";

        try {

            const response = await fetch(`${API_URL}/api/profile`, {

                method: "PUT",

                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                },

                body: JSON.stringify({
                    name,
                    phone: phone || null,
                    address: address || null
                })

            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || "Unable to update your profile."
                );
            }

            const updatedUser = data.user;

            localStorage.setItem(
                "foodie_user",
                JSON.stringify(updatedUser)
            );

            updateAuthUI();

            autofillCheckoutDetails();

            document.getElementById("profile-name").value =
                updatedUser.name || "";

            document.getElementById("profile-email").value =
                updatedUser.email || "";

            document.getElementById("profile-phone").value =
                updatedUser.phone || "";

            document.getElementById("profile-address").value =
                updatedUser.address || "";

            profileMessage.textContent =
                "Profile updated successfully!";

            profileMessage.style.color = "green";

        } catch (error) {

            console.error("Profile update error:", error);

            profileMessage.textContent = error.message;

            profileMessage.style.color = "#dc2626";

        } finally {

            saveButton.disabled = false;

            saveButton.textContent = "Save Changes";

        }

    });

}


/* =====================================
   STEP 12.24.8: CHANGE PASSWORD API
===================================== */

const changePasswordForm = document.getElementById(
    "change-password-form"
);

const passwordMessage = document.getElementById(
    "password-message"
);

if (changePasswordForm) {

    changePasswordForm.addEventListener("submit", async function(event) {

        event.preventDefault();

        const token = localStorage.getItem("foodie_token");

        if (!token) {

            passwordMessage.textContent = "Please login first.";

            passwordMessage.style.color = "#dc2626";

            return;

        }

        const currentPassword =
            document.getElementById("current-password").value;

        const newPassword =
            document.getElementById("new-password").value;

        const confirmPassword =
            document.getElementById("confirm-new-password").value;

        const changeButton = document.getElementById(
            "change-password-btn"
        );

        passwordMessage.textContent = "";

        if (newPassword !== confirmPassword) {

            passwordMessage.textContent =
                "New password and confirmation do not match.";

            passwordMessage.style.color = "#dc2626";

            return;

        }

        if (currentPassword === newPassword) {

            passwordMessage.textContent =
                "New password must be different from the current password.";

            passwordMessage.style.color = "#dc2626";

            return;

        }

        changeButton.disabled = true;

        changeButton.textContent = "Changing Password...";

        passwordMessage.textContent =
            "Please wait while your password is updated.";

        passwordMessage.style.color = "#6b35a8";

        try {

            const response = await fetch(
                `${API_URL}/api/change-password`,
                {
                    method: "PUT",

                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                    },

                    body: JSON.stringify({
                        current_password: currentPassword,
                        new_password: newPassword
                    })
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.detail || "Unable to change password."
                );
            }

            passwordMessage.textContent =
                "Password changed successfully!";

            passwordMessage.style.color = "green";

            changePasswordForm.reset();

        } catch (error) {

            console.error("Change password error:", error);

            passwordMessage.textContent = error.message;

            passwordMessage.style.color = "#dc2626";

        } finally {

            changeButton.disabled = false;

            changeButton.textContent = "Change Password";

        }

    });

}



/* =====================================
   STEP 16.6: ADMIN FOOD MANAGEMENT
===================================== */

// Store food records for editing
let adminFoodItems = [];


/* =====================================
   SHOW ADMIN FOOD MESSAGE
===================================== */

function showAdminFoodMessage(message, isError = false) {

    const element = document.getElementById("admin-food-message");

    if (!element) return;

    element.textContent = message;
    element.style.color = isError ? "#dc2626" : "green";

}


/* =====================================
   GET ADMIN AUTHORIZATION HEADERS
===================================== */

function getAdminHeaders(includeJSON = false) {

    const token = localStorage.getItem("foodie_token");

    const headers = {
        "Authorization": `Bearer ${token}`
    };

    if (includeJSON) {
        headers["Content-Type"] = "application/json";
    }

    return headers;

}


/* =====================================
   LOAD RESTAURANTS AND CATEGORIES
===================================== */

async function loadAdminFoodOptions() {

    const restaurantSelect = document.getElementById(
        "admin-food-restaurant"
    );

    const categorySelect = document.getElementById(
        "admin-food-category"
    );

    if (!restaurantSelect || !categorySelect) return;

    try {

        const [restaurantResponse, categoryResponse] =
            await Promise.all([
                fetch(`${API_URL}/api/restaurants`),
                fetch(`${API_URL}/api/categories`)
            ]);

        if (!restaurantResponse.ok || !categoryResponse.ok) {
            throw new Error("Unable to load restaurants or categories.");
        }

        const restaurants = await restaurantResponse.json();
        const categories = await categoryResponse.json();

        restaurantSelect.replaceChildren();

        const restaurantPlaceholder = document.createElement("option");
        restaurantPlaceholder.value = "";
        restaurantPlaceholder.textContent = "Select Restaurant";

        restaurantSelect.appendChild(restaurantPlaceholder);

        restaurants
            .filter(restaurant => restaurant.is_active)
            .forEach(restaurant => {

                const option = document.createElement("option");

                option.value = restaurant.restaurant_id;
                option.textContent = restaurant.name;

                restaurantSelect.appendChild(option);

            });


        categorySelect.replaceChildren();

        const categoryPlaceholder = document.createElement("option");
        categoryPlaceholder.value = "";
        categoryPlaceholder.textContent = "Select Category";

        categorySelect.appendChild(categoryPlaceholder);

        categories.forEach(category => {

            const option = document.createElement("option");

            option.value = category.category_id;
            option.textContent = category.category_name;

            categorySelect.appendChild(option);

        });


        // Populate Food Type Filter

const categoryFilter = document.getElementById(
    "admin-food-category-filter"
);

if (categoryFilter) {

    categoryFilter.replaceChildren();

    const allOption = document.createElement("option");
    allOption.value = "";
    allOption.textContent = "All Food Types";

    categoryFilter.appendChild(allOption);

    categories.forEach(category => {

        const option = document.createElement("option");

        option.value = category.category_id;
        option.textContent = category.category_name;

        categoryFilter.appendChild(option);

    });

}

    } catch (error) {

        console.error("Admin food options error:", error);

        showAdminFoodMessage(error.message, true);

    }

}


/* =====================================
   LOAD EXISTING FOODS FOR ADMIN
===================================== */

async function loadAdminFoods() {

    const tableBody = document.getElementById(
        "admin-food-table-body"
    );

    if (!tableBody) return;

    tableBody.textContent = "Loading food items...";

    try {

        const response = await fetch(`${API_URL}/api/foods`);

        const foods = await response.json();

        if (!response.ok) {
            throw new Error(
                foods.detail || "Unable to load food items."
            );
        }

        if (!Array.isArray(foods)) {
            throw new Error("Invalid food data received.");
        }

        adminFoodItems = foods;

        tableBody.replaceChildren();

        if (foods.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 5;
            cell.textContent = "No food items found.";

            row.appendChild(cell);
            tableBody.appendChild(row);

            return;

        }

        foods.forEach(food => {

            const row = document.createElement("tr");

            const idCell = document.createElement("td");
            idCell.textContent = food.food_id;

            const nameCell = document.createElement("td");
            nameCell.textContent = food.food_name;

            const priceCell = document.createElement("td");
            priceCell.textContent =
                `₹${Number(food.price).toFixed(2)}`;

            const availabilityCell = document.createElement("td");

            availabilityCell.textContent = food.is_available
                ? "Available"
                : "Unavailable";

            const actionsCell = document.createElement("td");

            // Edit button
            const editButton = document.createElement("button");

            editButton.type = "button";
            editButton.className = "admin-edit-food-btn";
            editButton.textContent = "Edit";
            editButton.dataset.foodId = food.food_id;

            actionsCell.appendChild(editButton);

            // Deactivate button
            const deactivateButton = document.createElement("button");

            deactivateButton.type = "button";
            deactivateButton.className = "admin-deactivate-food-btn";
            deactivateButton.textContent = food.is_available
                ? "Deactivate"
                : "Unavailable";

            deactivateButton.dataset.foodId = food.food_id;
            deactivateButton.disabled = !food.is_available;

            actionsCell.appendChild(deactivateButton);

            row.appendChild(idCell);
            row.appendChild(nameCell);
            row.appendChild(priceCell);
            row.appendChild(availabilityCell);
            row.appendChild(actionsCell);

            tableBody.appendChild(row);

        });

    } catch (error) {

        console.error("Admin food loading error:", error);

        tableBody.textContent = error.message;

    }

}


/* =====================================
   RESET ADMIN FOOD FORM
===================================== */

function resetAdminFoodForm() {

    const form = document.getElementById("admin-food-form");

    if (!form) return;

    form.reset();

    document.getElementById("admin-food-id").value = "";

    document.getElementById("admin-food-submit").textContent =
        "Add Food";

    showAdminFoodMessage("");

}


/* =====================================
   EDIT EXISTING FOOD
===================================== */

function editAdminFood(foodId) {

    const food = adminFoodItems.find(
        item => String(item.food_id) === String(foodId)
    );

    if (!food) {
        showAdminFoodMessage("Food item not found.", true);
        return;
    }

    document.getElementById("admin-food-id").value =
        food.food_id;

    document.getElementById("admin-food-name").value =
        food.food_name || "";

    document.getElementById("admin-food-description").value =
        food.description || "";

    document.getElementById("admin-food-price").value =
        food.price;

    document.getElementById("admin-food-restaurant").value =
        String(food.restaurant_id);

    document.getElementById("admin-food-category").value =
        food.category_id ? String(food.category_id) : "";

    document.getElementById("admin-food-available").checked =
        Boolean(food.is_available);

    // A new image is optional while editing
    document.getElementById("admin-food-image").value = "";

    document.getElementById("admin-food-submit").textContent =
        "Update Food";

    showAdminFoodMessage(
        "Editing: " + food.food_name
    );

    document.getElementById("admin-food-form").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

}


/* =====================================
   SUBMIT ADD / UPDATE FOOD FORM
===================================== */

function setupAdminFoodForm() {

    const form = document.getElementById("admin-food-form");

    if (!form || form.dataset.listenerAdded) return;

    form.dataset.listenerAdded = "true";

    form.addEventListener("submit", async function(event) {

        event.preventDefault();

        const token = localStorage.getItem("foodie_token");

        if (!token) {
            showAdminFoodMessage("Please login as an admin.", true);
            return;
        }

        const foodId = document.getElementById(
            "admin-food-id"
        ).value;

        const foodName = document.getElementById(
            "admin-food-name"
        ).value.trim();

        const description = document.getElementById(
            "admin-food-description"
        ).value.trim();

        const price = Number(
            document.getElementById("admin-food-price").value
        );

        const restaurantId = Number(
            document.getElementById("admin-food-restaurant").value
        );

        const categoryValue = document.getElementById(
            "admin-food-category"
        ).value;

        const categoryId = categoryValue
            ? Number(categoryValue)
            : null;

        const isAvailable = document.getElementById(
            "admin-food-available"
        ).checked;

        const imageInput = document.getElementById(
            "admin-food-image"
        );

        const imageFile = imageInput.files[0];

        const submitButton = document.getElementById(
            "admin-food-submit"
        );

        if (!foodName || foodName.length < 2) {
            showAdminFoodMessage(
                "Food name must contain at least 2 characters.",
                true
            );
            return;
        }

        if (!Number.isFinite(price) || price <= 0) {
            showAdminFoodMessage(
                "Please enter a valid food price.",
                true
            );
            return;
        }

        if (!restaurantId) {
            showAdminFoodMessage(
                "Please select a restaurant.",
                true
            );
            return;
        }

        if (imageFile) {

            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp"
            ];

            if (!allowedTypes.includes(imageFile.type)) {
                showAdminFoodMessage(
                    "Only JPG, PNG and WEBP images are allowed.",
                    true
                );
                return;
            }

            if (imageFile.size > 5 * 1024 * 1024) {
                showAdminFoodMessage(
                    "Image size must not exceed 5 MB.",
                    true
                );
                return;
            }

        }

        submitButton.disabled = true;

        submitButton.textContent = foodId
            ? "Updating Food..."
            : "Adding Food...";

        try {

            let imageURL = null;

            // Preserve the existing image when editing without a new upload
            if (foodId) {

                const existingFood = adminFoodItems.find(
                    item => String(item.food_id) === String(foodId)
                );

                imageURL = existingFood
                    ? existingFood.image_url
                    : null;

            }

            // Upload image first if a new image was selected
            if (imageFile) {

                const formData = new FormData();

                formData.append("file", imageFile);

                const uploadResponse = await fetch(
                    `${API_URL}/api/upload-food-image`,
                    {
                        method: "POST",
                        headers: getAdminHeaders(),
                        body: formData
                    }
                );

                const uploadData = await uploadResponse.json();

                if (!uploadResponse.ok) {
                    throw new Error(
                        uploadData.detail || "Image upload failed."
                    );
                }

                imageURL = uploadData.image_url;

            }

            const foodData = {
                restaurant_id: restaurantId,
                category_id: categoryId,
                food_name: foodName,
                description: description || null,
                price: price,
                image_url: imageURL,
                is_available: isAvailable
            };

            const url = foodId
                ? `${API_URL}/api/admin/foods/${foodId}`
                : `${API_URL}/api/admin/foods`;

            const method = foodId ? "PUT" : "POST";

            const response = await fetch(url, {

                method: method,

                headers: getAdminHeaders(true),

                body: JSON.stringify(foodData)

            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.detail || "Unable to save food item."
                );
            }

            showAdminFoodMessage(
                result.message || "Food saved successfully!"
            );

            resetAdminFoodForm();

            await Promise.all([
                loadAdminFoods(),
                loadFoods(),
                loadAdminDashboard()
            ]);

        } catch (error) {

            console.error("Admin food save error:", error);

            showAdminFoodMessage(error.message, true);

        } finally {

            submitButton.disabled = false;

            submitButton.textContent =
                document.getElementById("admin-food-id").value
                    ? "Update Food"
                    : "Add Food";

        }

    });

}


/* =====================================
   ADMIN FOOD TABLE BUTTON ACTIONS
===================================== */

function setupAdminFoodTable() {

    const tableBody = document.getElementById(
        "admin-food-table-body"
    );

    if (!tableBody || tableBody.dataset.listenerAdded) return;

    tableBody.dataset.listenerAdded = "true";

    tableBody.addEventListener("click", async function(event) {

        // Edit food
        const editButton = event.target.closest(
            ".admin-edit-food-btn"
        );

        if (editButton) {

            editAdminFood(editButton.dataset.foodId);

            return;

        }

        // Deactivate food
        const deactivateButton = event.target.closest(
            ".admin-deactivate-food-btn"
        );

        if (!deactivateButton) return;

        const foodId = deactivateButton.dataset.foodId;

        const food = adminFoodItems.find(
            item => String(item.food_id) === String(foodId)
        );

        if (!food) return;

        const confirmed = confirm(
            `Are you sure you want to deactivate "${food.food_name}"?`
        );

        if (!confirmed) return;

        const token = localStorage.getItem("foodie_token");

        deactivateButton.disabled = true;
        deactivateButton.textContent = "Deactivating...";

        try {

            const response = await fetch(
                `${API_URL}/api/admin/foods/${foodId}`,
                {
                    method: "DELETE",
                    headers: getAdminHeaders()
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(
                    result.detail || "Unable to deactivate food."
                );
            }

            showAdminFoodMessage(
                result.message || "Food deactivated successfully!"
            );

            await Promise.all([
                loadAdminFoods(),
                loadFoods(),
                loadAdminDashboard()
            ]);

        } catch (error) {

            console.error("Food deactivation error:", error);

            showAdminFoodMessage(error.message, true);

            deactivateButton.disabled = false;
            deactivateButton.textContent = "Deactivate";

        }

    });

}


/* =====================================
   INITIALIZE ADMIN FOOD MANAGEMENT
===================================== */

document.addEventListener("DOMContentLoaded", function() {

    setupAdminFoodForm();

    setupAdminFoodTable();

    const resetButton = document.getElementById(
        "admin-food-reset"
    );

    if (resetButton) {

        resetButton.addEventListener("click", function() {

            document.getElementById("admin-food-id").value = "";

            document.getElementById("admin-food-submit").textContent =
                "Add Food";

            showAdminFoodMessage("");

        });

    }

    if (adminDashboardLink) {

        adminDashboardLink.addEventListener("click", function() {

            loadAdminFoodOptions();

            loadAdminFoods();

        });

    }

});



/* =====================================
   STEP 17.3: ADMIN FOOD SEARCH FILTER
===================================== */

function filterAdminFoods() {

    const searchInput = document.getElementById(
        "admin-food-search"
    );

    const tableBody = document.getElementById(
        "admin-food-table-body"
    );

    if (!searchInput || !tableBody) return;

    const searchText = searchInput.value
        .trim()
        .toLowerCase();

    const categoryFilter = document.getElementById(
    "admin-food-category-filter"
);

const selectedCategory = categoryFilter
    ? categoryFilter.value
    : "";

const filteredFoods = adminFoodItems.filter(food => {

    const foodName = (food.food_name || "")
        .toLowerCase();

    const matchesSearch = foodName.includes(searchText);

    const matchesCategory =
        !selectedCategory ||
        String(food.category_id) === selectedCategory;

    return matchesSearch && matchesCategory;

});

    tableBody.replaceChildren();

    if (filteredFoods.length === 0) {

        const row = document.createElement("tr");
        const cell = document.createElement("td");

        cell.colSpan = 5;
        cell.textContent = "No matching food items found.";

        row.appendChild(cell);
        tableBody.appendChild(row);

        return;
    }

    filteredFoods.forEach(food => {

        const row = document.createElement("tr");

        const idCell = document.createElement("td");
        idCell.textContent = food.food_id;

        const nameCell = document.createElement("td");
        nameCell.textContent = food.food_name;

        const priceCell = document.createElement("td");
        priceCell.textContent =
            `₹${Number(food.price).toFixed(2)}`;

        const availabilityCell = document.createElement("td");
        availabilityCell.textContent = food.is_available
            ? "Available"
            : "Unavailable";

        const actionsCell = document.createElement("td");

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "admin-edit-food-btn";
        editButton.textContent = "Edit";
        editButton.dataset.foodId = food.food_id;

        const deactivateButton = document.createElement("button");
        deactivateButton.type = "button";
        deactivateButton.className = "admin-deactivate-food-btn";
        deactivateButton.textContent = food.is_available
            ? "Deactivate"
            : "Unavailable";
        deactivateButton.dataset.foodId = food.food_id;
        deactivateButton.disabled = !food.is_available;

        actionsCell.appendChild(editButton);
        actionsCell.appendChild(deactivateButton);

        row.appendChild(idCell);
        row.appendChild(nameCell);
        row.appendChild(priceCell);
        row.appendChild(availabilityCell);
        row.appendChild(actionsCell);

        tableBody.appendChild(row);

    });

}

document.addEventListener("DOMContentLoaded", function () {

    const categoryFilter = document.getElementById(
    "admin-food-category-filter"
);

if (categoryFilter) {
    categoryFilter.addEventListener(
        "change",
        filterAdminFoods
    );
}

    const searchInput = document.getElementById(
        "admin-food-search"
    );

    if (searchInput) {
        searchInput.addEventListener(
            "input",
            filterAdminFoods
        );
    }

});