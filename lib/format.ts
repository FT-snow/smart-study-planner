/* Display helpers only. Planner rules stay in the Java backend. */

export function dateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function dateAfter(days: number) {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

export function formatMinutes(minutes: number) {
  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;
  if (hours === 0) return `${remaining} min`;
  return remaining ? `${hours}h ${remaining}m` : `${hours}h`;
}

/** "Today", "Tomorrow", "Yesterday", or a short date (with the year when it is not this one). */
export function formatDay(value: string) {
  if (value === dateAfter(0)) return "Today";
  if (value === dateAfter(1)) return "Tomorrow";
  if (value === dateAfter(-1)) return "Yesterday";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("en", {
    weekday: "short",
    month: "short",
    day: "numeric",
    ...(date.getFullYear() === new Date().getFullYear() ? {} : { year: "numeric" }),
  }).format(date);
}

/** Java sends LocalTime as "16:30:00"; the seconds are never useful here. */
export function formatTime(value: string) {
  return value.slice(0, 5);
}

export function plural(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}
