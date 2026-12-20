const LINES = 14;

// Each line is a sine curve whose phase and height drift from the previous one.
const paths = Array.from({ length: LINES }, (_, line) => {
  const points = Array.from({ length: 61 }, (_, i) => {
    const x = i * 24;
    const y =
      200 +
      line * 9 +
      Math.sin(i * 0.13 + line * 0.16) * (90 - line * 4) +
      Math.sin(i * 0.05 + line * 0.1) * 50;
    return `${x} ${y.toFixed(1)}`;
  });
  return `M${points.join("L")}`;
});

export default function Waves({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 1440 480"
      preserveAspectRatio="none"
      fill="none"
      stroke="currentColor"
      aria-hidden="true"
      className={className}
    >
      {paths.map((d, i) => (
        <path key={i} d={d} opacity={1 - i / LINES} vectorEffect="non-scaling-stroke" />
      ))}
    </svg>
  );
}
