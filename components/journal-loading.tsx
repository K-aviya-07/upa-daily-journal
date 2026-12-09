import { Logomark } from "./identity";
export function JournalLoading({ small = false }: { small?: boolean }) {
  return (
    <div
      className={small ? "loadSheet compactLoad" : "loadSheet"}
      role="status"
      aria-live="polite"
    >
      <Logomark animated />
      <p>Opening your journal…</p>
      <span className="loadLine" aria-hidden="true" />
    </div>
  );
}
