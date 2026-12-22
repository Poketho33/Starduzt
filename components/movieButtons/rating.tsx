'use client';

import { useState } from "react";

import { IconSVG } from "../commonSVG";

type FunctionProps = {
  rating: number;
  onRate: (next: number) => void;

  dark?: boolean;
};

export default function RatingButton({ rating, onRate, dark = false }: FunctionProps) {
  const [hoverValue, setHoverValue] = useState<number | null>(null);
  const activeValue = hoverValue ?? rating;

  const getHalfOrFullFromPointer = ( e: React.PointerEvent<HTMLButtonElement> | React.MouseEvent<HTMLButtonElement>, starIndex: number ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const isLeftHalf = e.clientX - rect.left < rect.width / 2;
    return isLeftHalf ? starIndex + 1 : starIndex + 2;
  };

  const handleClick = ( e: React.MouseEvent<HTMLButtonElement>, starIndex: number ) => {
    if (e.detail === 0) {
      // Default to full star step on keyboard activation
      if(starIndex + 2 !== rating) onRate(starIndex + 2);
      return;
    }

    const nextValue = getHalfOrFullFromPointer(e, starIndex);
    onRate(nextValue);
  };


  return (
    <div
      role="radiogroup"
      aria-label="Rating"
      onPointerLeave={() => setHoverValue(null)}
      className="inline-flex h-11 items-center gap-1 select-none ml-2"
    >
      {[0, 2, 4, 6, 8].map((starIndex) => {
        const starMid = starIndex + 1;
        const starEnd = starIndex + 2;

        const fillPercent =
          activeValue >= starEnd ? 100 : activeValue >= starMid ? 50 : 0;

        return (
          <button
            key={starIndex}
            type="button"
            role="radio"
            aria-checked={rating === starMid || rating === starEnd}
            aria-label={`${starMid} or ${starEnd} stars`}
            onPointerMove={(e) => setHoverValue(getHalfOrFullFromPointer(e, starIndex))}
            onClick={(e) => handleClick(e, starIndex)}
            className="relative size-8"
          >
            <div className={dark ? "fill-gray-400" : "fill-gray-600"}>
              <IconSVG />
            </div>

            {/* filled star */}
            <div
              className="absolute inset-0 overflow-hidden pointer-events-none transition-width duration-100"
              style={{ width: `${fillPercent}%` }}
            >
              <div className={`size-8 ${dark ? "fill-gray-600" : "fill-foreground"}`}>
                <IconSVG />
              </div>
            </div>
          </button>
        );
      })}
    </div>
  );
}