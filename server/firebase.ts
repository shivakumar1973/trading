import { initializeApp, cert, ServiceAccount, getApps } from 'firebase-admin/app';
import { getDatabase, Database } from 'firebase-admin/database';

let db: Database | null = null;

export function initializeFirebase(): Database | null {
  try {
    // Check if Firebase credentials are provided
    const serviceAccountKey = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
    const databaseURL = process.env.FIREBASE_DATABASE_URL;

    if (!serviceAccountKey || !databaseURL) {
      console.warn('Firebase credentials not configured. Running without Firebase persistence.');
      console.warn('Set FIREBASE_SERVICE_ACCOUNT_KEY and FIREBASE_DATABASE_URL environment variables to enable.');
      return null;
    }

    // Initialize Firebase Admin if not already initialized
    if (getApps().length === 0) {
      const serviceAccount: ServiceAccount = JSON.parse(serviceAccountKey);
      
      initializeApp({
        credential: cert(serviceAccount),
        databaseURL: databaseURL,
      });

      console.log('Firebase initialized successfully');
    }

    db = getDatabase();
    return db;
  } catch (error) {
    console.error('Failed to initialize Firebase:', error);
    return null;
  }
}

export function getFirebaseDatabase(): Database | null {
  return db;
}
