/**
 * Google Authentication Service
 * Verifies Google ID tokens received from the client using google-auth-library.
 * Validates token signature, audience, expiration, issuer, and email verification status.
 */
const { OAuth2Client } = require('google-auth-library');

let clientInstance = null;

function getClient() {
  if (!clientInstance) {
    const clientId = process.env.GOOGLE_CLIENT_ID;
    clientInstance = new OAuth2Client(clientId);
  }
  return clientInstance;
}

/**
 * Verify a Google ID token.
 * 
 * @param {string} idToken - The JWT credential returned by Google Identity Services
 * @returns {Promise<{googleId: string, email: string, emailVerified: boolean, name: string, picture: string|null}>}
 */
async function verifyGoogleToken(idToken) {
  if (!idToken) {
    throw new Error('Google ID token is required.');
  }

  const clientId = process.env.GOOGLE_CLIENT_ID;
  if (!clientId) {
    throw new Error('GOOGLE_CLIENT_ID is not configured in backend environment.');
  }

  const client = getClient();
  const ticket = await client.verifyIdToken({
    idToken,
    audience: clientId,
  });

  const payload = ticket.getPayload();
  if (!payload) {
    throw new Error('Invalid Google token: empty payload.');
  }

  // Confirm email is verified by Google
  if (!payload.email_verified) {
    throw new Error('Google account email is not verified.');
  }

  return {
    googleId: payload.sub,
    email: payload.email.toLowerCase().trim(),
    emailVerified: Boolean(payload.email_verified),
    name: payload.name || payload.email.split('@')[0],
    picture: payload.picture || null,
  };
}

module.exports = {
  verifyGoogleToken,
};
