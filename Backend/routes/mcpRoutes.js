
import express from 'express';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { createSwiggyOAuthProvider } from '../config/mcp.js';

const router = express.Router();

const SWIGGY_FOOD_URL = 'https://mcp.swiggy.com/food';

function createMCPConnection(provider) {
    const transport = new StreamableHTTPClientTransport(
        new URL(SWIGGY_FOOD_URL),
        { authProvider: provider }
    );

    const client = new Client({
        name: 'campus-drops',
        version: '1.0.0'
    });

    return { client, transport };
}

// Step 1: Start Swiggy authorization
router.get('/connect', async (req, res) => {
    try {
        const provider = createSwiggyOAuthProvider(req.session);
        const { client, transport } = createMCPConnection(provider);

        await client.connect(transport);

        const { tools } = await client.listTools();

        req.session.mcpOAuth.tools = tools;

        res.json({
            message: 'Connected to Swiggy Food MCP.',
            tools
        });

    } catch (error) {
        const authorizationUrl = req.session.mcpOAuth?.authorizationUrl;

        if (authorizationUrl) {
            return res.redirect(authorizationUrl);
        }

        console.error('MCP connection error:', error);
        res.status(500).json({ error: error.message });
    }
});

// Step 2: Handle OAuth callback
router.get('/callback', async (req, res) => {
    try {
        const { code, state, error } = req.query;

        if (error) {
            return res.status(400).send(`Authorization failed: ${error}`);
        }

        if (!code || typeof code !== 'string') {
            return res.status(400).send('Authorization code missing.');
        }

        const provider = createSwiggyOAuthProvider(req.session);

        if (!state || state !== req.session.mcpOAuth?.state) {
            return res.status(400).send('Invalid OAuth state.');
        }

        // Exchange authorization code for tokens
        const authTransport = new StreamableHTTPClientTransport(
            new URL(SWIGGY_FOOD_URL),
            { authProvider: provider }
        );

        await authTransport.finishAuth(code);

        // Connect using a fresh transport
        const { client, transport } = createMCPConnection(provider);

        await client.connect(transport);

        const { tools } = await client.listTools();

        req.session.mcpOAuth.tools = tools;
        req.session.mcpOAuth.authorizationUrl = null;

        res.json({
            message: 'Successfully connected to Swiggy Food MCP.',
            toolCount: tools.length,
            tools
        });

    } catch (error) {
        console.error('OAuth callback error:', error);
        res.status(500).json({
            error: 'Failed to complete Swiggy MCP connection.',
            details: error.message
        });
    }
});


// Only these read-only tools are permitted
const ALLOWED_TOOLS = [
    'search_restaurants',
    'search_menu'
];

router.post('/tools/:toolName', async (req, res) => {
    const { toolName } = req.params;
    const input = req.body;

    // 1. Reject every tool outside the allowlist
    if (!ALLOWED_TOOLS.includes(toolName)) {
        return res.status(403).json({
            error: 'This MCP tool is not permitted.'
        });
    }

    // 2. Check authentication
    if (!req.session.mcpOAuth?.tokens) {
        return res.status(401).json({
            error: 'Connect your Swiggy account first.'
        });
    }

    // 3. Validate request arguments
    if (!input || typeof input.query !== 'string' ||
        !input.query.trim() || input.query.length > 256) {
        return res.status(400).json({
            error: 'A valid search query is required.'
        });
    }

    const { latitude, longitude } = input;

    if (
        typeof latitude !== 'number' ||
        typeof longitude !== 'number' ||
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 || latitude > 90 ||
        longitude < -180 || longitude > 180
    ) {
        return res.status(400).json({
            error: 'Valid latitude and longitude are required.'
        });
    }

    // 4. Construct only approved arguments
    const args = {
        query: input.query.trim(),
        latitude,
        longitude
    };

    if (toolName === 'search_restaurants') {
        if (input.offset !== undefined) {
            if (!Number.isInteger(input.offset) ||
                input.offset < 0 || input.offset > 10000) {
                return res.status(400).json({
                    error: 'Invalid offset.'
                });
            }
            args.offset = input.offset;
        }
    }

    if (toolName === 'search_menu') {
        if (input.vegFilter !== undefined) {
            if (![0, 1].includes(input.vegFilter)) {
                return res.status(400).json({
                    error: 'Invalid vegFilter.'
                });
            }
            args.vegFilter = input.vegFilter;
        }

        if (input.restaurantIdOfAddedItem !== undefined) {
            if (typeof input.restaurantIdOfAddedItem !== 'string') {
                return res.status(400).json({
                    error: 'Invalid restaurant ID.'
                });
            }
            args.restaurantIdOfAddedItem =
                input.restaurantIdOfAddedItem;
        }

        if (input.offset !== undefined) {
            if (!Number.isInteger(input.offset) ||
                input.offset < 0 || input.offset > 10000) {
                return res.status(400).json({
                    error: 'Invalid offset.'
                });
            }
            args.offset = input.offset;
        }
    }

    let client;

    try {
        const provider = createSwiggyOAuthProvider(req.session);
        const connection = createMCPConnection(provider);

        client = connection.client;

        await client.connect(connection.transport);

        const result = await client.callTool({
            name: toolName,
            arguments: args
        });

        return res.json({
            success: !result.isError,
            tool: toolName,
            result
        });

    } catch (error) {
        console.error('MCP tool error:', error.message);
        console.error("MCP tool error:", error);
console.error("Error cause:", error.cause);
console.error("Error stack:", error.stack);
        return res.status(502).json({
            error: 'Unable to fetch data from Swiggy MCP.'
        });

    } finally {
        if (client) {
            try {
                await client.close();
            } catch (error) {
                console.error('MCP close error:', error.message);
            }
        }
    }
});


export default router;
