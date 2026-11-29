import { useEffect, useRef, useState } from "react";

const DEFAULT_SECONDS = 90;

export function useRestTimer() {
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [running, setRunning] = useState(false);
  const intervalRef = useRef(null);

  useEffect(() => {
    if (!running) return;
    intervalRef.current = setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(intervalRef.current);
  }, [running]);

  function start(seconds = DEFAULT_SECONDS) {
    setSecondsLeft(seconds);
    setRunning(true);
  }

  function addTime(seconds) {
    setSecondsLeft((s) => Math.max(0, s + seconds));
  }

  function skip() {
    setRunning(false);
    setSecondsLeft(0);
  }

  return { secondsLeft, running, start, addTime, skip };
}
