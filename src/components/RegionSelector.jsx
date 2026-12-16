import React, { useState, useEffect, useRef } from 'react';
import { useId } from 'react';
import './RegionSelector.css';
let regionCache = null;
let regionPromise = null;
export async function loadRegions() {
  if (regionCache) return regionCache;
  if (regionPromise) return regionPromise;
  regionPromise = fetch(`${import.meta.env.BASE_URL}data/regions-kr.json`)
    .then((res) => {
      if (!res.ok) throw new Error('지역 데이터 로드 실패');
      return res.json();
    })
    .then((data) => {
      if (
        !data ||
        !Array.isArray(data.regions) ||
        !Array.isArray(data.details)
      ) {
        throw new Error('지역 데이터 구조 오류');
      }
      const group = new Map();
      const list = data.details.sort((a, b) =>
        a.name.localeCompare(b.name, 'ko', { sensitivity: 'base' }),
      );
      for (const item of list) {
        const parts = item.name.split(' ');
        const province = parts[0];
        if (!group.has(province)) group.set(province, []);
        group.get(province).push(item);
      }
      regionCache = { group, list };
      return regionCache;
    })
    .catch((err) => {
      regionPromise = null;
      throw err;
    });
  return regionPromise;
}
export default function RegionSelector({
  value = null,
  onChange,
  className = '',
}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [province, setProvince] = useState(null);
  const [regionCode, setRegionCode] = useState(null);
  const [retryCount, setRetryCount] = useState(0);
  const requestIdRef = useRef(0);
  const idPrefix = useId();
  useEffect(() => {
    setLoading(true);
    setError(null);
    const currentId = ++requestIdRef.current;
    loadRegions()
      .then((res) => {
        if (currentId !== requestIdRef.current) return;
        setData(res);
        setLoading(false);
      })
      .catch((err) => {
        if (currentId !== requestIdRef.current) return;
        setError(err.message);
        setLoading(false);
        setData(null);
      });
    return () => {};
  }, [retryCount]);
  useEffect(() => {
    if (!data) return;
    if (value !== null && value !== undefined) {
      const valid = data.list.some((i) => i.id === value);
      if (valid) {
        const item = data.list.find((i) => i.id === value);
        const parts = item.name.split(' ');
        setProvince(parts[0]);
        setRegionCode(value);
      } else {
        setProvince(null);
        setRegionCode(null);
      }
    }
  }, [value, data]);
  const handleProvinceChange = (e) => {
    const p = e.target.value;
    setProvince(p);
    const items = data.group.get(p) || [];
    if (items.length === 1 && items[0].name === p) {
      setRegionCode(items[0].id);
      onChange && onChange(items[0].id);
    } else {
      setRegionCode(null);
      onChange && onChange(null);
    }
  };
  const handleRegionChange = (e) => {
    const code = e.target.value;
    setRegionCode(code);
    onChange && onChange(code || null);
  };
  if (loading) {
    return (
      <div className={`region-selector ${className} loading`}>
        <div className="spinner" aria-label="지역 로드 중" />
      </div>
    );
  }
  if (error) {
    return (
      <div className={`region-selector ${className} error`}>
        <span className="error-msg">지역 정보를 불러올 수 없습니다.</span>
        <button
          type="button"
          className="retry-btn"
          onClick={() => setRetryCount((c) => c + 1)}
        >
          재시도
        </button>
      </div>
    );
  }
  if (!data) return null;
  const provinces = Array.from(data.group.keys()).sort((a, b) =>
    a.localeCompare(b, 'ko', { sensitivity: 'base' }),
  );
  const subOptions = data.group.get(province) || [];
  const subDisabled = !province || province === '세종특별자치시';
  return (
    <div className={`region-selector ${className}`} aria-label="지역 선택">
      <div className="select-group">
        <label htmlFor={`${idPrefix}-province`} className="select-label">
          시·도
        </label>
        <select
          id={`${idPrefix}-province`}
          className="select"
          value={province || ''}
          onChange={handleProvinceChange}
        >
          <option value="">선택하세요</option>
          {provinces.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>
      </div>
      <div className="select-group">
        <label htmlFor={`${idPrefix}-region`} className="select-label">
          시·군·구
        </label>
        <select
          id={`${idPrefix}-region`}
          className="select"
          value={regionCode || ''}
          onChange={handleRegionChange}
          disabled={subDisabled}
        >
          <option value="">선택하세요</option>
          {subOptions.map((item) => {
            const displayName = item.name.includes(' ')
              ? item.name.split(' ').slice(1).join(' ')
              : item.name;
            return (
              <option key={item.id} value={item.id}>
                {displayName}
              </option>
            );
          })}
        </select>
      </div>
    </div>
  );
}
