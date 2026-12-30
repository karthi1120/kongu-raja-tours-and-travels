import { OAuth2Client } from 'google-auth-library';

let cachedClient = null;
let cachedClientId = '';

function getOAuthClient(clientId) {
  if (!cachedClient || cachedClientId !== clientId) {
    cachedClient = new OAuth2Client(clientId);
    cachedClientId = clientId;
  }
  return cachedClient;
}

/**
 * Verifies a Google Identity Services ID token against the configured OAuth Client ID.
 * Rejects unverified emails or mismatched audiences.
 */
export async function verifyGoogleIdToken(credential, clientId) {
  if (!clientId) {
    const err = new Error('Google Sign-In is not configured on the server.');
    err.statusCode = 503;
    throw err;
  }
  if (!credential || typeof credential !== 'string') {
    const err = new Error('Google credential token is required.');
    err.statusCode = 400;
    throw err;
  }

  let payload;
  try {
    const client = getOAuthClient(clientId);
    const ticket = await client.verifyIdToken({
      idToken: credential,
      audience: clientId,
    });
    payload = ticket.getPayload();
  } catch {
    const err = new Error('Invalid or expired Google sign-in token. Please try again.');
    err.statusCode = 401;
    throw err;
  }

  if (!payload || !payload.sub || !payload.email) {
    const err = new Error('Google account email information is missing.');
    err.statusCode = 401;
    throw err;
  }

  if (!payload.email_verified) {
    const err = new Error('Your Google account email must be verified before signing in.');
    err.statusCode = 403;
    throw err;
  }

  return {
    sub: payload.sub,
    email: payload.email.trim().toLowerCase(),
    name: typeof payload.name === 'string' ? payload.name.trim() : '',
    picture: typeof payload.picture === 'string' ? payload.picture.trim() : '',
  };
}
