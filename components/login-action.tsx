"use client";
import { useEffect, useState } from "react";
import { BookOpen, KeyRound } from "lucide-react";

export function LoginAction({
  href,
  signedIn,
}: {
  href: string;
  signedIn: boolean;
}) {
  const [leaving, setLeaving] = useState(false);
  useEffect(() => {
    const reset = () => setLeaving(false);
    window.addEventListener("pageshow", reset);
    return () => window.removeEventListener("pageshow", reset);
  }, []);
  return (
    <div className="accountActions">
      <a
        href={href}
        target="_top"
        className="solidLink"
        onClick={(e) => {
          if (!e.ctrlKey && !e.metaKey && !e.shiftKey && !e.altKey)
            setLeaving(true);
        }}
      >
        {signedIn ? <BookOpen size={17} /> : <KeyRound size={17} />}{" "}
        {signedIn ? "Open my journal" : "Continue to sign in"}
      </a>
      {leaving && (
        <span role="status">
          {signedIn ? "Opening your journal…" : "Opening secure sign-in…"}
        </span>
      )}
    </div>
  );
}
