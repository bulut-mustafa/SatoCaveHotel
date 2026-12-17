// Rolling-letter hover (Casa Tori "mt-roll"). CSS only: styles live in app/globals.css (.roll).
// The parent link/button triggers it on hover. Screen readers get the plain text.
export function RollText({ children }: { children: string }) {
  const chars = Array.from(children)
  const line = (cls: string) => (
    <span className={`roll__line ${cls}`} aria-hidden>
      {chars.map((c, i) => (
        <span key={i} className="roll__c" style={{ "--i": i } as React.CSSProperties}>
          {c === " " ? "\u00A0" : c}
        </span>
      ))}
    </span>
  )
  return (
    <span className="roll">
      <span className="sr-only">{children}</span>
      {line("roll__line--a")}
      {line("roll__line--b")}
    </span>
  )
}
