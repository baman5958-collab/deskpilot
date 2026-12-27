import { Card } from "@/components/ui/card";
import { titleCase } from "@/lib/utils";

/** A bar chart built from a list, so the numbers are readable without the bars. */
export function Breakdown({ title, data, order }: { title: string; data: Record<string, number>; order: readonly string[] }) {
  const max = Math.max(1, ...Object.values(data));
  return (
    <Card>
      <h2 className="font-semibold">{title}</h2>
      <ul className="mt-4 space-y-3">
        {order.map((key) => (
          <li key={key}>
            <div className="flex justify-between text-sm">
              <span>{titleCase(key)}</span>
              <span className="font-semibold tabular-nums">{data[key] ?? 0}</span>
            </div>
            <div aria-hidden className="mt-1 h-2 rounded-full bg-canvas">
              <div className="h-2 rounded-full bg-brand-600" style={{ width: `${((data[key] ?? 0) / max) * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}
