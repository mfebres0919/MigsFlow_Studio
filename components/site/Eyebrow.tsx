// The small blue label above a heading in the new public look, with the
// slanted "flow mark" in front (app/globals.css): two strokes leaning like
// the M in the MigsFlow logo. Chosen by Miguelle on 2026-12-24; never a dot.

export default function Eyebrow({ children }: { children: React.ReactNode }) {
  return (
    <p className="inline-flex items-center gap-2 text-[0.8125rem] font-semibold tracking-[0.12em] text-signal uppercase">
      <span aria-hidden="true" className="flow-mark" />
      {children}
    </p>
  );
}
