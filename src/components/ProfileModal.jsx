import React, { useState, useEffect, useCallback, useRef } from 'react';
import './ProfileModal.css';
import RegionSelector, { loadRegions } from './RegionSelector';
import Emblem from './Emblem';
import colors from '../assets/emblems/colors';
import { loadEmblems } from '../assets/emblems/emblemsData';
function CheckMark({ className }) {
  return (
    <svg viewBox="0 0 12 12" width="10" height="10" className={className}>
      <path
        d="M4 10 L5.5 6.5 L8 10"
        stroke="currentColor"
        strokeWidth="2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}
export default function ProfileModal({
  initialProfile,
  onSave,
  onClose,
  onGuest,
}) {
  const [animalId, setAnimalId] = useState(initialProfile?.animalId ?? 0);
  const [colorId, setColorId] = useState(initialProfile?.colorId ?? 0);
  const [regionCode, setRegionCode] = useState(
    initialProfile?.regionCode ?? null,
  );
  const [regionList, setRegionList] = useState([]);
  const [regionName, setRegionName] = useState(
    initialProfile?.regionName ?? '',
  );
  const [emblemList, setEmblemList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [saveError, setSaveError] = useState(null);
  const [saving, setSaving] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const requestIdRef = useRef(0);
  const mountedRef = useRef(true);
  useEffect(() => {
    const handler = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, []);
  useEffect(() => {
    if (!mountedRef.current) return;
    setLoading(true);
    setError(null);
    const currentId = ++requestIdRef.current;
    Promise.all([
      loadRegions()
        .then((res) => {
          if (currentId !== requestIdRef.current) return;
          setRegionList(res.list);
          const item = res.list.find((i) => i.id === regionCode);
          setRegionName(item?.name || '');
        })
        .catch((err) => {
          if (currentId !== requestIdRef.current) return;
          setError(err.message);
        }),
      loadEmblems()
        .then((res) => {
          if (currentId !== requestIdRef.current) return;
          setEmblemList(res.emblems);
        })
        .catch((err) => {
          if (currentId !== requestIdRef.current) return;
          setError(err.message);
        }),
    ]).then(() => {
      if (currentId !== requestIdRef.current) return;
      setLoading(false);
    });
    return () => {};
  }, [retryCount]);
  useEffect(() => {
    if (!regionList || !regionCode) {
      setRegionName('');
      return;
    }
    const item = regionList.find((i) => i.id === regionCode);
    setRegionName(item?.name || '');
  }, [regionList, regionCode]);
  useEffect(() => {
    if (initialProfile) {
      setAnimalId(initialProfile.animalId ?? 0);
      setColorId(initialProfile.colorId ?? 0);
      setRegionCode(initialProfile.regionCode ?? null);
      setRegionName(initialProfile.regionName || '');
    }
  }, [initialProfile]);
  const handleSave = useCallback(async () => {
    if (!regionCode) return;
    setSaving(true);
    setSaveError(null);
    try {
      await onSave({ countryCode: 'KR', regionCode, animalId, colorId });
    } catch (e) {
      setSaveError('저장에 실패했습니다. 다시 시도해 주세요.');
    } finally {
      setSaving(false);
    }
  }, [regionCode, animalId, colorId, onSave]);
  const handleAnimalSelect = (id) => setAnimalId(id);
  const handleColorSelect = (id) => setColorId(id);
  const handleClose = () => onClose();
  const handleGuest = () => onGuest();
  const canSave = !!regionCode && !saving;
  const animalItems = emblemList.map((item) => (
    <button
      key={item.id}
      type="button"
      className={`animal-item ${animalId === item.id ? 'active' : ''}`}
      aria-pressed={animalId === item.id}
      aria-label={`동물 엠블럼: ${item.name}`}
      onClick={() => handleAnimalSelect(item.id)}
    >
      <Emblem animalId={item.id} colorId={colorId} size={32} />
      {animalId === item.id && <CheckMark className="check" />}
    </button>
  ));
  const colorItems = colors.map((col, idx) => (
    <button
      key={idx}
      type="button"
      className={`color-item ${colorId === idx ? 'active' : ''}`}
      aria-pressed={colorId === idx}
      aria-label={`색상 ${idx}`}
      onClick={() => handleColorSelect(idx)}
      style={{ backgroundColor: col }}
    >
      {colorId === idx && <CheckMark className="check" />}
    </button>
  ));
  return (
    <div className="profile-modal-backdrop" role="dialog" aria-modal="true">
      <div className="profile-modal">
        <div className="profile-header">
          <span className="modal-title">REACTION ZERO 프로필 설정</span>
          <button
            type="button"
            className="modal-close"
            onClick={handleClose}
            aria-label="닫기"
          >
            ×
          </button>
        </div>
        {loading ? (
          <div className="modal-loading">
            <span>프로필 정보를 불러오는 중...</span>
          </div>
        ) : error ? (
          <div className="modal-error">
            <span>{error}</span>
            <button
              type="button"
              className="retry-btn"
              onClick={() => setRetryCount((c) => c + 1)}
            >
              재시도
            </button>
          </div>
        ) : (
          <>
            <div className="profile-preview">
              <Emblem
                animalId={animalId}
                colorId={colorId}
                size={80}
                className="preview-emblem"
              />
              <div className="preview-region">
                {regionName || '지역 미선택'}
              </div>
            </div>
            <div className="profile-content">
              <div className="profile-section">
                <h3 className="section-title">지역 선택</h3>
                <RegionSelector value={regionCode} onChange={setRegionCode} />
              </div>
              <div className="profile-section">
                <h3 className="section-title">동물 엠블럼 (32종)</h3>
                <div className="animal-grid" aria-live="polite">
                  {animalItems}
                </div>
              </div>
              <div className="profile-section">
                <h3 className="section-title">색상 팔레트 (12종)</h3>
                <div className="color-palette">{colorItems}</div>
              </div>
            </div>
            <div className="profile-footer">
              <button
                type="button"
                className="footer-btn guest"
                onClick={handleGuest}
                disabled={saving}
              >
                게스트로 시작
              </button>
              <button
                type="button"
                className={`footer-btn save ${canSave ? '' : 'disabled'}`}
                onClick={handleSave}
                disabled={!canSave || saving}
              >
                {saving ? '저장 중...' : '저장하기'}
              </button>
            </div>
          </>
        )}
        {saveError && <div className="save-error">{saveError}</div>}
      </div>
    </div>
  );
}
