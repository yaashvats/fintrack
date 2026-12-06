const SYMS = ['$', '💵', '💰', '🪙', '$', '💸'];

export default function MoneyRain() {
  return (
    <div className="rain" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => (
        <span key={i} style={{
          left: `${(i * 37) % 100}%`,
          animationDelay: `-${(i * 1.7) % 14}s`,
          animationDuration: `${12 + (i % 5) * 3}s`,
          fontSize: `${18 + (i % 4) * 9}px`,
        }}>{SYMS[i % SYMS.length]}</span>
      ))}
    </div>
  );
}
