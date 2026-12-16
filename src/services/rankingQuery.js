import {
  getFirestore,
  collection,
  query,
  orderBy,
  limit,
  getDocs,
} from "firebase/firestore";
import { getFirebaseApp } from "./firebase";

const CACHE_TTL = 60000;
const cache = new Map();
function getKoreanNow() {
  return new Date(Date.now() + 9 * 60 * 60 * 1000);
}
function getPeriodStart(period) {
  const now = getKoreanNow();
  if (period === "daily") {
    const d = new Date(now);
    d.setUTCHours(0, 0, 0, 0);
    return d;
  }
  if (period === "weekly") {
    const d = new Date(now);
    const day = d.getUTCDay();
    const diff = day === 0 ? 6 : day - 1;
    d.setUTCDate(d.getUTCDate() - diff);
    d.setUTCHours(0, 0, 0, 0);
    return d;
  }
  return new Date(0);
}
function makeKey(params) {
  return JSON.stringify({ period: params.period, limit: params.limit });
}
export async function getRankings({ period = "daily", limit = 10 }) {
  const key = makeKey({ period, limit });
  const now = Date.now();
  if (cache.has(key) && now - cache.get(key).expiresAt < CACHE_TTL) {
    return cache.get(key).promise;
  }
  const db = getFirestore(getFirebaseApp());
  const start = getPeriodStart(period);
  const q = query(
    collection(db, "leaderboards", period, "entries"),
    orderBy("sum", "asc"),
    limit(limit),
  );
  const promise = (async () => {
    const snap = await getDocs(q);
    const items = snap.docs.map((d) => ({
      id: d.id,
      sum: d.data().sum,
      average: d.data().sum / 50,
      createdAt: d.data().createdAt.toMillis(),
    }));
    return { items };
  })().catch((err) => {
    throw err;
  });
  cache.set(key, { promise, expiresAt: now + CACHE_TTL });
  return promise;
}
export function clearCache() {
  cache.clear();
}
