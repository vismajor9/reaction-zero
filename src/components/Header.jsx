import React from 'react';
import './Header.css';
import Emblem from './Emblem';
export default function Header({
  profile,
  displayName,
  guestMode,
  currentTab,
  onTabChange,
  onEditProfile,
  disabled,
}) {
  const isGuest = guestMode || !profile;
  const animalId = profile && !isGuest ? profile.animalId : 0;
  const colorId = profile && !isGuest ? profile.colorId : 0;
  const regionText = isGuest ? '게스트' : displayName || '지역 미선택';
  const tabs = [
    { id: 'game', label: '게임' },
    { id: 'ranking', label: '전국 랭킹' },
  ];
  return (
    <header className={`app-header ${disabled ? 'disabled' : ''}`}>
      <div className="header-left">
        <span className="header-logo">REACTION ZERO</span>
      </div>
      <div className="header-center">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            className={`header-tab ${currentTab === tab.id ? 'active' : ''}`}
            onClick={() => !disabled && onTabChange(tab.id)}
            disabled={disabled}
          >
            {tab.label}
          </button>
        ))}
      </div>
      <div
        className="header-right"
        onClick={() => !disabled && onEditProfile()}
      >
        <div className="header-profile">
          <Emblem
            animalId={animalId}
            colorId={colorId}
            size={48}
            className="header-emblem"
          />
          <span className="header-region" title={regionText}>
            {regionText}
          </span>
        </div>
      </div>
    </header>
  );
}
