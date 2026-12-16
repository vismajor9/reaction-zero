import { useState, useEffect, useCallback, useRef } from 'react';
import PlayerProfile from '../core/PlayerProfile';
import { loadRegions } from '../components/RegionSelector';
export function usePlayerProfile() {
  const profileInstanceRef = useRef(null);
  const mountedRef = useRef(true);
  const requestIdRef = useRef(0);
  const [regionList, setRegionList] = useState([]);
  const [profile, setProfile] = useState(null);
  const [displayName, setDisplayName] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [guestMode, setGuestMode] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const formatRegionName = (name) => {
    if (!name) return '';
    if (name === '세종특별자치시') return name;
    const parts = name.split(' ');
    return parts.slice(1).join(' ');
  };
  useEffect(() => {
    mountedRef.current = true;
    if (!profileInstanceRef.current) {
      profileInstanceRef.current = new PlayerProfile();
    }
    const currentId = ++requestIdRef.current;
    setLoading(true);
    setError(null);
    loadRegions()
      .then((res) => {
        if (currentId !== requestIdRef.current || !mountedRef.current) return;
        setRegionList(res.list);
        const codes = res.list.map((item) => item.id);
        const ok = profileInstanceRef.current.loadApprovedRegions({
          KR: codes,
        });
        if (!ok) throw new Error('승인 목록 등록 실패');
        const restored = profileInstanceRef.current.getProfile();
        setProfile(restored);
        const item =
          restored && res.list.find((i) => i.id === restored.regionCode);
        setDisplayName(item ? formatRegionName(item.name) : '');
      })
      .catch((err) => {
        if (currentId !== requestIdRef.current || !mountedRef.current) return;
        setError(err.message || '지역 데이터 로드 실패');
      })
      .finally(() => {
        if (currentId === requestIdRef.current && mountedRef.current)
          setLoading(false);
      });
    return () => {
      mountedRef.current = false;
      requestIdRef.current++;
    };
  }, [retryCount]);
  const saveProfile = useCallback(
    (data) => {
      if (!profileInstanceRef.current) {
        const err = new Error('플레이어 프로필 인스턴스 미생성');
        setError(err.message);
        throw err;
      }
      if (!data || !data.regionCode) {
        const err = new Error('잘못된 데이터');
        setError(err.message);
        throw err;
      }
      try {
        const result = profile
          ? profileInstanceRef.current.updateProfile(data)
          : profileInstanceRef.current.createProfile(data);
        if (!result) {
          const err = new Error('프로필 저장 실패');
          setError(err.message);
          throw err;
        }
        setProfile(result);
        setGuestMode(false);
        const item = regionList.find((i) => i.id === result.regionCode);
        setDisplayName(item ? formatRegionName(item.name) : '');
        setError(null);
        return result;
      } catch (e) {
        setError(e.message);
        throw e;
      }
    },
    [profile, regionList],
  );
  const enterGuestMode = useCallback(() => {
    setGuestMode(true);
  }, []);
  const retry = useCallback(() => {
    setRetryCount((c) => c + 1);
  }, []);
  return {
    profile,
    displayName: guestMode ? '게스트' : displayName,
    loading,
    error,
    guestMode,
    saveProfile,
    enterGuestMode,
    retry,
  };
}
