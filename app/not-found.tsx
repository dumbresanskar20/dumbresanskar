import Link from "next/link";
export default function Missing() {
  return (
    <main className="wrap inner">
      <h1>Page not found</h1>
      <Link href="/" className="btn">
        Return home
      </Link>
    </main>
  );
}
