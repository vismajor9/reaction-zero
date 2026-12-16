import {
  getFirestore,
  doc,
  runTransaction,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { getFirebaseApp, getCurrentUserUid } from "./firebase";
import { ensurePlayerIdentity } from "./playerIdentity";
const baseNow = Date.now(),
  koreanNow = new Date(baseNow + 9 * 60 * 60 * 1000);
const dailyStart = new Date(
  Date.UTC(
    koreanNow.getUTCFullYear(),
    koreanNow.getUTCMonth(),
    koreanNow.getUTCDate(),
  ),
);
const day = koreanNow.getUTCDay(),
  diff = day === 0 ? 6 : day - 1;
const weeklyStart = new Date(
  Date.UTC(
    koreanNow.getUTCFullYear(),
    koreanNow.getUTCMonth(),
    koreanNow.getUTCDate() - diff,
  ),
);
const ALL_TIME_START = new Date(0);
function assertCurrentUser(uid) {
  if (getCurrentUserUid() !== uid) throw new Error("인증 사용자 변경");
}
function validateRecords(records) {
  if (!Array.isArray(records) || records.length !== 5)
    throw new Error("기록은 정확히 5개여야 합니다");
  const ints = records.map((r) => {
    if (typeof r !== "number" || !Number.isFinite(r) || r <= 0)
      throw new Error("기록 값은 유한한 양수 숫자여야 합니다");
    const v = Math.round(r * 10);
    if (!Number.isSafeInteger(v) || v <= 0)
      throw new Error("변환된 기록은 안전한 양의 정수가 아닙니다");
    return v;
  });
  return ints;
}
export async function submitRanking({
  records,
  regionCode,
  animalId,
  colorId,
}) {
  const identity = await ensurePlayerIdentity(),
    { publicId } = identity,
    uid = getCurrentUserUid();
  if (!uid) throw new Error("인증 사용자가 없습니다");
  assertCurrentUser(uid);
  const intRecords = validateRecords(records),
    sum = intRecords.reduce((a, b) => a + b, 0);
  if (!Number.isSafeInteger(sum))
    throw new Error("합계가 안전한 정수가 아닙니다");
  if (typeof regionCode !== "string" || !/^\d{10}$/.test(regionCode))
    throw new Error("지역코드는 10자리 숫자 문자열이어야 합니다");
  const provinceCode = regionCode.slice(0, 2);
  if (!Number.isInteger(animalId) || animalId < 0 || animalId > 31)
    throw new Error("animalId는 0~31 정수여야 합니다");
  if (!Number.isInteger(colorId) || colorId < 0 || colorId > 11)
    throw new Error("colorId는 0~11 정수여야 합니다");
  const db = getFirestore(getFirebaseApp()),
    periodRefs = {
      daily: doc(db, "leaderboards", "daily", "entries", publicId),
      weekly: doc(db, "leaderboards", "weekly", "entries", publicId),
      allTime: doc(db, "leaderboards", "allTime", "entries", publicId),
    };
  const periodStarts = {
      daily: dailyStart,
      weekly: weeklyStart,
      allTime: ALL_TIME_START,
    },
    results = {};
  const output = await runTransaction(db, async (transaction) => {
    assertCurrentUser(uid);
    const snaps = {};
    for (const key of Object.keys(periodRefs))
      snaps[key] = await transaction.get(periodRefs[key]);
    for (const key of Object.keys(periodRefs)) {
      const existing = snaps[key],
        currentStart = periodStarts[key];
      if (!existing.exists()) {
        transaction.set(periodRefs[key], {
          provinceCode,
          regionCode,
          animalId,
          colorId,
          records: intRecords,
          sum,
          periodStart: Timestamp.fromDate(currentStart),
          createdAt: serverTimestamp(),
        });
        results[key] = "created";
      } else {
        const data = existing.data();
        if (!data) throw new Error(`${key} 문서의 데이터가 없음`);
        const existingStart = data.periodStart.toMillis(),
          currentMillis = currentStart.getTime();
        if (existingStart < currentMillis) {
          transaction.set(periodRefs[key], {
            provinceCode,
            regionCode,
            animalId,
            colorId,
            records: intRecords,
            sum,
            periodStart: Timestamp.fromDate(currentStart),
            createdAt: serverTimestamp(),
          });
          results[key] = "created";
        } else if (existingStart === currentMillis) {
          if (sum < data.sum) {
            transaction.set(periodRefs[key], {
              provinceCode: data.provinceCode,
              regionCode: data.regionCode,
              animalId: data.animalId,
              colorId: data.colorId,
              records: intRecords,
              sum,
              periodStart: data.periodStart,
              createdAt: serverTimestamp(),
            });
            results[key] = "improved";
          } else results[key] = "unchanged";
        } else throw new Error(`${key} 기간이 현재보다 앞서 있습니다`);
      }
    }
    return { results, sum };
  })
    .then(() => {
      assertCurrentUser(uid);
      return { success: true, results, sum };
    })
    .catch((err) => {
      throw err;
    });
}
