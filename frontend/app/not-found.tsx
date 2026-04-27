import Link from "next/link";

export default function NotFound() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-24 text-center">
      <p className="text-runway-orange text-sm font-medium tracking-wider uppercase mb-4">
        404
      </p>
      <h1 className="text-3xl font-bold text-runway-text mb-3">Page not found</h1>
      <p className="text-runway-text-secondary mb-10">
        The page you&apos;re looking for doesn&apos;t exist.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-runway-orange hover:bg-runway-orange-light text-white rounded-lg text-sm font-medium transition-colors"
      >
        ← Back to dashboard
      </Link>
    </div>
  );
}
