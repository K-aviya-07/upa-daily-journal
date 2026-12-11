"use client";

type WellnessTreeProps = {
  score: number;
};

export default function WellnessTree({
  score,
}: WellnessTreeProps) {
  const level =
    score >= 75
      ? "healthy"
      : score >= 50
      ? "growing"
      : score >= 25
      ? "small"
      : "dry";

  return (
    <div className="rounded-xl border p-4 bg-white">
      <h2 className="font-bold text-lg mb-3">
        Wellness Tree
      </h2>

      <div className="flex justify-center">
        <svg width="220" height="260">
          <rect
            x="95"
            y="140"
            width="30"
            height="90"
            fill="#7b4f2c"
          />

          {level === "dry" && (
            <>
              <line
                x1="110"
                y1="140"
                x2="80"
                y2="100"
                stroke="#7b4f2c"
                strokeWidth="6"
              />
              <line
                x1="110"
                y1="140"
                x2="140"
                y2="95"
                stroke="#7b4f2c"
                strokeWidth="6"
              />
            </>
          )}

          {level === "small" && (
            <>
              <circle
                cx="110"
                cy="110"
                r="35"
                fill="#90ee90"
              />
            </>
          )}

          {level === "growing" && (
            <>
              <circle
                cx="90"
                cy="105"
                r="30"
                fill="#4caf50"
              />
              <circle
                cx="135"
                cy="105"
                r="30"
                fill="#4caf50"
              />
              <circle
                cx="112"
                cy="80"
                r="35"
                fill="#4caf50"
              />
            </>
          )}

          {level === "healthy" && (
            <>
              <circle
                cx="75"
                cy="105"
                r="35"
                fill="#2e7d32"
              />
              <circle
                cx="145"
                cy="105"
                r="35"
                fill="#2e7d32"
              />
              <circle
                cx="110"
                cy="70"
                r="45"
                fill="#2e7d32"
              />
              <circle
                cx="110"
                cy="120"
                r="35"
                fill="#388e3c"
              />
            </>
          )}
        </svg>
      </div>

      <p className="text-center mt-2">
        Wellness Score: <strong>{score}</strong>
      </p>
    </div>
  );
}
