import Link from "next/link";

export default function NotFound() {
  return (
    <div className="py-20 text-center">
      <h1 className="text-xl font-semibold">Page not found</h1>
      <p className="mt-1 text-muted">That screen does not exist in this demo.</p>
      <Link href="/" className="mt-4 inline-block font-medium text-accent hover:underline">
        Back to overview
      </Link>
    </div>
  );
}
