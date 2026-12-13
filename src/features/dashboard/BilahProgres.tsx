/** Bilah progres 0–100. Angkanya selalu ditulis juga sebagai teks di dekatnya. */
export function BilahProgres({ label, persen }: { label: string; persen: number }) {
  return (
    <div
      className="bilah-progres"
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={persen}
    >
      <span style={{ width: `${persen}%` }} />
    </div>
  );
}
