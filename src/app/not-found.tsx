import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-items-center p-4 text-center">
      <div>
        <h1 className="text-2xl font-bold">Page not found</h1>
        <Link href="/" className="mt-3 inline-block text-brand-700 underline">Go home</Link>
      </div>
    </main>
  );
}
