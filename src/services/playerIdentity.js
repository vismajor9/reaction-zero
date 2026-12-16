import {
  getFirestore,
  doc,
  writeBatch,
  serverTimestamp,
  getDocFromServer,
} from "firebase/firestore";
import {
  getFirebaseApp,
  signInAnonymouslyOnce,
  getCurrentUserUid,
} from "./firebase";

let ensurePromise = null;

function isValidUUID(str) {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(
    str,
  );
}

function assertCurrentUser(uid) {
  if (getCurrentUserUid() !== uid) {
    throw new Error("인증 사용자 변경");
  }
}

export function ensurePlayerIdentity() {
  if (ensurePromise) return ensurePromise;
  ensurePromise = (async () => {
    const user = await signInAnonymouslyOnce();
    const uid = user.uid;
    assertCurrentUser(uid);
    const db = getFirestore(getFirebaseApp());
    const userRef = doc(db, "users", uid);
    const userSnap = await getDocFromServer(userRef);
    let publicId = null;
    if (userSnap.exists()) {
      const data = userSnap.data();
      if (
        data &&
        typeof data.publicId === "string" &&
        isValidUUID(data.publicId)
      ) {
        publicId = data.publicId;
      } else {
        throw new Error("유효하지 않은 publicId 존재");
      }
    }
    if (!publicId) {
      const candidateId = crypto.randomUUID().toLowerCase();
      const batch = writeBatch(db);
      batch.set(userRef, {
        publicId: candidateId,
        createdAt: serverTimestamp(),
      });
      batch.set(doc(db, "playerIds", candidateId), { uid });
      try {
        await batch.commit();
        publicId = candidateId;
      } catch (e) {
        const retrySnap = await getDocFromServer(userRef);
        if (retrySnap.exists()) {
          const data = retrySnap.data();
          if (
            data &&
            typeof data.publicId === "string" &&
            isValidUUID(data.publicId)
          ) {
            publicId = data.publicId;
          }
        }
        if (!publicId) {
          throw e;
        }
      }
    }
    assertCurrentUser(uid);
    return { publicId };
  })().finally(() => {
    ensurePromise = null;
  });
  return ensurePromise;
}
