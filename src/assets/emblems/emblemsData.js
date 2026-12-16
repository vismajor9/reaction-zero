let cachePromise = null;
export function loadEmblems() {
  if (cachePromise) {
    return cachePromise;
  }
  cachePromise = fetch(`${import.meta.env.BASE_URL}emblems/data/emblems.json`)
    .then((res) => {
      if (!res.ok) {
        throw new Error('엠블럼 데이터 로드 실패');
      }
      return res.json();
    })
    .then((data) => {
      if (!data || !Array.isArray(data.emblems)) {
        throw new Error('엠블럼 데이터 구조 오류');
      }
      for (const item of data.emblems) {
        if (
          typeof item.id !== 'number' ||
          typeof item.code !== 'string' ||
          typeof item.author !== 'string' ||
          typeof item.name !== 'string' ||
          typeof item.path !== 'string'
        ) {
          throw new Error('엠블럼 항목 구조 오류');
        }
      }
      return data;
    })
    .catch((err) => {
      cachePromise = null;
      throw err;
    });
  return cachePromise;
}
