export class ApiError extends Error {
    constructor(message, status) {
        super(message);
        this.status = status;
    }
}

async function request(path, { token, body } = {}) {
    const res = await fetch("/api" + path, {
        method: body ? "POST" : "GET",
        headers: {
            ...(body && { "Content-Type": "application/json" }),
            ...(token && { Authorization: "Bearer " + token }),
        },
        body: body && JSON.stringify(body),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new ApiError(data.error || "Something went wrong.", res.status);
    return data;
}

export const api = {
    login: (email, password) => request("/auth/login", { body: { email, password } }),
    register: (name, email, password) => request("/auth/register", { body: { name, email, password } }),
    products: (category, q) => request("/products?" + new URLSearchParams({ category, q })),
    placeOrder: (token, items, customer) => request("/orders", { token, body: { items, customer } }),
};
