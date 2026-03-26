// таймер частично был сгенерировал с помощью ИИ

import { useEffect, useState, useRef, forwardRef, useImperativeHandle } from "react";
import { cn } from "@/lib/utils";

interface TimerProps {
  duration: number;
  start?: boolean;
  pause?: boolean;
  onTimerEnds?: () => void;
  className?: string;
}

export interface TimerHandle {
  start: () => void;
  pause: () => void;
  restart: () => void;
  reset: () => void;
  hide: () => void;
  show: () => void;
  getTimeLeft: () => number;
}

export const Timer = forwardRef<TimerHandle, TimerProps>(function Timer({
  duration,
  start,
  pause,
  onTimerEnds,
  className,
}: TimerProps, ref) {
  const [timeLeft, setTimeLeft] = useState(duration * 1000);
  const [hidden, setHidden] = useState(false);

  const timeLeftRef = useRef(timeLeft);
  const onTimerEndsRef = useRef(onTimerEnds);
  const endTimeRef = useRef<number | null>(null);
  const intervalRef = useRef<number | null>(null);
  const runningRef = useRef(false);

  useEffect(() => {
    timeLeftRef.current = timeLeft;
  }, [timeLeft]);

  useEffect(() => {
    onTimerEndsRef.current = onTimerEnds;
  }, [onTimerEnds]);

  const clearTimer = () => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    runningRef.current = false;
    endTimeRef.current = null;
  };

  const startTimer = () => {
    if (timeLeftRef.current <= 0) {
      setTimeLeft(duration * 1000);
      timeLeftRef.current = duration * 1000;
    }

    if (runningRef.current) return;

    runningRef.current = true;
    endTimeRef.current = Date.now() + timeLeftRef.current;

    intervalRef.current = window.setInterval(() => {
      if (endTimeRef.current === null) return;
      const now = Date.now();
      const remaining = Math.max(0, endTimeRef.current - now);
      setTimeLeft(remaining);
      if (remaining <= 0) {
        clearTimer();
        if (onTimerEndsRef.current) onTimerEndsRef.current();
      }
    }, 20);
  };

  const pauseTimer = () => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
    if (endTimeRef.current !== null) {
      timeLeftRef.current = Math.max(0, endTimeRef.current - Date.now());
      setTimeLeft(timeLeftRef.current);
    }
    runningRef.current = false;
    endTimeRef.current = null;
  };

  const restartTimer = () => {
    clearTimer();
    setTimeLeft(duration * 1000);
    timeLeftRef.current = duration * 1000;
    startTimer();
  };

  const resetTimer = () => {
    clearTimer();
    setTimeLeft(duration * 1000);
    timeLeftRef.current = duration * 1000;
  };

  const showTimer = () => {
    setHidden(false);
    restartTimer();
  };

  const hideTimer = () => {
    pauseTimer();
    setHidden(true);
  };

  useImperativeHandle(ref, () => ({
    start: startTimer,
    pause: pauseTimer,
    restart: restartTimer,
    reset: resetTimer,
    hide: hideTimer,
    show: showTimer,
    getTimeLeft: () => timeLeftRef.current,
  }));

  useEffect(() => {
    setTimeLeft(duration * 1000);
    timeLeftRef.current = duration * 1000;
  }, [duration]);

  useEffect(() => {
    if (start) {
      startTimer();
    } else {
      resetTimer();
    }
  }, [start]);

  useEffect(() => {
    if (pause) {
      pauseTimer();
    } else {
      if (start) startTimer();
    }
  }, [pause]);

  useEffect(() => {
    return () => {
      if (intervalRef.current !== null) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  useEffect(() => {
    // no-op
  }, [hidden, timeLeft]);

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.min(Math.max(timeLeft / (duration * 1000), 0), 1);
  const strokeDashoffset = circumference - progress * circumference;

  const minutes = Math.floor(timeLeft / 60000);
  const seconds = Math.floor((timeLeft % 60000) / 1000);
  const displayTime = `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;

  const isLowTime = timeLeft <= 10000 && timeLeft > 0;

  return (
    <div
      className={cn(
        "relative flex items-center justify-center w-32 h-32",
        className,
        hidden ? "hidden" : "",
      )}
    >
      <svg className="transform -rotate-90 w-full h-full" viewBox="0 0 100 100">
        <circle
          className="text-muted stroke-current"
          strokeWidth="8"
          fill="transparent"
          r={radius}
          cx="50"
          cy="50"
        />
        <circle
          className={cn(
            "stroke-current transition-all duration-100 ease-linear",
            isLowTime ? "text-red-500" : "text-primary",
          )}
          strokeWidth="8"
          strokeLinecap="round"
          fill="transparent"
          r={radius}
          cx="50"
          cy="50"
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: strokeDashoffset,
          }}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span
          className={cn(
            "text-xl font-bold tabular-nums transition-colors",
            isLowTime ? "text-red-500" : "text-foreground",
          )}
        >
          {displayTime}
        </span>
      </div>
    </div>
  );
});