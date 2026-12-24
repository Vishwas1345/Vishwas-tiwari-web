/** A few big numbers in a row. */
export const Numbers = ({ items }: { items: { value: string; label: string }[] }) => (
  <dl className="numbers">
    {items.map((n) => (
      <div key={n.label}><dt>{n.label}</dt><dd>{n.value}</dd></div>
    ))}
  </dl>
);
