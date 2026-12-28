// Gambar tinggi air terhadap tubuh orang dewasa. Tinggi 5 (hampir atap) memakai gambar rumah.
const BATAS_AIR: Record<number, number> = { 1: 61, 2: 50, 3: 37, 4: 25, 5: 19 };

export default function GambarKetinggian({ tinggi, className = "h-20 w-16" }: { tinggi: number; className?: string }) {
  const y = BATAS_AIR[tinggi] ?? 61;
  const ombak = `M0 ${y}q7-4 14 0t14 0 14 0 14 0V72H0Z`;

  return (
    <svg viewBox="0 0 56 72" className={className} aria-hidden="true">
      {tinggi >= 5 ? (
        <g className="fill-slate-700">
          <path d="M28 4 3 26h6v42h38V26h6Z" />
          <path d="M22 68V48h12v20Z" className="fill-white" />
          <path d="M15 32h9v9h-9ZM32 32h9v9h-9Z" className="fill-white" />
        </g>
      ) : (
        <g className="fill-slate-700">
          <circle cx="28" cy="9" r="6" />
          <path d="M20 17h16a4 4 0 0 1 4 4v17a2.5 2.5 0 0 1-5 0V25h-1v41a3 3 0 0 1-6 0V44h0v22a3 3 0 0 1-6 0V25h-1v13a2.5 2.5 0 0 1-5 0V21a4 4 0 0 1 4-4Z" />
        </g>
      )}
      <path d={ombak} className="fill-blue-500" opacity={0.72} />
      <path d={`M0 ${y}q7-4 14 0t14 0 14 0 14 0`} className="fill-none stroke-blue-700" strokeWidth={2} />
    </svg>
  );
}
