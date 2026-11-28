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
        <div className="auth-book">
          <div className="auth-intro">
            <img src="/art/welcome.webp" alt="" width="297" height="281" />
            <h1>{title}</h1>
          </div>
          <section className="auth-content" aria-labelledby="auth-card-title">
            <h2 id="auth-card-title">{cardTitle}</h2>
            <p className="auth-description">{description}</p>
            {children}
          </section>
        </div>
      </main>
    </div>
  );
}
