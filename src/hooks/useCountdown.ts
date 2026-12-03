import { useEffect, useState } from 'react';

interface Countdown {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  total: number;
  isOver: boolean;
}

export const useCountdown = (targetDate: string): Countdown => {
  const calculate = (): Countdown => {
    const target = new Date(targetDate).getTime();
    const now = Date.now();
    const total = target - now;
    if (total <= 0) return { days: 0, hours: 0, minutes: 0, seconds: 0, total: 0, isOver: true };
    return {
      days: Math.floor(total / (1000 * 60 * 60 * 24)),
      hours: Math.floor((total / (1000 * 60 * 60)) % 24),
      minutes: Math.floor((total / (1000 * 60)) % 60),
      seconds: Math.floor((total / 1000) % 60),
      total,
      isOver: false,
    };
  };

  const [countdown, setCountdown] = useState<Countdown>(calculate());

  useEffect(() => {
    const timer = setInterval(() => setCountdown(calculate()), 1000);
    return () => clearInterval(timer);
  }, [targetDate]);

  return countdown;
};
