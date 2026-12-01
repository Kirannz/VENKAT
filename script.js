/* =========================================================
   WATCHHUB
   Frontend-only Watch E-Commerce Website
   No MongoDB
   No Backend
   No Server
========================================================= */


/* =========================================================
   1. PRODUCT DATA
========================================================= */

const products = [

    {
        id: 1,
        name: "Classic Chronograph X1",
        brand: "WatchHub",
        category: "Men",
        price: 8999,
        rating: 4.7,
        image: "https://images.unsplash.com/photo-1523170335258-f5ed11844a49?w=900",
        description: "A sophisticated stainless-steel chronograph designed for everyday elegance.",
        specs: "Quartz Movement • Stainless Steel • 50m Water Resistant"
    },

    {
        id: 2,
        name: "Royal Silver Classic",
        brand: "TimeCraft",
        category: "Men",
        price: 7499,
        rating: 4.6,
        image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=900",
        description: "Elegant silver-tone watch with a premium dial and comfortable bracelet.",
        specs: "Quartz Movement • Stainless Steel • Mineral Glass"
    },

    {
        id: 3,
        name: "Executive Black",
        brand: "Monarch",
        category: "Men",
        price: 9999,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1539874754764-5a96559165b0?w=900",
        description: "A bold black timepiece designed for professional and formal occasions.",
        specs: "Automatic Movement • Sapphire Crystal • 100m Water Resistant"
    },

    {
        id: 4,
        name: "Rose Elegance",
        brand: "Luna",
        category: "Women",
        price: 6299,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=900",
        description: "A refined rose-gold watch created for a stylish and elegant look.",
        specs: "Quartz Movement • Rose Gold Finish • 30m Water Resistant"
    },

    {
        id: 5,
        name: "Pearl Classic",
        brand: "Aurelia",
        category: "Women",
        price: 5499,
        rating: 4.5,
        image: "https://images.unsplash.com/photo-1508057198894-247b23fe5ade?w=900",
        description: "Minimal pearl dial with a slim case for timeless everyday style.",
        specs: "Quartz Movement • Leather Strap • Mineral Glass"
    },

    {
        id: 6,
        name: "Elegant Gold",
        brand: "Luna",
        category: "Women",
        price: 6999,
        rating: 4.7,
        image: "https://images.unsplash.com/photo-1450297350677-623de575f31c?w=900",
        description: "Beautiful gold-tone watch combining elegance with contemporary design.",
        specs: "Quartz Movement • Gold Finish • 30m Water Resistant"
    },

    {
        id: 7,
        name: "Smart Pro Max",
        brand: "TechTime",
        category: "Smart",
        price: 12999,
        rating: 4.9,
        image: "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=900",
        description: "Advanced smartwatch with fitness tracking and smart notifications.",
        specs: "AMOLED Display • GPS • Heart Rate • Bluetooth"
    },

    {
        id: 8,
        name: "Smart Active S5",
        brand: "Pulse",
        category: "Smart",
        price: 9999,
        rating: 4.7,
        image: "https://images.unsplash.com/photo-1551816230-ef5deaed4a26?w=900",
        description: "Modern smartwatch built for productivity, fitness and daily activity.",
        specs: "AMOLED Display • GPS • Sleep Tracking • Bluetooth"
    },

    {
        id: 9,
        name: "Sport Runner Pro",
        brand: "Velocity",
        category: "Sports",
        price: 6799,
        rating: 4.6,
        image: "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=900",
        description: "Durable sports watch designed for runners and active lifestyles.",
        specs: "Digital Display • Shock Resistant • 100m Water Resistant"
    },

    {
        id: 10,
        name: "Adventure XT",
        brand: "Explorer",
        category: "Sports",
        price: 8299,
        rating: 4.8,
        image: "https://images.unsplash.com/photo-1434056886845-dac89ffe9b56?w=900",
        description: "Rugged outdoor watch designed for adventure and demanding activities.",
        specs: "Digital Display • Shock Resistant • 100m Water Resistant"
    },

    {
        id: 11,
        name: "Prestige Gold",
        brand: "RoyalTime",
        category: "Luxury",
        price: 24999,
        rating: 4.9,
        image: "https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=900",
        description: "Premium luxury timepiece featuring an elegant gold finish and refined details.",
        specs: "Automatic Movement • Sapphire Crystal • Stainless Steel"
    },

    {
        id: 12,
        name: "Imperial Black",
        brand: "RoyalTime",
        category: "Luxury",
        price: 31999,
        rating: 5.0,
        image: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=900",
        description: "A sophisticated executive watch designed for premium occasions.",
        specs: "Automatic Movement • Sapphire Crystal • 100m Water Resistant"
    }

];


/* =========================================================
   2. APPLICATION DATA
========================================================= */

let cart = [];

let currentCategory = "all";

let currentProduct = null;

let currentUser = null;


/* =========================================================
   3. GET HTML ELEMENTS
========================================================= */

const loginPage = document.getElementById("loginPage");

const registerPage = document.getElementById("registerPage");

const mainWebsite = document.getElementById("mainWebsite");

const loginForm = document.getElementById("loginForm");

const registerForm = document.getElementById("registerForm");

const loginEmail = document.getElementById("loginEmail");

const loginPassword = document.getElementById("loginPassword");

const loginError = document.getElementById("loginError");

const registerName = document.getElementById("registerName");

const registerEmail = document.getElementById("registerEmail");

const registerPassword = document.getElementById("registerPassword");

const registerMessage = document.getElementById("registerMessage");

const showRegister = document.getElementById("showRegister");

const showLogin = document.getElementById("showLogin");

const logoutButton = document.getElementById("logoutButton");

const userName = document.getElementById("userName");

const productGrid = document.getElementById("productGrid");

const collectionTitle = document.getElementById("collectionTitle");

const productResultText = document.getElementById("productResultText");

const searchInput = document.getElementById("searchInput");

const searchButton = document.getElementById("searchButton");

const cartButton = document.getElementById("cartButton");

const cartCount = document.getElementById("cartCount");

const cartOverlay = document.getElementById("cartOverlay");

const closeCart = document.getElementById("closeCart");

const cartItems = document.getElementById("cartItems");

const cartSubtotal = document.getElementById("cartSubtotal");

const cartTotal = document.getElementById("cartTotal");

const checkoutButton = document.getElementById("checkoutButton");

const productModal = document.getElementById("productModal");

const closeProduct = document.getElementById("closeProduct");

const modalImage = document.getElementById("modalImage");

const modalBrand = document.getElementById("modalBrand");

const modalName = document.getElementById("modalName");

const modalRating = document.getElementById("modalRating");

const modalPrice = document.getElementById("modalPrice");

const modalDescription = document.getElementById("modalDescription");

const modalSpecs = document.getElementById("modalSpecs");

const modalAddCart = document.getElementById("modalAddCart");

const checkoutOverlay = document.getElementById("checkoutOverlay");

const closeCheckout = document.getElementById("closeCheckout");

const checkoutForm = document.getElementById("checkoutForm");

const checkoutName = document.getElementById("checkoutName");

const checkoutPhone = document.getElementById("checkoutPhone");

const checkoutAddress = document.getElementById("checkoutAddress");

const checkoutCity = document.getElementById("checkoutCity");

const checkoutPincode = document.getElementById("checkoutPincode");

const paymentMethod = document.getElementById("paymentMethod");

const checkoutError = document.getElementById("checkoutError");

const successOverlay = document.getElementById("successOverlay");

const orderId = document.getElementById("orderId");

const continueShopping = document.getElementById("continueShopping");

const exploreButton = document.getElementById("exploreButton");


/* =========================================================
   4. LOCAL STORAGE
========================================================= */

function loadSavedData() {

    const savedCart = localStorage.getItem("watchhubCart");

    const savedUser = localStorage.getItem("watchhubUser");

    if (savedCart) {

        try {

            cart = JSON.parse(savedCart);

        } catch {

            cart = [];

        }

    }

    if (savedUser) {

        try {

            currentUser = JSON.parse(savedUser);

        } catch {

            currentUser = null;

        }

    }

}


/* =========================================================
   5. SAVE CART
========================================================= */

function saveCart() {

    localStorage.setItem(
        "watchhubCart",
        JSON.stringify(cart)
    );

}


/* =========================================================
   6. FORMAT PRICE
========================================================= */

function formatPrice(price) {

    return "₹" + price.toLocaleString("en-IN");

}


/* =========================================================
   7. LOGIN
========================================================= */

loginForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const email = loginEmail.value.trim();

    const password = loginPassword.value.trim();

    loginError.textContent = "";

    /*
       Demo login
    */

    if (
        email === "demo@watchhub.com" &&
        password === "123456"
    ) {

        currentUser = {
            name: "Demo User",
            email: email
        };

        localStorage.setItem(
            "watchhubUser",
            JSON.stringify(currentUser)
        );

        loginEmail.value = "";

        loginPassword.value = "";

        showMainWebsite();

        return;

    }


    /*
       Check registered user
    */

    const savedUser = localStorage.getItem(
        "watchhubRegisteredUser"
    );

    if (savedUser) {

        const registeredUser =
            JSON.parse(savedUser);

        if (
            email === registeredUser.email &&
            password === registeredUser.password
        ) {

            currentUser = {
                name: registeredUser.name,
                email: registeredUser.email
            };

            localStorage.setItem(
                "watchhubUser",
                JSON.stringify(currentUser)
            );

            showMainWebsite();

            return;

        }

    }


    loginError.textContent =
        "Invalid email or password.";

});


/* =========================================================
   8. REGISTER
========================================================= */

registerForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        const name =
            registerName.value.trim();

        const email =
            registerEmail.value.trim();

        const password =
            registerPassword.value.trim();

        registerMessage.innerHTML = "";

        if (password.length < 6) {

            registerMessage.innerHTML =
                `<div class="error">
                    Password must contain at least 6 characters.
                </div>`;

            return;

        }


        const registeredUser = {
            name: name,
            email: email,
            password: password
        };


        localStorage.setItem(
            "watchhubRegisteredUser",
            JSON.stringify(registeredUser)
        );


        registerMessage.innerHTML =
            `<div class="success-message">
                Account created successfully.
            </div>`;


        registerForm.reset();


        setTimeout(function() {

            registerPage.classList.add("hidden");

            loginPage.classList.remove("hidden");

        }, 1200);

    }
);


/* =========================================================
   9. SHOW REGISTER PAGE
========================================================= */

showRegister.addEventListener(
    "click",
    function() {

        loginPage.classList.add("hidden");

        registerPage.classList.remove("hidden");

        loginError.textContent = "";

    }
);


/* =========================================================
   10. SHOW LOGIN PAGE
========================================================= */

showLogin.addEventListener(
    "click",
    function() {

        registerPage.classList.add("hidden");

        loginPage.classList.remove("hidden");

        registerMessage.innerHTML = "";

    }
);


/* =========================================================
   11. SHOW MAIN WEBSITE
========================================================= */

function showMainWebsite() {

    loginPage.classList.add("hidden");

    registerPage.classList.add("hidden");

    mainWebsite.classList.remove("hidden");

    if (currentUser) {

        userName.textContent =
            "Hi, " + currentUser.name;

    }

    renderProducts();

    updateCartCount();

}


/* =========================================================
   12. LOGOUT
========================================================= */

logoutButton.addEventListener(
    "click",
    function() {

        currentUser = null;

        localStorage.removeItem(
            "watchhubUser"
        );

        mainWebsite.classList.add("hidden");

        loginPage.classList.remove("hidden");

        loginError.textContent = "";

        loginEmail.value = "";

        loginPassword.value = "";

    }
);


/* =========================================================
   13. RENDER PRODUCTS
========================================================= */

function renderProducts() {

    productGrid.innerHTML = "";

    let filteredProducts = [...products];


    /*
       Category filtering
    */

    if (currentCategory !== "all") {

        filteredProducts =
            filteredProducts.filter(
                product =>
                    product.category === currentCategory
            );

    }


    /*
       Search filtering
    */

    const searchTerm =
        searchInput.value
            .trim()
            .toLowerCase();


    if (searchTerm !== "") {

        filteredProducts =
            filteredProducts.filter(product =>

                product.name
                    .toLowerCase()
                    .includes(searchTerm)

                ||

                product.brand
                    .toLowerCase()
                    .includes(searchTerm)

                ||

                product.category
                    .toLowerCase()
                    .includes(searchTerm)

            );

    }


    /*
       Collection title
    */

    if (currentCategory === "all") {

        collectionTitle.textContent =
            "Featured Watches";

    } else {

        collectionTitle.textContent =
            currentCategory + " Watches";

    }


    /*
       Result message
    */

    productResultText.textContent =
        filteredProducts.length +
        " watches available";


    /*
       No results
    */

    if (filteredProducts.length === 0) {

        productGrid.innerHTML = `

            <div class="no-results">

                <h3>No watches found</h3>

                <p>
                    Try another search or category.
                </p>

            </div>

        `;

        return;

    }


    /*
       Create product cards
    */

    filteredProducts.forEach(
        product => {

            const card =
                document.createElement("div");

            card.className =
                "product-card";


            card.setAttribute(
                "data-product-id",
                product.id
            );


            card.innerHTML = `

                <div class="product-image">

                    <img
                        src="${product.image}"
                        alt="${product.name}"
                    >

                    <span class="category-badge">
                        ${product.category}
                    </span>

                </div>


                <div class="product-info">

                    <div class="product-brand">
                        ${product.brand}
                    </div>

                    <h3>
                        ${product.name}
                    </h3>

                    <p class="product-description">
                        ${product.description}
                    </p>

                    <div class="rating">
                        ⭐ ${product.rating} / 5
                    </div>

                    <div class="product-bottom">

                        <span class="product-price">
                            ${formatPrice(product.price)}
                        </span>

                        <button
                            class="view-button"
                            data-action="view"
                            data-id="${product.id}"
                        >
                            View Details
                        </button>

                    </div>

                    <button
                        class="add-cart"
                        data-action="add"
                        data-id="${product.id}"
                    >
                        ADD TO CART
                    </button>

                </div>

            `;


            productGrid.appendChild(card);

        }
    );

}


/* =========================================================
   14. PRODUCT CARD BUTTONS
========================================================= */

productGrid.addEventListener(
    "click",
    function(event) {

        const button =
            event.target.closest("button");

        if (!button) return;

        const action =
            button.dataset.action;

        const id =
            Number(button.dataset.id);


        if (action === "add") {

            addToCart(id);

        }


        if (action === "view") {

            openProductDetails(id);

        }

    }
);


/* =========================================================
   15. CATEGORY NAVIGATION
========================================================= */

document
    .querySelectorAll(".nav-links button")
    .forEach(button => {

        button.addEventListener(
            "click",
            function() {

                currentCategory =
                    button.dataset.category;

                renderProducts();

                document
                    .getElementById("productsSection")
                    .scrollIntoView({
                        behavior: "smooth"
                    });

            }
        );

    });


/* =========================================================
   16. CATEGORY CARDS
========================================================= */

document
    .querySelectorAll(".category-card")
    .forEach(card => {

        card.addEventListener(
            "click",
            function() {

                currentCategory =
                    card.dataset.category;

                renderProducts();

                document
                    .getElementById("productsSection")
                    .scrollIntoView({
                        behavior: "smooth"
                    });

            }
        );

    });


/* =========================================================
   17. SEARCH
========================================================= */

searchButton.addEventListener(
    "click",
    function() {

        renderProducts();

        document
            .getElementById("productsSection")
            .scrollIntoView({
                behavior: "smooth"
            });

    }
);


searchInput.addEventListener(
    "keyup",
    function(event) {

        if (event.key === "Enter") {

            renderProducts();

            document
                .getElementById("productsSection")
                .scrollIntoView({
                    behavior: "smooth"
                });

        }

    }
);


/* =========================================================
   18. EXPLORE COLLECTION
========================================================= */

exploreButton.addEventListener(
    "click",
    function() {

        currentCategory = "all";

        renderProducts();

        document
            .getElementById("productsSection")
            .scrollIntoView({
                behavior: "smooth"
            });

    }
);


/* =========================================================
   19. ADD TO CART
========================================================= */

function addToCart(productId) {

    const product =
        products.find(
            item => item.id === productId
        );

    if (!product) return;


    const existingItem =
        cart.find(
            item => item.id === productId
        );


    if (existingItem) {

        existingItem.quantity += 1;

    } else {

        cart.push({

            ...product,

            quantity: 1

        });

    }


    saveCart();

    updateCartCount();

    showCartMessage(
        product.name + " added to cart."
    );

}


/* =========================================================
   20. CART COUNT
========================================================= */

function updateCartCount() {

    const totalItems =
        cart.reduce(
            (total, item) =>
                total + item.quantity,
            0
        );

    cartCount.textContent =
        totalItems;

}


/* =========================================================
   21. CART BUTTON
========================================================= */

cartButton.addEventListener(
    "click",
    function() {

        renderCart();

        cartOverlay.classList.remove(
            "hidden"
        );

    }
);


/* =========================================================
   22. CLOSE CART
========================================================= */

closeCart.addEventListener(
    "click",
    function() {

        cartOverlay.classList.add(
            "hidden"
        );

    }
);


/* =========================================================
   23. RENDER CART
========================================================= */

function renderCart() {

    cartItems.innerHTML = "";


    if (cart.length === 0) {

        cartItems.innerHTML = `

            <div
                style="
                    text-align:center;
                    padding:40px 10px;
                    color:#777;
                "
            >

                <div style="font-size:50px;">
                    🛒
                </div>

                <h3>
                    Your cart is empty
                </h3>

                <p>
                    Add some watches to continue.
                </p>

            </div>

        `;


        cartSubtotal.textContent =
            "₹0";

        cartTotal.textContent =
            "₹0";

        checkoutButton.disabled = true;

        return;

    }


    checkoutButton.disabled = false;


    cart.forEach(item => {

        const cartItem =
            document.createElement("div");

        cartItem.className =
            "cart-item";


        cartItem.innerHTML = `

            <img
                src="${item.image}"
                alt="${item.name}"
            >

            <div>

                <small>
                    ${item.category}
                </small>

                <h4>
                    ${item.name}
                </h4>

                <strong>
                    ${formatPrice(item.price)}
                </strong>

                <div class="cart-controls">

                    <button
                        data-cart-action="decrease"
                        data-id="${item.id}"
                    >
                        −
                    </button>

                    <span>
                        ${item.quantity}
                    </span>

                    <button
                        data-cart-action="increase"
                        data-id="${item.id}"
                    >
                        +
                    </button>

                    <button
                        class="remove-cart"
                        data-cart-action="remove"
                        data-id="${item.id}"
                    >
                        Remove
                    </button>

                </div>

            </div>

        `;


        cartItems.appendChild(cartItem);

    });


    const subtotal =
        calculateSubtotal();

    const delivery =
        99;

    const total =
        subtotal + delivery;


    cartSubtotal.textContent =
        formatPrice(subtotal);

    cartTotal.textContent =
        formatPrice(total);

}


/* =========================================================
   24. CART ACTIONS
========================================================= */

cartItems.addEventListener(
    "click",
    function(event) {

        const button =
            event.target.closest("button");

        if (!button) return;


        const action =
            button.dataset.cartAction;

        const id =
            Number(button.dataset.id);


        const item =
            cart.find(
                product => product.id === id
            );


        if (!item) return;


        if (action === "increase") {

            item.quantity += 1;

        }


        if (action === "decrease") {

            item.quantity -= 1;

            if (item.quantity <= 0) {

                cart =
                    cart.filter(
                        product => product.id !== id
                    );

            }

        }


        if (action === "remove") {

            cart =
                cart.filter(
                    product => product.id !== id
                );

        }


        saveCart();

        updateCartCount();

        renderCart();

    }
);


/* =========================================================
   25. CALCULATE SUBTOTAL
========================================================= */

function calculateSubtotal() {

    return cart.reduce(
        (total, item) => {

            return total +
                item.price *
                item.quantity;

        },
        0
    );

}


/* =========================================================
   26. PRODUCT DETAILS
========================================================= */

function openProductDetails(productId) {

    const product =
        products.find(
            item => item.id === productId
        );


    if (!product) return;


    currentProduct = product;


    modalImage.src =
        product.image;

    modalImage.alt =
        product.name;

    modalBrand.textContent =
        product.brand;

    modalName.textContent =
        product.name;
12
    modalRating.textContent =
        "⭐ " + product.rating + " / 5";

    modalPrice.textContent =
        formatPrice(product.price);

    modalDescription.textContent =
        product.description;

    modalSpecs.textContent =
        product.specs;


    productModal.classList.remove(
        "hidden"
    );

}


/* =========================================================
   27. CLOSE PRODUCT DETAILS
========================================================= */

closeProduct.addEventListener(
    "click",
    function() {

        productModal.classList.add(
            "hidden"
        );

    }
);


/* =========================================================
   28. ADD FROM PRODUCT DETAILS
========================================================= */

modalAddCart.addEventListener(
    "click",
    function() {

        if (!currentProduct) return;

        addToCart(
            currentProduct.id
        );

    }
);


/* =========================================================
   29. CHECKOUT BUTTON
========================================================= */

checkoutButton.addEventListener(
    "click",
    function() {

        if (cart.length === 0) {

            return;

        }


        cartOverlay.classList.add(
            "hidden"
        );


        checkoutOverlay.classList.remove(
            "hidden"
        );


        checkoutError.textContent = "";

    }
);


/* =========================================================
   30. CLOSE CHECKOUT
========================================================= */

closeCheckout.addEventListener(
    "click",
    function() {

        checkoutOverlay.classList.add(
            "hidden"
        );

    }
);


/* =========================================================
   31. CHECKOUT VALIDATION
========================================================= */

checkoutForm.addEventListener(
    "submit",
    function(event) {

        event.preventDefault();

        checkoutError.textContent = "";


        const name =
            checkoutName.value.trim();

        const phone =
            checkoutPhone.value.trim();

        const address =
            checkoutAddress.value.trim();

        const city =
            checkoutCity.value.trim();

        const pincode =
            checkoutPincode.value.trim();

        const payment =
            paymentMethod.value;


        if (!name) {

            checkoutError.textContent =
                "Please enter your full name.";

            return;

        }


        if (!/^[0-9]{10}$/.test(phone)) {

            checkoutError.textContent =
                "Please enter a valid 10-digit phone number.";

            return;

        }


        if (!address) {

            checkoutError.textContent =
                "Please enter your delivery address.";

            return;

        }


        if (!city) {

            checkoutError.textContent =
                "Please enter your city.";

            return;

        }


        if (!/^[0-9]{6}$/.test(pincode)) {

            checkoutError.textContent =
                "Please enter a valid 6-digit pincode.";

            return;

        }


        if (!payment) {

            checkoutError.textContent =
                "Please select a payment method.";

            return;

        }


        placeOrder();

    }
);


/* =========================================================
   32. PLACE ORDER
========================================================= */

function placeOrder() {

    const generatedOrderId =
        "WH" +
        Date.now().toString().slice(-8);


    orderId.textContent =
        generatedOrderId;


    checkoutForm.reset();


    cart = [];

    saveCart();

    updateCartCount();


    checkoutOverlay.classList.add(
        "hidden"
    );


    successOverlay.classList.remove(
        "hidden"
    );

}


/* =========================================================
   33. CONTINUE SHOPPING
========================================================= */

continueShopping.addEventListener(
    "click",
    function() {

        successOverlay.classList.add(
            "hidden"
        );


        currentCategory = "all";

        renderProducts();


        document
            .getElementById("productsSection")
            .scrollIntoView({
                behavior: "smooth"
            });

    }
);


/* =========================================================
   34. CLICK OUTSIDE MODALS
========================================================= */

cartOverlay.addEventListener(
    "click",
    function(event) {

        if (event.target === cartOverlay) {

            cartOverlay.classList.add(
                "hidden"
            );

        }

    }
);


productModal.addEventListener(
    "click",
    function(event) {

        if (event.target === productModal) {

            productModal.classList.add(
                "hidden"
            );

        }

    }
);


checkoutOverlay.addEventListener(
    "click",
    function(event) {

        if (event.target === checkoutOverlay) {

            checkoutOverlay.classList.add(
                "hidden"
            );

        }

    }
);


successOverlay.addEventListener(
    "click",
    function(event) {

        if (event.target === successOverlay) {

            successOverlay.classList.add(
                "hidden"
            );

        }

    }
);


/* =========================================================
   35. ESC KEY
========================================================= */

document.addEventListener(
    "keydown",
    function(event) {

        if (event.key === "Escape") {

            cartOverlay.classList.add(
                "hidden"
            );

            productModal.classList.add(
                "hidden"
            );

            checkoutOverlay.classList.add(
                "hidden"
            );

            successOverlay.classList.add(
                "hidden"
            );

        }

    }
);


/* =========================================================
   36. TOAST MESSAGE
========================================================= */

function showCartMessage(message) {

    const toast =
        document.createElement("div");

    toast.textContent =
        "✓ " + message;


    toast.style.position =
        "fixed";

    toast.style.bottom =
        "30px";

    toast.style.right =
        "30px";

    toast.style.background =
        "#111";

    toast.style.color =
        "#fff";

    toast.style.padding =
        "15px 22px";

    toast.style.borderLeft =
        "4px solid #c9a45c";

    toast.style.zIndex =
        "5000";

    toast.style.boxShadow =
        "0 10px 30px rgba(0,0,0,.25)";


    document.body.appendChild(toast);


    setTimeout(
        function() {

            toast.remove();

        },
        2200
    );

}


/* =========================================================
   37. INITIALIZE APPLICATION
========================================================= */

loadSavedData();

updateCartCount();


if (currentUser) {

    showMainWebsite();

} else {

    loginPage.classList.remove(
        "hidden"
    );

    registerPage.classList.add(
        "hidden"
    );

    mainWebsite.classList.add(
        "hidden"
    );

}