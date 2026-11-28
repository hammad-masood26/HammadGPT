import type { ReactNode } from "react";
import { Navbar } from "./Navbar";
import "../auth.css";

export type AuthShellProps = {
  title: string;
  cardTitle: string;
  description: string;
  children: ReactNode;
};

export function AuthShell({ title, cardTitle, description, children }: AuthShellProps) {
  return (
    <div className="auth-shell">
      <Navbar />

      <main className="container auth-layout">
        <div className="auth-intro">
          <h1>{title}</h1>
          <p className="auth-description">{description}</p>
        </div>
        <section className="auth-content" aria-labelledby="auth-card-title">
          <h2 id="auth-card-title">{cardTitle}</h2>
          {children}
        </section>
      </main>
    </div>
  );
}
