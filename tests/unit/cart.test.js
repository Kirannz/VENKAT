import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { addItem, changeQuantity, formatPrice, itemCount, removeItem, subtotal } from "../../frontend/src/cart.js";

const watch = { id: 1, name: "Classic", price: 8999 };
const other = { id: 2, name: "Rose", price: 6299 };

describe("cart helpers", () => {
    it("adds a new item with quantity 1", () => {
        assert.deepEqual(addItem([], watch), [{ ...watch, quantity: 1 }]);
    });

    it("increments quantity when the same item is added again", () => {
        assert.equal(addItem(addItem([], watch), watch)[0].quantity, 2);
    });

    it("does not mutate the original cart", () => {
        const cart = addItem([], watch);
        addItem(cart, watch);
        assert.equal(cart[0].quantity, 1);
    });

    it("removes the item when quantity drops to zero", () => {
        assert.deepEqual(changeQuantity(addItem([], watch), 1, -1), []);
    });

    it("removes a specific item", () => {
        const cart = addItem(addItem([], watch), other);
        assert.deepEqual(removeItem(cart, 1).map(i => i.id), [2]);
    });

    it("counts items and sums the subtotal", () => {
        const cart = changeQuantity(addItem(addItem([], watch), other), 1, 2); // 3 x watch, 1 x other
        assert.equal(itemCount(cart), 4);
        assert.equal(subtotal(cart), 3 * 8999 + 6299);
    });

    it("formats prices in rupees with Indian grouping", () => {
        assert.equal(formatPrice(124999), "₹1,24,999");
    });
});
