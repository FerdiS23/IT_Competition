export default function PageHeader({ judul, deskripsi }: { judul: string; deskripsi: string }) {
  return (
    <header className="mb-6 sm:mb-8">
      <h1 className="text-[1.75rem] font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl">{judul}</h1>
      <p className="mt-2 max-w-[62ch] text-base leading-relaxed text-slate-600">{deskripsi}</p>
    </header>
  );
}
