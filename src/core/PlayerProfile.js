class PlayerProfile {
  #approvedRegions = null;
  #storageKey = 'reactionZeroProfile';
  #profile = null;
  #pendingProfile = null;
  constructor() {
    this.#load();
  }
  loadApprovedRegions(regions) {
    if (!regions || typeof regions !== 'object') return false;
    const newRegions = {};
    for (const [countryCode, regionList] of Object.entries(regions)) {
      if (!/^[A-Z]{2}$/.test(countryCode)) return false;
      if (!Array.isArray(regionList)) return false;
      const codes = [];
      for (const code of regionList) {
        if (typeof code !== 'string' || code.length === 0) return false;
        codes.push(code);
      }
      newRegions[countryCode] = codes;
    }
    this.#approvedRegions = { ...(this.#approvedRegions || {}), ...newRegions };
    if (
      this.#pendingProfile &&
      this.#approvedRegions[this.#pendingProfile.countryCode] !== undefined
    ) {
      if (this.#validate(this.#pendingProfile)) {
        this.#profile = { ...this.#pendingProfile };
      }
      this.#pendingProfile = null;
    }
    return true;
  }
  #isValidCountryCode(code) {
    return (
      typeof code === 'string' &&
      /^[A-Z]{2}$/.test(code) &&
      this.#approvedRegions &&
      this.#approvedRegions[code] !== undefined
    );
  }
  #isValidRegionCode(code, countryCode) {
    return (
      typeof code === 'string' &&
      Array.isArray(this.#approvedRegions[countryCode]) &&
      this.#approvedRegions[countryCode].includes(code)
    );
  }
  #isValidAnimalId(id) {
    return Number.isInteger(id) && id >= 0 && id < 32;
  }
  #isValidColorId(id) {
    return Number.isInteger(id) && id >= 0 && id < 12;
  }
  #isValidCreatedAt(ts) {
    return Number.isInteger(ts) && ts > 0;
  }
  #validate(profile) {
    if (!profile || typeof profile !== 'object') return false;
    const allowed = [
      'countryCode',
      'regionCode',
      'animalId',
      'colorId',
      'createdAt',
    ];
    for (const key of Object.keys(profile)) {
      if (!allowed.includes(key)) return false;
    }
    if (!this.#isValidCountryCode(profile.countryCode)) return false;
    if (!this.#isValidRegionCode(profile.regionCode, profile.countryCode))
      return false;
    if (!this.#isValidAnimalId(profile.animalId)) return false;
    if (!this.#isValidColorId(profile.colorId)) return false;
    if (!this.#isValidCreatedAt(profile.createdAt)) return false;
    return true;
  }
  #save(profile) {
    try {
      localStorage.setItem(this.#storageKey, JSON.stringify(profile));
      this.#profile = { ...profile };
      return true;
    } catch (e) {
      this.#profile = { ...profile };
      return false;
    }
  }
  #load() {
    try {
      const raw = localStorage.getItem(this.#storageKey);
      if (!raw) {
        this.#pendingProfile = null;
        return;
      }
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        this.#pendingProfile = { ...parsed };
      } else {
        this.#pendingProfile = null;
      }
    } catch (e) {
      this.#pendingProfile = null;
    }
  }
  #clear() {
    try {
      localStorage.removeItem(this.#storageKey);
    } catch (e) {}
    this.#profile = null;
    this.#pendingProfile = null;
  }
  createProfile(data = {}) {
    if (!data || typeof data !== 'object') return null;
    const allowed = ['countryCode', 'regionCode', 'animalId', 'colorId'];
    if (Object.keys(data).some((k) => !allowed.includes(k))) return null;
    const { countryCode, regionCode, animalId, colorId } = data;
    if (!this.#isValidCountryCode(countryCode)) return null;
    if (!this.#isValidRegionCode(regionCode, countryCode)) return null;
    if (animalId !== undefined && !this.#isValidAnimalId(animalId)) return null;
    if (colorId !== undefined && !this.#isValidColorId(colorId)) return null;
    const profile = {
      countryCode,
      regionCode,
      animalId: animalId !== undefined ? animalId : 0,
      colorId: colorId !== undefined ? colorId : 0,
      createdAt: Date.now(),
    };
    if (!this.#validate(profile)) return null;
    this.#save(profile);
    this.#pendingProfile = null;
    return { ...profile };
  }
  updateProfile(updates = {}) {
    if (!updates || typeof updates !== 'object') return null;
    const allowed = ['countryCode', 'regionCode', 'animalId', 'colorId'];
    if (Object.keys(updates).some((k) => !allowed.includes(k))) return null;
    if (!this.#profile) return null;
    const current = { ...this.#profile };
    for (const key of Object.keys(updates)) {
      if (updates[key] !== undefined) current[key] = updates[key];
    }
    if (!this.#validate(current)) return null;
    this.#save(current);
    return { ...current };
  }
  getProfile() {
    return this.#profile ? { ...this.#profile } : null;
  }
  hasProfile() {
    return this.#profile !== null;
  }
  resetProfile() {
    this.#clear();
    return null;
  }
  validateProfile(data) {
    if (!this.#approvedRegions) return false;
    return this.#validate(data);
  }
}
export default PlayerProfile;
