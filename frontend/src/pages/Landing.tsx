import { Link } from "react-router-dom";
import { Navbar } from "../components/Navbar";

export default function Landing() {
  return (
    <div className="cover">
      <Navbar showLogin />
      <main className="cover-hero container" aria-labelledby="cover-title">
        <div className="cover-copy">
          <h1 id="cover-title">Ask<br />anything.</h1>
          <p className="lead">Untangle a tricky question, find the right words, or take an idea further.</p>
          <Link className="button" to="/signup">Start a conversation</Link>
        </div>
      </main>
    </div>
  );
}
