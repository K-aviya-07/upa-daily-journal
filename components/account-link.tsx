import { CircleUserRound } from "lucide-react";

export function AccountLink({
  mode,
  email,
}: {
  mode: string;
  email?: string | null;
}) {
  const title = mode === "local" ? "Sign in" : "Account";
  return (
    <a
      className="accountLink"
      href="/login"
      aria-label={title}
      title={email ?? title}
    >
      <CircleUserRound size={18} aria-hidden="true" />
      <span>
        <strong>{title}</strong>
        {mode === "account" && email && <small>{email}</small>}
      </span>
    </a>
  );
}
