import { Link } from "react-router-dom";

export default function NotFoundPage() {
  return (
    <main className="app-page">
      <div className="empty-state not-found-state">
        <p className="eyebrow">404 · NOTHING ON THIS PLATE</p>
        <h1>We couldn’t find that page</h1>
        <p>Let’s get you back to something delicious.</p>
        <Link className="button button-primary" to="/">Back to Dishi</Link>
      </div>
    </main>
  );
}
