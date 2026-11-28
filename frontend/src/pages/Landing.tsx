import { Link } from "react-router-dom";
import { Navbar } from "../components/Navbar";

export default function Landing() {
  return (
    <div className="cover">
      <Navbar showLogin />
      <main className="cover-hero container" aria-labelledby="cover-title">
        <div className="cover-copy">
          <span className="cover-tag">Personal AI assistant</span>
          <h1 id="cover-title">Ask anything.</h1>
          <p className="lead">Untangle a tricky question, find the right words, or take an idea further.</p>
          <Link className="button" to="/signup">Start a conversation <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M4 12h15m-6-6 6 6-6 6" /></svg></Link>
        </div>
        <div className="cover-art" aria-hidden="true"><img src="/art/neural-glass.webp" width="964" height="940" alt="" fetchPriority="high" /></div>
      </main>
    </div>
  );
}
