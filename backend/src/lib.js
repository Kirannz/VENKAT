export const DELIVERY_FEE = 99;
export const PAYMENT_METHODS = ["Cash on Delivery", "Credit / Debit Card", "UPI"];

export function filterProducts(products, { category, q } = {}) {
    const term = (q || "").trim().toLowerCase();
    return products.filter(p =>
        (!category || category === "all" || p.category === category) &&
        (!term || [p.name, p.brand, p.category].some(f => f.toLowerCase().includes(term)))
    );
}

// Each validator returns an error message, or null when the input is valid.

export function validateCustomer(c = {}) {
    if (!c.name?.trim()) return "Please enter your full name.";
    if (!/^[0-9]{10}$/.test(c.phone || "")) return "Please enter a valid 10-digit phone number.";
    if (!c.address?.trim()) return "Please enter your delivery address.";
    if (!c.city?.trim()) return "Please enter your city.";
    if (!/^[0-9]{6}$/.test(c.pincode || "")) return "Please enter a valid 6-digit pincode.";
    if (!PAYMENT_METHODS.includes(c.payment)) return "Please select a payment method.";
    return null;
}

// Prices always come from the catalog, never from the client.
export function priceOrder(items, products) {
    if (!Array.isArray(items) || items.length === 0) return { error: "Cart is empty." };
    const lines = [];
    for (const { id, quantity } of items) {
        const product = products.find(p => p.id === id);
        if (!product) return { error: `Unknown product ${id}.` };
        if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return { error: "Invalid quantity." };
        lines.push({ id, name: product.name, price: product.price, quantity });
    }
    const subtotal = lines.reduce((sum, l) => sum + l.price * l.quantity, 0);
    return { lines, subtotal, delivery: DELIVERY_FEE, total: subtotal + DELIVERY_FEE };
}
