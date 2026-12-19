
import crypto from 'node:crypto';

const REDIRECT_URI =
    process.env.SWIGGY_REDIRECT_URI ||
    'http://localhost:5000/api/mcp/callback';

export function createSwiggyOAuthProvider(session) {
    session.mcpOAuth ??= {};

    const data = session.mcpOAuth;

    return {
        get redirectUrl() {
            return REDIRECT_URI;
        },

        get clientMetadata() {
            return {
                client_name: 'Campus Drops',
                redirect_uris: [REDIRECT_URI],
                grant_types: ['authorization_code', 'refresh_token'],
                response_types: ['code'],
                token_endpoint_auth_method: 'none',
                scope: 'mcp:tools mcp:resources mcp:prompts'
            };
        },

        state() {
            data.state ??= crypto.randomBytes(32).toString('hex');
            return data.state;
        },

        clientInformation() {
            return data.clientInformation;
        },

        saveClientInformation(clientInformation) {
            data.clientInformation = clientInformation;
        },

        tokens() {
            return data.tokens;
        },

        saveTokens(tokens) {
            data.tokens = tokens;
        },

        saveCodeVerifier(codeVerifier) {
            data.codeVerifier = codeVerifier;
        },

        codeVerifier() {
            return data.codeVerifier;
        },

        redirectToAuthorization(authorizationUrl) {
            data.authorizationUrl = authorizationUrl.toString();
        }
    };
}
