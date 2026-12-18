import i18n from "@/i18n";

const pad = (value: number) => (value < 10 ? `0${value}` : `${value}`);

export function formatSeconds(seconds: number): string {
  const days = Math.floor(seconds / 86400);
  const hours = Math.floor((seconds % 86400) / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainingSeconds = seconds % 60;

  if (seconds >= 86400) {
    const dayPart = `${pad(days)} ${i18n.t("units.days")}`;
    const timePart = `${pad(hours)}:${pad(minutes)} ${i18n.t("units.hours")}`;

    return `${dayPart}\n${timePart}`;
  }

  if (seconds < 3600) {
    return `${pad(minutes)}:${pad(remainingSeconds)} ${i18n.t("units.minutes")}`;
  }

  return `${pad(hours)}:${pad(minutes)} ${i18n.t("units.hours")}`;
}

export const formatNumber = (value: number) =>
  new Intl.NumberFormat(i18n.language, { maximumFractionDigits: 2 }).format(value);

export const formatDateKey = (key: string) => {
  const [year, month, day] = key.split("-").map(Number);
  return new Intl.DateTimeFormat(i18n.language, {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, day)));
};

export const formatCountdown = (ms: number) => {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  return `${pad(hours)}:${pad(minutes)}:${pad(total % 60)}`;
};
