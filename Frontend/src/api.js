
const API_URL = 'http://localhost:5000/api';

export const searchRestaurants = async (query, latitude, longitude) => {
    const response = await fetch(`${API_URL}/mcp/tools/search_restaurants`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
            query,
            latitude,
            longitude
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'Restaurant search failed');
    }

    return data.result.structuredContent.restaurants;;
};
export const searchMenu = async (
    query,
    latitude,
    longitude,
    restaurantIdOfAddedItem
) => {
    const response = await fetch(`${API_URL}/mcp/tools/search_menu`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify({
            query,
            latitude,
            longitude,
            ...(restaurantIdOfAddedItem && {
                restaurantIdOfAddedItem
            })
        })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || 'Menu search failed');
    }
    console.log("Swiggy menu response:", data.result.structuredContent);
    return data.result.structuredContent;
};

export const getCart = async () => {
    const response = await fetch(`${API_URL}/cart`, {
        credentials: "include"
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Failed to fetch cart");
    }

    return data.cart;
};

export const updateCartItem = async (item, delta) => {
    const response = await fetch(`${API_URL}/cart/add`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        credentials: "include",
        body: JSON.stringify({ item, delta })
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Failed to update cart");
    }

    return data.cart;
};

export const clearCart = async () => {
    const response = await fetch(`${API_URL}/cart/clear`, {
        method: "DELETE",
        credentials: "include"
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.error || "Failed to clear cart");
    }

    return data.cart;
};
