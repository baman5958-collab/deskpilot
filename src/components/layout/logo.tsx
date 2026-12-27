import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className="flex items-center gap-2 text-lg font-bold">
      <span aria-hidden className="grid size-8 place-items-center rounded-lg bg-brand-600 text-white">
        D
      </span>
      DeskPilot
    </Link>
  );
}
