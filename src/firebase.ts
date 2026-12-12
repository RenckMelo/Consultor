import { initializeApp } from "firebase/app";
import { 
  getFirestore, 
  collection, 
  getDocs, 
  doc, 
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
  increment,
  arrayUnion,
  writeBatch 
} from "firebase/firestore";
import { getAuth } from "firebase/auth";
import firebaseConfig from "../firebase-applet-config.json";

// Support both local JSON config and Vite environment variables for ease of deployment on GitHub
const meta = import.meta as any;
const env = meta.env || {};

const config = {
  apiKey: (env.VITE_FIREBASE_API_KEY as string) || firebaseConfig.apiKey || "",
  authDomain: (env.VITE_FIREBASE_AUTH_DOMAIN as string) || firebaseConfig.authDomain || "",
  projectId: (env.VITE_FIREBASE_PROJECT_ID as string) || firebaseConfig.projectId || "mock-project",
  storageBucket: (env.VITE_FIREBASE_STORAGE_BUCKET as string) || firebaseConfig.storageBucket || "",
  messagingSenderId: (env.VITE_FIREBASE_MESSAGING_SENDER_ID as string) || firebaseConfig.messagingSenderId || "",
  appId: (env.VITE_FIREBASE_APP_ID as string) || firebaseConfig.appId || "",
  measurementId: (env.VITE_FIREBASE_MEASUREMENT_ID as string) || firebaseConfig.measurementId || "",
};

const app = initializeApp(config);

const databaseId = (env.VITE_FIREBASE_FIRESTORE_DATABASE_ID as string) || firebaseConfig.firestoreDatabaseId || undefined;

// Use custom database ID from the config
export const db = getFirestore(app, databaseId);
export const auth = getAuth(app);

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData?.map(provider => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || []
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function seedInitialClientsIfNeeded(initialClients: any[]) {
  const pathForWrite = "clients";
  try {
    const clientsCol = collection(db, pathForWrite);
    const snapshot = await getDocs(clientsCol);
    if (snapshot.empty) {
      console.log("Seeding initial clients to Firebase Firestore...");
      const batch = writeBatch(db);
      for (const client of initialClients) {
        const docRef = doc(clientsCol, client.id);
        batch.set(docRef, {
          ...client,
          // Guarantee all fields are present
          createdAt: client.createdAt || new Date().toISOString().split("T")[0]
        });
      }
      await batch.commit();
      console.log("Seeding complete!");
    }
  } catch (error) {
    console.error("Error seeding initial clients:", error);
    handleFirestoreError(error, OperationType.WRITE, pathForWrite);
  }
}

// ==========================================
// GLOBAL AI QUOTA SYSTEM
// ==========================================

export const DAILY_FREE_GEMINI_LIMIT = 1500; // Free Gemini API Tier limit

export interface AiQuotaLog {
  timestamp: string;
  feature: string;
  userEmail?: string;
}

export interface AiQuotaData {
  date: string; // YYYY-MM-DD
  usedCount: number;
  dailyLimit: number;
  lastUpdated: string;
  history: AiQuotaLog[];
}

const AI_QUOTA_DOC_PATH = "system/ai_quota";

function getTodayString(): string {
  const now = new Date();
  return now.toISOString().split("T")[0]; // YYYY-MM-DD
}

/**
 * Real-time listener for the global AI quota
 */
export function subscribeAiQuota(onUpdate: (data: AiQuotaData) => void): () => void {
  const quotaDocRef = doc(db, "system", "ai_quota");
  const today = getTodayString();

  return onSnapshot(
    quotaDocRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        const initialData: AiQuotaData = {
          date: today,
          usedCount: 0,
          dailyLimit: DAILY_FREE_GEMINI_LIMIT,
          lastUpdated: new Date().toISOString(),
          history: []
        };
        setDoc(quotaDocRef, initialData).catch(err => {
          console.warn("Failed to initialize AI Quota doc:", err);
        });
        onUpdate(initialData);
      } else {
        const data = snapshot.data() as AiQuotaData;
        // Check if date has rolled over to a new day
        if (data.date !== today) {
          const resetData: AiQuotaData = {
            date: today,
            usedCount: 0,
            dailyLimit: DAILY_FREE_GEMINI_LIMIT,
            lastUpdated: new Date().toISOString(),
            history: []
          };
          setDoc(quotaDocRef, resetData).catch(err => console.warn("Error resetting AI quota for new day:", err));
          onUpdate(resetData);
        } else {
          onUpdate(data);
        }
      }
    },
    (error) => {
      console.error("Error listening to AI Quota in Firestore:", error);
      // Fallback local memory object if offline
      onUpdate({
        date: today,
        usedCount: 0,
        dailyLimit: DAILY_FREE_GEMINI_LIMIT,
        lastUpdated: new Date().toISOString(),
        history: []
      });
    }
  );
}

/**
 * Increments the global usage counter in Firestore whenever an AI feature is invoked
 */
export async function recordAiUsage(featureName: string, userEmail?: string): Promise<void> {
  const quotaDocRef = doc(db, "system", "ai_quota");
  const today = getTodayString();
  const nowStr = new Date().toISOString();

  const newLog: AiQuotaLog = {
    timestamp: nowStr,
    feature: featureName,
    userEmail: userEmail || auth.currentUser?.email || "Consultor Anônimo"
  };

  try {
    const snap = await getDoc(quotaDocRef);
    if (!snap.exists() || snap.data()?.date !== today) {
      // Create new record for today
      await setDoc(quotaDocRef, {
        date: today,
        usedCount: 1,
        dailyLimit: DAILY_FREE_GEMINI_LIMIT,
        lastUpdated: nowStr,
        history: [newLog]
      });
    } else {
      const currentHistory = snap.data()?.history || [];
      const updatedHistory = [newLog, ...currentHistory].slice(0, 15); // keep last 15 calls

      await updateDoc(quotaDocRef, {
        usedCount: increment(1),
        lastUpdated: nowStr,
        history: updatedHistory
      });
    }
  } catch (error) {
    console.warn("Failed to record global AI usage to Firestore:", error);
  }
}

