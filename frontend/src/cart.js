export const DELIVERY_FEE = 99;

export const formatPrice = price => "₹" + price.toLocaleString("en-IN");

export function addItem(cart, product) {
    const existing = cart.find(i => i.id === product.id);
    if (existing) return changeQuantity(cart, product.id, 1);
    return [...cart, { ...product, quantity: 1 }];
}

// Drops the item when its quantity reaches zero.
export function changeQuantity(cart, id, delta) {
    return cart
        .map(i => (i.id === id ? { ...i, quantity: i.quantity + delta } : i))
        .filter(i => i.quantity > 0);
}

export const removeItem = (cart, id) => cart.filter(i => i.id !== id);

export const itemCount = cart => cart.reduce((n, i) => n + i.quantity, 0);

export const subtotal = cart => cart.reduce((sum, i) => sum + i.price * i.quantity, 0);
