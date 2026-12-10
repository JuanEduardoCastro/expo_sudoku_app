import { useEffect, useState } from "react";

const useTimer = (initialTimer = 0) => {
  const [timer, setTimer] = useState<number>(initialTimer);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);

  useEffect(() => {
    let interval: number | undefined = undefined;
    if (timerRunning) {
      interval = setInterval(() => {
        setTimer((prevTimer) => prevTimer + 1);
      }, 1000);
    } else {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [timerRunning]);

  const timerMultiply = Math.floor(timer / 30);

  const formatTimer = (timer: number) => {
    const hours = Math.floor(timer / 3600);
    const minutes = Math.floor((timer % 3600) / 60);
    const seconds = timer % 60;
    const pad = (value: number) => String(value).padStart(2, "0");
    const minutesSeconds = `${pad(minutes)}:${pad(seconds)}`;

    return hours > 0 ? `${pad(hours)}:${minutesSeconds}` : minutesSeconds;
  };

  return {
    timer,
    setTimer,
    timerRunning,
    setTimerRunning,
    formatTimer,
    timerMultiply,
  };
};

export default useTimer;
