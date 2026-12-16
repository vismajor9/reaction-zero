import { getFirebaseApp } from "../services/firebase";
import React, { useState, useCallback } from "react";
import "./ResultPanel.css";
import Emblem from "./Emblem";
import { usePlayerProfile } from "../hooks/usePlayerProfile";
import { submitRanking } from "../services/rankingService";
export default function ResultPanel({
  records,
  average,
  best,
  worst,
  falseStarts,
  personalBest,
  profile,
  onReset,
  onViewRanking,
  onEditProfile,
}) {
  const { displayName } = usePlayerProfile();
  const hasFirebase = (() => {
    try {
      getFirebaseApp();
      return true;
    } catch (e) {
      return false;
    }
  })();
  const [submitting, setSubmitting] = useState(false),
    [submitStatus, setSubmitStatus] = useState(null),
    [errorMessage, setErrorMessage] = useState("");
  const handleRegister = useCallback(() => {
    if (!profile) {
      onEditProfile();
      return;
    }
    if (!hasFirebase) {
      setSubmitStatus("error");
      setErrorMessage("랭킹 서비스는 아직 준비 중입니다.");
      return;
    }
    setSubmitting(true);
    setSubmitStatus(null);
    submitRanking({
      records,
      regionCode: profile.regionCode,
      animalId: profile.animalId ?? 0,
      colorId: profile.colorId ?? 0,
    })
      .then(() => setSubmitStatus("success"))
      .catch((err) => {
        setSubmitStatus("error");
        setErrorMessage(err.message || "등록 실패");
      })
      .finally(() => setSubmitting(false));
  }, [profile, records, onEditProfile]);
  const handleReset = () => onReset(),
    handleViewRanking = () => onViewRanking();
  const isNewRecord = personalBest !== null && average < personalBest;
  const max = Math.max(...records),
    min = Math.min(...records),
    range = max - min || 1;
  const barHeight = (v) => Math.round(((max - v) / range) * 80) + 20;
  return (
    <section className="result-panel">
      <div className="result-header">
        <button
          type="button"
          className="result-btn reset"
          onClick={handleReset}
        >
          다시 도전
        </button>
        <button
          type="button"
          className="result-btn view"
          onClick={handleViewRanking}
        >
          랭킹 보기
        </button>
        {!profile && (
          <button
            type="button"
            className="result-btn edit"
            onClick={onEditProfile}
          >
            프로필 설정
          </button>
        )}
      </div>
      <div className="result-main">
        <div className="result-badge">{isNewRecord && "신기록"}</div>
        <div className="result-average">{average.toFixed(1)}ms</div>
        <div className="result-details">
          <div className="result-emblem">
            <Emblem
              animalId={profile?.animalId ?? 0}
              colorId={profile?.colorId ?? 0}
              size={64}
            />
            <span className="result-region">
              {profile ? displayName || "지역 미선택" : "프로필 설정"}
            </span>
          </div>
          <div className="result-stats">
            <div>최고: {best}ms</div>
            <div>최저: {worst}ms</div>
            <div>부정출발: {falseStarts}</div>
          </div>
        </div>
        <svg className="result-graph" viewBox="0 0 100 100">
          {records.map((v, i) => (
            <rect
              key={i}
              x={i * 18}
              y={0}
              width={16}
              height={barHeight(v)}
              fill={v === min ? "var(--color-primary)" : "var(--color-muted)"}
            />
          ))}
        </svg>
      </div>
      {hasFirebase && (
        <div className="result-actions">
          <button
            type="button"
            className={`result-btn register ${submitting ? "disabled" : ""}`}
            onClick={handleRegister}
            disabled={submitting}
          >
            {submitting ? "등록 중..." : "전국 랭킹 등록"}
          </button>
          {submitStatus === "error" && (
            <div className="result-error">
              {errorMessage}
              <button
                type="button"
                className="result-btn retry"
                onClick={handleRegister}
              >
                재시도
              </button>
            </div>
          )}
          {submitStatus === "success" && (
            <div className="result-success">등록 완료!</div>
          )}
        </div>
      )}
    </section>
  );
}
