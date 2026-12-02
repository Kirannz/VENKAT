export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

async function request(path, { body } = {}) {
    const res = await fetch("/api" + path, {
        method: body ? "POST" : "GET",
        headers: body ? { "Content-Type": "application/json" } : {},
        body: body && JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(data.error || "Something went wrong.", res.status);
    return data;
}

export const api = {
    products: (category, q) => request("/products?" + new URLSearchParams({ category, q })),
    placeOrder: (items, customer) => request("/orders", { body: { items, customer } }),
};
