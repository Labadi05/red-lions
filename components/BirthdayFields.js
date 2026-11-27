"use client";

export default function BirthdayFields({
  defaultValue = "",
  months,
  monthLabel,
  dayLabel,
  className,
}) {
  const [m, d] = defaultValue ? defaultValue.split("-").map(Number) : ["", ""];

  return (
    <div className="grid grid-cols-2 gap-3">
      <div>
        <label className="block text-sm text-neutral-300">{monthLabel}</label>
        <select name="month" defaultValue={m} className={className}>
          <option value="">—</option>
          {months.map((name, i) => (
            <option key={i} value={i + 1}>
              {name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-sm text-neutral-300">{dayLabel}</label>
        <select name="day" defaultValue={d} className={className}>
          <option value="">—</option>
          {Array.from({ length: 31 }, (_, i) => (
            <option key={i} value={i + 1}>
              {i + 1}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}