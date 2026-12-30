import { Link } from "react-router";

// Temporary page for modules that will be built in the next phases
export function ComingSoonPage({ title }: { title: string }) {
  return (
    <>
      <h1 className="page-title">{title}</h1>
      <p className="page-subtitle">This page will be built in a later phase.</p>
      <Link to="/">Back to Dashboard</Link>
    </>
  );
}