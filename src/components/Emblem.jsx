import React, { useState, useEffect } from 'react';
import colors from '../assets/emblems/colors';
import { loadEmblems } from '../assets/emblems/emblemsData';
import './Emblem.css';
export default function Emblem({
  animalId = 0,
  colorId = 0,
  size = 32,
  className,
}) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const requestIdRef = React.useRef(0);
  const validAnimalId =
    Number.isInteger(animalId) && animalId >= 0 && animalId <= 31;
  const validColorId =
    Number.isInteger(colorId) && colorId >= 0 && colorId <= 11;
  const validSize = Number.isInteger(size) && size > 0 ? size : 32;
  const color = validColorId ? colors[colorId] : colors[0];
  const isFallback = !validAnimalId || !validColorId || !data || error;
  useEffect(() => {
    setError(null);
    if (!validAnimalId) {
      setData(null);
      return;
    }
    const currentId = ++requestIdRef.current;
    loadEmblems()
      .then((res) => {
        if (currentId !== requestIdRef.current) return;
        const item = res.emblems.find((e) => e.id === animalId);
        if (item) {
          setData(item);
        } else {
          setData(null);
        }
      })
      .catch((err) => {
        if (currentId !== requestIdRef.current) return;
        setError(err);
        setData(null);
      });
  }, [animalId, validAnimalId]);
  if (isFallback) {
    return (
      <svg
        width={validSize}
        height={validSize}
        viewBox="0 0 64 64"
        aria-label="동물 엠블럼 없음"
        role="img"
      >
        <circle
          cx="32"
          cy="32"
          r="30"
          fill={color}
          stroke="#929bac"
          strokeWidth="2"
        />
        <text x="32" y="40" textAnchor="middle" fill="#090b10" fontSize="24">
          ?
        </text>
      </svg>
    );
  }
  const baseUrl = import.meta.env.BASE_URL || '';
  const svgUrl = `${baseUrl}emblems/${data.path}`;
  const ariaLabel = `동물 엠블럼: ${data.name}`;
  return (
    <div
      className={`emblem ${className || ''}`}
      style={{
        width: validSize,
        height: validSize,
        background: color,
        maskImage: `url(${svgUrl})`,
        WebkitMaskImage: `url(${svgUrl})`,
      }}
      aria-label={ariaLabel}
      role="img"
    />
  );
}
