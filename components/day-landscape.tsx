type Point = { x: number; y: number };

const farRange =
  "M-20 207 71 142 98 150 178 91 203 102 245 67 276 93 301 86 375 149 415 116 441 131 506 70 534 88 553 77 666 159V338H-20Z";
const nearRange =
  "M-20 232 94 159 111 165 179 122 197 131 237 103 299 159 317 152 357 179 421 137 449 147 493 102 516 118 550 102 666 177V338H-20Z";
const middleHill =
  "M-20 214C56 166 108 185 171 198S266 216 332 182 441 156 489 164 586 132 660 131V331H-20Z";
const foreground =
  "M-20 255C69 231 112 207 192 216S293 244 365 217 416 176 490 181 590 143 660 152V333H-20Z";
const trail =
  "M-12 304C22 302 38 300 70 282S131 272 145 263 162 245 192 243 269 244 293 251 310 253 323 251 341 238 361 230 407 217 424 201 447 201 470 202 514 188 550 172 604 167 662 153";

const trees = [
  [-2, 229, 1.2],
  [13, 224, 0.88],
  [24, 221, 0.61],
  [98, 204, 0.52],
  [105, 202, 0.7],
  [112, 203, 0.43],
  [346, 208, 0.46],
  [353, 207, 0.72],
  [361, 205, 0.42],
  [477, 180, 0.58],
  [485, 180, 0.78],
  [493, 179, 0.48],
  [588, 158, 0.6],
  [597, 157, 0.85],
  [607, 155, 0.54],
];

/* A set of carved-print layers keeps the illustration crisp at every screen size. */
export function DayLandscape({
  points,
  active,
}: {
  points: readonly Point[];
  active: number;
}) {
  const selected = points[active];
  return (
    <svg
      className="dayLandscape"
      viewBox="0 0 640 320"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <clipPath id="upa-far">
          <path d={farRange} />
        </clipPath>
        <clipPath id="upa-near">
          <path d={nearRange} />
        </clipPath>
        <clipPath id="upa-middle">
          <path d={middleHill} />
        </clipPath>
        <clipPath id="upa-front">
          <path d={foreground} />
        </clipPath>
        <g id="upa-pine">
          <path
            d="M0 0V-23M-6 -5 0 -12 6 -6M-5 -10 0 -16 5 -10M-3 -15 0 -20 3 -15"
            fill="none"
            stroke="currentColor"
            strokeLinecap="round"
            strokeWidth="1.7"
          />
        </g>
      </defs>
      <path fill="#b6cee7" d="M0 0h640v320H0z" />
      <g stroke="#829fc1" fill="none" strokeWidth=".95">
        <circle cx="425" cy="92" r="72" />
        <circle cx="425" cy="92" r="81" />
        <path d="M0 84h94m8 0h47M41 92h82m415-29h102M564 71h85M0 117h34" />
      </g>
      <circle cx="425" cy="92" r="58" fill="#ffdc73" />
      <path d={farRange} fill="#809fc6" />
      <g
        clipPath="url(#upa-far)"
        fill="none"
        stroke="#547ea9"
        strokeWidth="1.5"
      >
        {Array.from({ length: 19 }, (_, i) => (
          <path
            key={i}
            transform={`translate(${i * 4},${i * 5})`}
            d="M-60 171 56 136 108 145 172 90 206 97 243 64 228 99 214 109 199 130M257 77l34 44 16 3 56 55M408 124l24 20 72-76-16 35-27 36M560 76l40 54 64 20"
          />
        ))}
      </g>
      <path d={nearRange} fill="#567dab" />
      <g
        clipPath="url(#upa-near)"
        stroke="#94b5d3"
        fill="none"
        strokeWidth="1.45"
      >
        {Array.from({ length: 16 }, (_, i) => (
          <path
            key={i}
            transform={`translate(${-i * 4},${i * 4})`}
            d="m1 216 91-58-10 17-20 20m41-21 76-55-21 36-28 21m57-27 50-49-11 29-27 23-9 22m92-24 15 16 18 6m58-6 50-29-17 22m50-12 38-48-9 26-22 22m69-35 14-14-6 18"
          />
        ))}
      </g>
      <path d={middleHill} fill="#365e8b" />
      <g
        clipPath="url(#upa-middle)"
        stroke="#7f9fc0"
        fill="none"
        strokeWidth="1.1"
      >
        {Array.from({ length: 20 }, (_, i) => (
          <path
            key={i}
            transform={`translate(0,${i * 4.3})`}
            d="M-21 216C55 173 107 183 172 201S276 215 341 182 445 161 493 166 590 136 660 135"
          />
        ))}
      </g>
      <path d={foreground} fill="#19395f" />
      <g
        clipPath="url(#upa-front)"
        stroke="#3b5d85"
        strokeWidth="1.4"
        fill="none"
      >
        {Array.from({ length: 25 }, (_, i) => (
          <path
            key={i}
            transform={`translate(0,${i * 5.7})`}
            d="M-28 258C44 247 109 210 171 216S268 239 306 235 357 225 390 205 437 182 474 184 545 178 579 166 619 153 666 156"
          />
        ))}
      </g>
      <g color="#173657">
        {trees.map(([x, y, s], i) => (
          <use
            key={i}
            href="#upa-pine"
            transform={`translate(${x} ${y}) scale(${s})`}
          />
        ))}
      </g>
      <path d={trail} fill="none" stroke="#102e53" strokeWidth="6" />
      <path
        className="printedTrail"
        d={trail}
        fill="none"
        stroke="#ffe299"
        strokeWidth="2.9"
        strokeLinecap="round"
        strokeDasharray="1 7"
      />
      {points.map(({ x, y }, i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r="4.6"
          fill="#163559"
          stroke="#ffe299"
          strokeWidth="2"
        />
      ))}
      <g
        className="trailPosition"
        style={{ transform: `translate(${selected.x}px,${selected.y}px)` }}
      >
        <circle r="10" fill="#ffdc73" stroke="#163559" strokeWidth="2.5" />
        <circle r="3" fill="#163559" />
      </g>
    </svg>
  );
}
