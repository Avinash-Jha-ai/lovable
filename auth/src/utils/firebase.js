import jwt from 'jsonwebtoken';
import https from 'https';

// Cache for Google's public certificates to avoid fetching them on every request
let googleCertificates = null;
let certificatesExpiry = 0;

/**
 * Fetches Google's public certificates for verifying Firebase ID tokens.
 * Automatically caches the certificates based on the Cache-Control header.
 */
async function fetchGoogleCertificates() {
    const now = Date.now();
    if (googleCertificates && now < certificatesExpiry) {
        return googleCertificates;
    }

    return new Promise((resolve, reject) => {
        https.get('https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com', (res) => {
            let data = '';
            res.on('data', (chunk) => {
                data += chunk;
            });
            res.on('end', () => {
                try {
                    const cacheControl = res.headers['cache-control'] || '';
                    const maxAgeMatch = cacheControl.match(/max-age=(\d+)/);
                    const maxAge = maxAgeMatch ? parseInt(maxAgeMatch[1], 10) * 1000 : 3600000;
                    
                    googleCertificates = JSON.parse(data);
                    certificatesExpiry = Date.now() + maxAge;
                    resolve(googleCertificates);
                } catch (err) {
                    reject(err);
                }
            });
        }).on('error', (err) => {
            reject(err);
        });
    });
}

/**
 * Verifies a Firebase ID token.
 * 
 * @param {string} idToken The Firebase ID Token sent from the frontend.
 * @param {string} firebaseProjectId The Firebase Project ID (checks "aud" and "iss").
 * @returns {Promise<object>} The decoded and verified token payload.
 */
export async function verifyFirebaseToken(idToken, firebaseProjectId) {
    if (!idToken) {
        throw new Error('No ID token provided');
    }

    if (!firebaseProjectId) {
        throw new Error('Firebase Project ID is not configured on the server');
    }

    // Decode the token first to inspect the header for the Key ID (kid)
    const decodedToken = jwt.decode(idToken, { complete: true });
    if (!decodedToken || !decodedToken.header || !decodedToken.payload) {
        throw new Error('Invalid token format');
    }

    const kid = decodedToken.header.kid;
    const certs = await fetchGoogleCertificates();
    const certificate = certs[kid];

    if (!certificate) {
        throw new Error('Invalid key ID - certificate not found');
    }

    // Verify token signature and validate core claims (aud, iss, exp, alg)
    const verifiedPayload = jwt.verify(idToken, certificate, {
        algorithms: ['RS256'],
        audience: firebaseProjectId,
        issuer: `https://securetoken.google.com/${firebaseProjectId}`
    });

    return verifiedPayload;
}
