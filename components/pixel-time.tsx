// Digits on a grid 4 wide and 7 tall. Each row is read as four bits.
const DIGITS: Record<string, number[]> = {
  "0": [15, 9, 9, 9, 9, 9, 15],
  "1": [2, 6, 2, 2, 2, 2, 7],
  "2": [15, 1, 1, 15, 8, 8, 15],
  "3": [15, 1, 1, 7, 1, 1, 15],
  "4": [9, 9, 9, 15, 1, 1, 1],
  "5": [15, 8, 8, 15, 1, 1, 15],
  "6": [15, 8, 8, 15, 9, 9, 15],
  "7": [15, 1, 1, 2, 2, 4, 4],
  "8": [15, 9, 9, 15, 9, 9, 15],
  "9": [15, 9, 9, 15, 1, 1, 15],
  "-": [0, 0, 0, 15, 0, 0, 0],
};
const COLUMNS = [0, 5, 12, 17];

/** A clock made of pixels. The colon blinks with the seconds. */
export function PixelTime({ time, lit }: { time: string | null; lit: boolean }) {
  const digits = (time ?? "--:--").replace(":", "");
  return (
    <svg viewBox="0 0 21 7" fill="currentColor" role="img" aria-label={time ?? "Loading time"}>
      {[...digits].map((digit, i) =>
        DIGITS[digit].flatMap((bits, y) =>
          [0, 1, 2, 3]
            .filter((x) => bits & (8 >> x))
            .map((x) => (
              <rect key={`${i}-${x}-${y}`} x={COLUMNS[i] + x + 0.04} y={y + 0.04} width="0.92" height="0.92" />
            )),
        ),
      )}
      <g opacity={lit ? 1 : 0.15}>
        <rect x="10.04" y="2.04" width="0.92" height="0.92" />
        <rect x="10.04" y="4.04" width="0.92" height="0.92" />
      </g>
    </svg>
  );
}
