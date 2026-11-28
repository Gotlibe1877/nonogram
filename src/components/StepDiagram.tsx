type Variant = "numbers" | "overlap" | "crosses";

const CELL = 22;
const PAD = 6;
const CLUE_W = 54;
const N = 10;
const GRID_X = PAD + CLUE_W;
const GRID_Y = 16;
const W = GRID_X + N * CELL + PAD;
const H = GRID_Y + CELL + 18;

const x = (index: number) => GRID_X + index * CELL;

const cells = Array.from({ length: N }, (_, index) => index);

const states: Record<
  Variant,
  { clue: string; on: number[]; cross: number[]; brackets?: boolean }
> = {
  numbers: { clue: "3 2", on: [0, 1, 2, 4, 5], cross: [] },
  overlap: { clue: "7", on: [3, 4, 5, 6], cross: [], brackets: true },
  crosses: { clue: "3 2", on: [0, 1, 2, 4, 5], cross: [3, 6, 7, 8, 9] },
};

export function StepDiagram({
  variant,
  label,
}: {
  variant: Variant;
  label: string;
}) {
  const state = states[variant];

  return (
    <figure className="step__figure">
      <svg
        className="diagram"
        viewBox={`0 0 ${W} ${H}`}
        role="img"
        aria-label={label}
      >
        <text
          className="diagram__clue"
          x={GRID_X - 8}
          y={GRID_Y + 15}
          textAnchor="end"
        >
          {state.clue}
        </text>

        {state.brackets ? (
          <g className="diagram__brackets" aria-hidden="true">
            <path d={`M ${x(0)} 13 V 10 H ${x(7)} V 13`} />
            <path d={`M ${x(3)} 41 V 44 H ${x(10)} V 41`} />
          </g>
        ) : null}

        <g>
          {cells.map((index) => (
            <rect
              key={index}
              className={
                state.on.includes(index)
                  ? "diagram__cell diagram__cell--on"
                  : "diagram__cell"
              }
              x={x(index)}
              y={GRID_Y}
              width={CELL}
              height={CELL}
            />
          ))}

          {cells.slice(1).map((index) => (
            <line
              key={index}
              className="diagram__line"
              x1={x(index)}
              y1={GRID_Y}
              x2={x(index)}
              y2={GRID_Y + CELL}
            />
          ))}

          <rect
            className="diagram__frame"
            x={x(0)}
            y={GRID_Y}
            width={N * CELL}
            height={CELL}
          />

          {state.cross.map((index) => (
            <g key={index} className="diagram__cross">
              <line
                x1={x(index) + 6}
                y1={GRID_Y + 6}
                x2={x(index) + CELL - 6}
                y2={GRID_Y + CELL - 6}
              />
              <line
                x1={x(index) + CELL - 6}
                y1={GRID_Y + 6}
                x2={x(index) + 6}
                y2={GRID_Y + CELL - 6}
              />
            </g>
          ))}
        </g>
      </svg>
    </figure>
  );
}
