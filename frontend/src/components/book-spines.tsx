/**
 * Ke sach ve bang CSS, dung thay cho anh chup.
 *
 * Khong dung mau nguyen ban cua he thong: mot hang gay sach mau xanh do
 * tim canh nhau trong nhu bieu do cot. Bang mau duoi day lay tu gay sach
 * that, cac sac nau, xanh reu, xanh muc, xam da, nen hinh doc ra la mot
 * ke sach.
 */

type Spine = {
  /** phan tram chieu cao khung */
  h: number;
  /** be rong, rem */
  w: number;
  bg: string;
  fg: string;
  label: string;
};

const SPINES: Spine[] = [
  { h: 88, w: 1.5, bg: "#8c4a2f", fg: "#f3e2d2", label: "Myers" },
  { h: 96, w: 2.6, bg: "#1b2a38", fg: "#c6d4e0", label: "Clean Code" },
  { h: 81, w: 1.2, bg: "#6b6257", fg: "#efe9e0", label: "TDD" },
  { h: 99, w: 3.0, bg: "#2f4034", fg: "#cfe0d2", label: "Refactoring" },
  { h: 85, w: 1.9, bg: "#7a2f38", fg: "#f0d7da", label: "Patterns" },
  { h: 93, w: 2.3, bg: "#2b3a52", fg: "#cdd8e8", label: "Effective Java" },
  { h: 77, w: 1.3, bg: "#9a7b3f", fg: "#f6ecd6", label: "UML" },
  { h: 97, w: 2.8, bg: "#3a3042", fg: "#ddd3e4", label: "Algorithms" },
  { h: 83, w: 1.6, bg: "#4a5a4e", fg: "#dde6df", label: "Grady Booch" },
];

export function BookSpines() {
  return (
    <div
      aria-hidden
      className="flex h-full w-full items-end justify-center gap-[3px] px-4"
    >
      {SPINES.map((s, i) => (
        <div
          key={s.label}
          style={{
            height: `${s.h}%`,
            width: `${s.w}rem`,
            backgroundColor: s.bg,
            color: s.fg,
            animationDelay: `${i * 60}ms`,
          }}
          className="motion-safe:animate-[rise_700ms_cubic-bezier(0.22,1,0.36,1)_both] relative flex items-end justify-center overflow-hidden rounded-t-[3px]"
        >
          {/* Vet sang doc theo gay, cho khoi phang */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-r from-black/35 via-transparent to-black/25"
          />
          {/* Hai duong ke gan dau gay, kieu sach dong bia cung */}
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-1 top-5 h-px bg-current opacity-30"
          />
          <span
            aria-hidden
            className="pointer-events-none absolute inset-x-1 top-6 h-px bg-current opacity-30"
          />

          <span
            className="relative mb-4 hidden whitespace-nowrap text-[0.5rem] font-medium tracking-wide sm:block"
            style={{ writingMode: "vertical-rl" }}
          >
            {s.label}
          </span>
        </div>
      ))}
    </div>
  );
}
