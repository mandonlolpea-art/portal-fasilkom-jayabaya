// # Komponen pembantu untuk menyorot kata/kalimat yang dicari pengguna secara aman (tanpa raw HTML)
interface HighlightedTextProps {
  text: string;
  query: string;
}

export function HighlightedText({ text, query }: HighlightedTextProps) {
  const q = query.trim();
  if (!q) {
    return <>{text}</>;
  }

  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`(${escaped})`, 'gi');
  const parts = text.split(regex);

  return (
    <>
      {parts.map((part, idx) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark
            key={`${idx}-${part}`}
            className="bg-[#FFE299] text-[var(--color-primary-dark)] font-semibold px-0.5 rounded-[2px]"
          >
            {part}
          </mark>
        ) : (
          <span key={`${idx}-${part}`}>{part}</span>
        ),
      )}
    </>
  );
}
