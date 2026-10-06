'use client'

import { useRef, useState, useEffect } from 'react'

export default function useDebounce<T>(value: T, delay = 400) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    timer.current = setTimeout(() => {
      setDebouncedValue(value)
    }, delay)

    return () => {
      clearTimeout(timer.current)
    }
  }, [value, delay])

  const setNow = (v: T) => {
    clearTimeout(timer.current);
    setDebouncedValue(v);
  };

  return [debouncedValue, setNow] as const;
}