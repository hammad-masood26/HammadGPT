import { useEffect, useState } from "react";

const device = window.matchMedia("(prefers-color-scheme: dark)");

function isDark() {
  const choice = document.documentElement.dataset.theme;
  return choice ? choice === "dark" : device.matches;
}

export function ThemeToggle() {
  const [dark, setDark] = useState(isDark);
  useEffect(() => {
    const sync = () => setDark(isDark());
    device.addEventListener("change", sync);
    return () => device.removeEventListener("change", sync);
  }, []);

  const next = dark ? "light" : "dark";
  const label = `Switch to ${next} mode`;
  function toggle() {
    document.documentElement.dataset.theme = next;
    setDark(next === "dark");
    try { localStorage.setItem("hammad-gpt-theme", next); } catch { /* Keep this tab's choice if storage is unavailable. */ }
  }

  return (
    <button className="theme-toggle" type="button" aria-label={label} title={label} onClick={toggle}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {dark ? <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5" /></> : <path d="M20.5 14a8.8 8.8 0 0 1-10.6-11A9.2 9.2 0 1 0 20.5 14Z" />}
      </svg>
    </button>
  );
}
