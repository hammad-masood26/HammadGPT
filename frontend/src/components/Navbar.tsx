import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { Brand } from "./Brand";
import { ThemeToggle } from "./ThemeToggle";

export function Navbar({ name, onSignOut, showLogin, children }: { name?: string; onSignOut?: () => void; showLogin?: boolean; children?: ReactNode }) {
  return (
    <header className="site-navbar container">
      <div className="navbar-brand">
        {children}
        <Link className="navbar-home" to="/" aria-label="Hammad GPT home"><Brand /></Link>
      </div>
      <nav aria-label="Appearance and account">
        {name && <span className="room-account-name" title={name}>{name}</span>}
        <ThemeToggle />
        {onSignOut ? (
          <button type="button" className="button secondary" onClick={onSignOut}>Sign out</button>
        ) : showLogin && (
          <Link className="button secondary" to="/login">Login</Link>
        )}
      </nav>
    </header>
  );
}
