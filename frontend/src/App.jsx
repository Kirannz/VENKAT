import { useEffect, useRef, useState } from "react";
import { api } from "./api.js";
import { addItem, changeQuantity, DELIVERY_FEE, formatPrice, itemCount, removeItem, subtotal } from "./cart.js";

const CATEGORIES = [
    ["Men", "photo-1523170335258-f5ed11844a49"],
    ["Women", "photo-1522312346375-d1a52e2b99b3"],
    ["Smart", "photo-1546868871-7041f2a55e12"],
    ["Sports", "photo-1434056886845-dac89ffe9b56"],
    ["Luxury", "photo-1547996160-81dfa63595aa"],
];

const load = (key, fallback) => {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const save = (key, value) => {
    try { value == null ? localStorage.removeItem(key) : localStorage.setItem(key, JSON.stringify(value)); } catch { /* storage unavailable */ }
};

export default function App() {
    const [session, setSession] = useState(() => load("watchhubSession", null));
    const login = s => { save("watchhubSession", s); setSession(s); };
    const logout = () => { save("watchhubSession", null); setSession(null); };
    return session ? <Shop session={session} onLogout={logout} /> : <AuthPage onLogin={login} />;
}

function AuthPage({ onLogin }) {
    const [mode, setMode] = useState("login");
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);
    const isLogin = mode === "login";

    async function submit(event) {
        event.preventDefault();
        const f = Object.fromEntries(new FormData(event.currentTarget));
        setError("");
        setBusy(true);
        try {
            onLogin(isLogin ? await api.login(f.email, f.password) : await api.register(f.name, f.email, f.password));
        } catch (err) {
            setError(err.message);
            setBusy(false);
        }
    }

    const switchMode = () => { setMode(isLogin ? "register" : "login"); setError(""); };

    return (
        <section id={isLogin ? "loginPage" : "registerPage"} className="login-page">
            <div className={"login-image" + (isLogin ? "" : " register-image")}>
                <div className="login-overlay">
                    <h1>{isLogin ? "WATCHHUB" : "JOIN WATCHHUB"}</h1>
                    <p>{isLogin ? "TIMELESS STYLE. PERFECT TIME." : "DISCOVER YOUR PERFECT TIMEPIECE"}</p>
                </div>
            </div>
            <div className="login-container">
                <div className="login-card">
                    <div className="brand-logo">WATCH<span>HUB</span></div>
                    <h2>{isLogin ? "Welcome Back" : "Create Account"}</h2>
                    <p className="login-subtitle">
                        {isLogin ? "Login to explore our premium watch collection" : "Become a member of WatchHub"}
                    </p>
                    <form id={isLogin ? "loginForm" : "registerForm"} onSubmit={submit} key={mode}>
                        {!isLogin && (<>
                            <label htmlFor="registerName">Full Name</label>
                            <input id="registerName" name="name" placeholder="Enter your name" required />
                        </>)}
                        <label htmlFor={mode + "Email"}>Email Address</label>
                        <input type="email" id={mode + "Email"} name="email" placeholder="Enter your email" required />
                        <label htmlFor={mode + "Password"}>Password</label>
                        <input type="password" id={mode + "Password"} name="password" placeholder="Enter your password" required />
                        <div id={mode + "Error"} className="error" role="alert">{error}</div>
                        <button type="submit" id={mode + "Button"} className="gold-button" disabled={busy}>
                            {isLogin ? "LOGIN" : "CREATE ACCOUNT"}
                        </button>
                    </form>
                    {isLogin && (
                        <div className="demo-box">
                            <strong>Demo Login</strong><br />Email: demo@watchhub.com<br />Password: 123456
                        </div>
                    )}
                    <p className="account-text">
                        {isLogin ? "Don't have an account? " : "Already have an account? "}
                        <button id={isLogin ? "showRegister" : "showLogin"} onClick={switchMode}>
                            {isLogin ? "Create Account" : "Login"}
                        </button>
                    </p>
                </div>
            </div>
        </section>
    );
}

function Shop({ session, onLogout }) {
    const [products, setProducts] = useState([]);
    const [category, setCategory] = useState("all");
    const [search, setSearch] = useState("");
    const [query, setQuery] = useState("");
    const [cart, setCart] = useState(() => load("watchhubCart", []));
    const [panel, setPanel] = useState(null); // "cart" | "checkout" | {product} | {orderId}
    const [toast, setToast] = useState("");
    const [loadError, setLoadError] = useState("");
    const productsRef = useRef(null);

    useEffect(() => {
        api.products(category, query).then(setProducts, err => setLoadError(err.message));
    }, [category, query]);

    useEffect(() => save("watchhubCart", cart), [cart]);

    useEffect(() => {
        if (!toast) return;
        const t = setTimeout(() => setToast(""), 2200);
        return () => clearTimeout(t);
    }, [toast]);

    const showProducts = (cat = category) => {
        setCategory(cat);
        productsRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const add = product => {
        setCart(c => addItem(c, product));
        setToast(product.name + " added to cart.");
    };

    const orderPlaced = orderId => {
        setCart([]);
        setPanel({ orderId });
    };

    return (
        <div id="mainWebsite">
            <nav className="navbar">
                <div className="logo">WATCH<span>HUB</span></div>
                <div className="nav-links">
                    {[["all", "Home"], ...CATEGORIES.map(([c]) => [c, c])].map(([value, label]) => (
                        <button key={value} data-category={value} onClick={() => showProducts(value)}>{label}</button>
                    ))}
                </div>
                <div className="nav-right">
                    <form className="search-container" onSubmit={e => { e.preventDefault(); setQuery(search); showProducts(); }}>
                        <input id="searchInput" placeholder="Search watches..." aria-label="Search watches"
                            value={search} onChange={e => setSearch(e.target.value)} />
                        <button id="searchButton" aria-label="Search">🔍</button>
                    </form>
                    <button id="cartButton" className="cart-button" aria-label="Open cart" onClick={() => setPanel("cart")}>
                        🛒 <span id="cartCount">{itemCount(cart)}</span>
                    </button>
                    <span id="userName" className="user-name">Hi, {session.user.name}</span>
                    <button id="logoutButton" className="logout-button" onClick={onLogout}>Logout</button>
                </div>
            </nav>

            <section className="hero">
                <div className="hero-content">
                    <p className="hero-small">THE ART OF TIME</p>
                    <h1>TIMELESS<br /><span>ELEGANCE</span></h1>
                    <p>Discover premium watches designed for those who appreciate precision, style and sophistication.</p>
                    <button id="exploreButton" className="gold-button hero-button" onClick={() => showProducts("all")}>
                        EXPLORE COLLECTION
                    </button>
                </div>
            </section>

            <section className="categories">
                <div className="section-title">
                    <p>SHOP BY CATEGORY</p>
                    <h2>Find Your Perfect Watch</h2>
                </div>
                <div className="category-grid">
                    {CATEGORIES.map(([name, photo]) => (
                        <div key={name} className="category-card" data-category={name} onClick={() => showProducts(name)}>
                            <img src={`https://images.unsplash.com/${photo}?w=800`} alt={name + " Watches"} />
                            <div><h3>{name}</h3><span>Explore Collection →</span></div>
                        </div>
                    ))}
                </div>
            </section>

            <section id="productsSection" className="products-section" ref={productsRef}>
                <div className="section-title">
                    <p>OUR COLLECTION</p>
                    <h2 id="collectionTitle">{category === "all" ? "Featured Watches" : category + " Watches"}</h2>
                    <span id="productResultText">{loadError || products.length + " watches available"}</span>
                </div>
                <div id="productGrid" className="product-grid">
                    {products.length === 0 && !loadError && (
                        <div className="no-results"><h3>No watches found</h3><p>Try another search or category.</p></div>
                    )}
                    {products.map(p => (
                        <div key={p.id} className="product-card" data-product-id={p.id}>
                            <div className="product-image">
                                <img src={p.image} alt={p.name} />
                                <span className="category-badge">{p.category}</span>
                            </div>
                            <div className="product-info">
                                <div className="product-brand">{p.brand}</div>
                                <h3>{p.name}</h3>
                                <p className="product-description">{p.description}</p>
                                <div className="rating">⭐ {p.rating} / 5</div>
                                <div className="product-bottom">
                                    <span className="product-price">{formatPrice(p.price)}</span>
                                    <button className="view-button" onClick={() => setPanel({ product: p })}>View Details</button>
                                </div>
                                <button className="add-cart" onClick={() => add(p)}>ADD TO CART</button>
                            </div>
                        </div>
                    ))}
                </div>
            </section>

            <section className="about-section">
                <div>
                    <p className="gold-text">WHY WATCHHUB</p>
                    <h2>More Than A Watch.<br />It's Your Identity.</h2>
                    <p>At WatchHub, we bring together carefully selected timepieces combining craftsmanship, modern technology and timeless design.</p>
                </div>
                <div className="features">
                    <div><strong>01</strong><h3>Premium Quality</h3><p>Carefully selected watches.</p></div>
                    <div><strong>02</strong><h3>Secure Shopping</h3><p>Simple and reliable checkout.</p></div>
                    <div><strong>03</strong><h3>Fast Delivery</h3><p>Reliable delivery service.</p></div>
                </div>
            </section>

            <footer>
                <div className="footer-logo">WATCH<span>HUB</span></div>
                <p>Timeless watches for modern lifestyles.</p>
                <p>© 2026 WatchHub. All Rights Reserved.</p>
            </footer>

            {panel === "cart" && (
                <CartPanel cart={cart} setCart={setCart} onClose={() => setPanel(null)} onCheckout={() => setPanel("checkout")} />
            )}
            {panel?.product && (
                <ProductModal product={panel.product} onClose={() => setPanel(null)} onAdd={p => { add(p); setPanel(null); }} />
            )}
            {panel === "checkout" && (
                <Checkout cart={cart} token={session.token} onClose={() => setPanel(null)} onPlaced={orderPlaced} onUnauthorized={onLogout} />
            )}
            {panel?.orderId && (
                <Overlay id="successOverlay" onClose={() => setPanel(null)}>
                    <div className="success-panel">
                        <div className="success-icon">✓</div>
                        <h2>Order Confirmed!</h2>
                        <p>Thank you for shopping with WatchHub.</p>
                        <div className="order-id">Order ID: <strong id="orderId">{panel.orderId}</strong></div>
                        <button id="continueShopping" className="gold-button" onClick={() => { setPanel(null); showProducts("all"); }}>
                            CONTINUE SHOPPING
                        </button>
                    </div>
                </Overlay>
            )}
            {toast && <div id="toast" className="toast" role="status">✓ {toast}</div>}
        </div>
    );
}

function Overlay({ id, onClose, children }) {
    return (
        <div id={id} className="overlay" onClick={e => e.target === e.currentTarget && onClose()}>
            {children}
        </div>
    );
}

function CartPanel({ cart, setCart, onClose, onCheckout }) {
    const sub = subtotal(cart);
    return (
        <Overlay id="cartOverlay" onClose={onClose}>
            <div className="cart-panel">
                <div className="cart-header">
                    <h2>Shopping Cart</h2>
                    <button id="closeCart" aria-label="Close cart" onClick={onClose}>✕</button>
                </div>
                <div id="cartItems">
                    {cart.length === 0 && (
                        <div className="cart-empty">
                            <div style={{ fontSize: 50 }}>🛒</div>
                            <h3>Your cart is empty</h3>
                            <p>Add some watches to continue.</p>
                        </div>
                    )}
                    {cart.map(item => (
                        <div key={item.id} className="cart-item" data-id={item.id}>
                            <img src={item.image} alt={item.name} />
                            <div>
                                <small>{item.category}</small>
                                <h4>{item.name}</h4>
                                <strong>{formatPrice(item.price)}</strong>
                                <div className="cart-controls">
                                    <button data-cart-action="decrease" aria-label="Decrease quantity"
                                        onClick={() => setCart(c => changeQuantity(c, item.id, -1))}>−</button>
                                    <span className="cart-qty">{item.quantity}</span>
                                    <button data-cart-action="increase" aria-label="Increase quantity"
                                        onClick={() => setCart(c => changeQuantity(c, item.id, 1))}>+</button>
                                    <button className="remove-cart" data-cart-action="remove"
                                        onClick={() => setCart(c => removeItem(c, item.id))}>Remove</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
                <div className="cart-summary">
                    <div><span>Subtotal</span><strong id="cartSubtotal">{formatPrice(sub)}</strong></div>
                    <div><span>Delivery</span><strong>{formatPrice(cart.length ? DELIVERY_FEE : 0)}</strong></div>
                    <hr />
                    <div className="cart-total">
                        <span>Total</span><strong id="cartTotal">{formatPrice(cart.length ? sub + DELIVERY_FEE : 0)}</strong>
                    </div>
                    <button id="checkoutButton" className="gold-button full-button" disabled={!cart.length} onClick={onCheckout}>
                        PROCEED TO CHECKOUT
                    </button>
                </div>
            </div>
        </Overlay>
    );
}

function ProductModal({ product: p, onClose, onAdd }) {
    return (
        <Overlay id="productModal" onClose={onClose}>
            <div className="product-modal">
                <button id="closeProduct" className="modal-close" aria-label="Close" onClick={onClose}>✕</button>
                <img id="modalImage" src={p.image} alt={p.name} />
                <div className="modal-info">
                    <p id="modalBrand" className="gold-text">{p.brand}</p>
                    <h2 id="modalName">{p.name}</h2>
                    <div id="modalRating" className="rating">⭐ {p.rating} / 5</div>
                    <h3 id="modalPrice">{formatPrice(p.price)}</h3>
                    <p id="modalDescription">{p.description}</p>
                    <div className="specification"><strong>Specifications</strong><p id="modalSpecs">{p.specs}</p></div>
                    <p className="stock">✓ In Stock</p>
                    <button id="modalAddCart" className="gold-button full-button" onClick={() => onAdd(p)}>ADD TO CART</button>
                </div>
            </div>
        </Overlay>
    );
}

function Checkout({ cart, token, onClose, onPlaced, onUnauthorized }) {
    const [error, setError] = useState("");
    const [busy, setBusy] = useState(false);

    async function submit(event) {
        event.preventDefault();
        setError("");
        setBusy(true);
        try {
            const customer = Object.fromEntries(new FormData(event.currentTarget));
            const order = await api.placeOrder(token, cart.map(({ id, quantity }) => ({ id, quantity })), customer);
            onPlaced(order.orderId);
        } catch (err) {
            if (err.status === 401) return onUnauthorized();
            setError(err.message);
            setBusy(false);
        }
    }

    // noValidate: the server is the single source of validation messages.
    return (
        <Overlay id="checkoutOverlay" onClose={onClose}>
            <div className="checkout-panel">
                <button id="closeCheckout" className="modal-close" aria-label="Close" onClick={onClose}>✕</button>
                <h2>Checkout</h2>
                <p className="checkout-subtitle">Complete your order details</p>
                <form id="checkoutForm" onSubmit={submit} noValidate>
                    <label htmlFor="checkoutName">Full Name</label>
                    <input id="checkoutName" name="name" required />
                    <label htmlFor="checkoutPhone">Phone Number</label>
                    <input id="checkoutPhone" name="phone" type="tel" placeholder="10 digit number" required />
                    <label htmlFor="checkoutAddress">Address</label>
                    <textarea id="checkoutAddress" name="address" required />
                    <div className="two-fields">
                        <div>
                            <label htmlFor="checkoutCity">City</label>
                            <input id="checkoutCity" name="city" required />
                        </div>
                        <div>
                            <label htmlFor="checkoutPincode">Pincode</label>
                            <input id="checkoutPincode" name="pincode" required />
                        </div>
                    </div>
                    <label htmlFor="paymentMethod">Payment Method</label>
                    <select id="paymentMethod" name="payment" required defaultValue="">
                        <option value="">Select Payment Method</option>
                        <option>Cash on Delivery</option>
                        <option>Credit / Debit Card</option>
                        <option>UPI</option>
                    </select>
                    <div id="checkoutError" className="error" role="alert">{error}</div>
                    <button type="submit" id="placeOrderButton" className="gold-button full-button" disabled={busy}>
                        PLACE ORDER
                    </button>
                </form>
            </div>
        </Overlay>
    );
}
