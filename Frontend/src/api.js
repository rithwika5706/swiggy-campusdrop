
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
