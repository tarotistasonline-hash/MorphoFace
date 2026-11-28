import {
  doc,
  increment,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  auth,
  db,
  handleFirestoreError,
  isVerifiedCreatorUser,
  OperationType,
} from '../firebase';

export interface CountersData {
  visitorCount: number;
  creatorVisitsCount: number;
  sharesCount: number;
  creatorActionsCount: number;
}

const STATS_COLLECTION = 'stats';
const COUNTERS_DOC_ID = 'counters';
const COUNTERS_PATH = `${STATS_COLLECTION}/${COUNTERS_DOC_ID}`;
const VISIT_SESSIONS_COLLECTION = 'visit_sessions';

const inflightVisitPromises = new Map<string, Promise<CountersData | null>>();

function sanitizeSessionId(rawId: string): string {
  const cleaned = rawId.replace(/[^a-zA-Z0-9_\-]/g, '').slice(0, 64);
  if (cleaned.length >= 12) return cleaned;
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function normalizeCounters(data: Record<string, unknown> | undefined): CountersData {
  return {
    visitorCount: typeof data?.visitorCount === 'number' && data.visitorCount >= 0 ? data.visitorCount : 0,
    creatorVisitsCount:
      typeof data?.creatorVisitsCount === 'number' && data.creatorVisitsCount >= 0 ? data.creatorVisitsCount : 0,
    sharesCount: typeof data?.sharesCount === 'number' && data.sharesCount >= 0 ? data.sharesCount : 0,
    creatorActionsCount:
      typeof data?.creatorActionsCount === 'number' && data.creatorActionsCount >= 0 ? data.creatorActionsCount : 0,
  };
}

export function subscribeToCounters(onData: (data: CountersData) => void): Unsubscribe {
  const countersRef = doc(db, STATS_COLLECTION, COUNTERS_DOC_ID);
  return onSnapshot(
    countersRef,
    (snapshot) => {
      if (snapshot.exists()) {
        onData(normalizeCounters(snapshot.data() as Record<string, unknown>));
      } else {
        onData({
          visitorCount: 0,
          creatorVisitsCount: 0,
          sharesCount: 0,
          creatorActionsCount: 0,
        });
      }
    },
    (error) => {
      handleFirestoreError(error, OperationType.GET, COUNTERS_PATH);
    }
  );
}

export async function recordVisitInFirestore(
  rawSessionId: string,
  isCreator: boolean
): Promise<CountersData | null> {
  const sessionId = sanitizeSessionId(rawSessionId);
  const existingPromise = inflightVisitPromises.get(sessionId);
  if (existingPromise) {
    return existingPromise;
  }

  const isDevHost =
    typeof window !== 'undefined' &&
    (window.location.hostname || '').startsWith('ais-dev-');
  const excludedAsCreator = Boolean(isCreator) || isDevHost;

  // Creator visits are protected by Firestore rules requiring verified creator Google Auth.
  // If in creator mode without Google sign-in, skip writing so public visitorCount is untouched.
  if (excludedAsCreator && !isVerifiedCreatorUser(auth.currentUser)) {
    return null;
  }

  const countersRef = doc(db, STATS_COLLECTION, COUNTERS_DOC_ID);
  const sessionPath = `${VISIT_SESSIONS_COLLECTION}/${sessionId}`;
  const sessionRef = doc(db, VISIT_SESSIONS_COLLECTION, sessionId);

  const run = (async (): Promise<CountersData | null> => {
    try {
      return await runTransaction(db, async (transaction) => {
        const [countersSnap, sessionSnap] = await Promise.all([
          transaction.get(countersRef),
          transaction.get(sessionRef),
        ]);

        const current = countersSnap.exists()
          ? normalizeCounters(countersSnap.data() as Record<string, unknown>)
          : {
              visitorCount: 0,
              creatorVisitsCount: 0,
              sharesCount: 0,
              creatorActionsCount: 0,
            };

        if (sessionSnap.exists()) {
          return current;
        }

        transaction.set(sessionRef, {
          isCreator: excludedAsCreator,
          createdAt: serverTimestamp(),
        });

        if (!countersSnap.exists()) {
          const initialPayload = {
            visitorCount: excludedAsCreator ? 0 : 1,
            creatorVisitsCount: excludedAsCreator ? 1 : 0,
            sharesCount: 0,
            creatorActionsCount: 0,
            updatedAt: serverTimestamp(),
          };
          transaction.set(countersRef, initialPayload);
          return {
            visitorCount: initialPayload.visitorCount,
            creatorVisitsCount: initialPayload.creatorVisitsCount,
            sharesCount: 0,
            creatorActionsCount: 0,
          };
        }

        if (excludedAsCreator) {
          transaction.update(countersRef, {
            creatorVisitsCount: increment(1),
            updatedAt: serverTimestamp(),
          });
          return {
            ...current,
            creatorVisitsCount: current.creatorVisitsCount + 1,
          };
        } else {
          transaction.update(countersRef, {
            visitorCount: increment(1),
            updatedAt: serverTimestamp(),
          });
          return {
            ...current,
            visitorCount: current.visitorCount + 1,
          };
        }
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `${COUNTERS_PATH} & ${sessionPath}`);
    } finally {
      inflightVisitPromises.delete(sessionId);
    }
  })();

  inflightVisitPromises.set(sessionId, run);
  return run;
}

export async function incrementShareInFirestore(isCreator: boolean): Promise<CountersData | null> {
  const excludedAsCreator = Boolean(isCreator);
  if (excludedAsCreator && !isVerifiedCreatorUser(auth.currentUser)) {
    return null;
  }

  const countersRef = doc(db, STATS_COLLECTION, COUNTERS_DOC_ID);

  try {
    return await runTransaction(db, async (transaction) => {
      const countersSnap = await transaction.get(countersRef);

      if (!countersSnap.exists()) {
        const initialPayload = {
          visitorCount: 0,
          creatorVisitsCount: 0,
          sharesCount: excludedAsCreator ? 0 : 1,
          creatorActionsCount: excludedAsCreator ? 1 : 0,
          updatedAt: serverTimestamp(),
        };
        transaction.set(countersRef, initialPayload);
        return {
          visitorCount: 0,
          creatorVisitsCount: 0,
          sharesCount: initialPayload.sharesCount,
          creatorActionsCount: initialPayload.creatorActionsCount,
        };
      }

      const current = normalizeCounters(countersSnap.data() as Record<string, unknown>);
      if (excludedAsCreator) {
        transaction.update(countersRef, {
          creatorActionsCount: increment(1),
          updatedAt: serverTimestamp(),
        });
        return {
          ...current,
          creatorActionsCount: current.creatorActionsCount + 1,
        };
      } else {
        transaction.update(countersRef, {
          sharesCount: increment(1),
          updatedAt: serverTimestamp(),
        });
        return {
          ...current,
          sharesCount: current.sharesCount + 1,
        };
      }
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, COUNTERS_PATH);
  }
}

export async function excludeSessionInFirestore(rawSessionId: string): Promise<CountersData | null> {
  if (!isVerifiedCreatorUser(auth.currentUser)) {
    return null;
  }

  const sessionId = sanitizeSessionId(rawSessionId);
  const countersRef = doc(db, STATS_COLLECTION, COUNTERS_DOC_ID);
  const sessionPath = `${VISIT_SESSIONS_COLLECTION}/${sessionId}`;
  const sessionRef = doc(db, VISIT_SESSIONS_COLLECTION, sessionId);

  try {
    return await runTransaction(db, async (transaction) => {
      const [countersSnap, sessionSnap] = await Promise.all([
        transaction.get(countersRef),
        transaction.get(sessionRef),
      ]);

      if (!countersSnap.exists() || !sessionSnap.exists()) {
        return null;
      }

      const sessionData = sessionSnap.data() as Record<string, unknown>;
      const current = normalizeCounters(countersSnap.data() as Record<string, unknown>);

      if (sessionData.isCreator === false && current.visitorCount >= 1) {
        transaction.update(sessionRef, { isCreator: true });
        transaction.update(countersRef, {
          visitorCount: increment(-1),
          creatorVisitsCount: increment(1),
          updatedAt: serverTimestamp(),
        });
        return {
          ...current,
          visitorCount: current.visitorCount - 1,
          creatorVisitsCount: current.creatorVisitsCount + 1,
        };
      }

      return current;
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `${COUNTERS_PATH} & ${sessionPath}`);
  }
}
