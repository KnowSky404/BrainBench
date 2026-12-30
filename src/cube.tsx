export function Cube() {
  const colors = [
    ["#15cdbc", "#00a99e", "#00887e"],
    ["#85edcb", "#52d6ab", "#33ba94"],
    ["#ffe96a", "#ffce32", "#f0b517"],
  ];
  function block(x: number, y: number, c: number, k: string) {
    const [top, left, right] = colors[c];
    return (
      <g
        key={k}
        transform={`translate(${x} ${y})`}
        stroke="#063c4114"
        strokeLinejoin="round"
      >
        <path fill={left} d="M-26 0 0 14V44L-26 30Z" />
        <path fill={right} d="M26 0 0 14V44L26 30Z" />
        <path fill={top} d="M0 -14 26 0 0 14 -26 0Z" />
      </g>
    );
  }
  const blocks = [];
  for (let z = 0; z < 3; z++)
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        blocks.push(
          block(
            235 + (i - j) * 26,
            150 + (i + j) * 14 - z * 30,
            [
              0, 1, 0, 1, 0, 2, 0, 0, 1, 1, 0, 1, 0, 1, 0, 2, 0, 1, 0, 2, 1, 0,
              0, 0, 1, 2, 1,
            ][9 * z + 3 * i + j],
            "" + z + i + j,
          ),
        );
      }
  return (
    <svg className="cube" aria-hidden viewBox="0 0 470 310">
      <path
        d="M235 40V280 M60 70L405 255 M65 255L405 70 M65 145H412"
        stroke="white"
        strokeWidth="2"
        strokeDasharray="6 5"
      />
      {blocks}
      {[
        [83, 63, 0],
        [57, 77, 0],
        [83, 33, 0],
        [209, 27, 2],
        [235, 13, 2],
        [183, 41, 2],
        [373, 53, 1],
        [373, 23, 1],
        [399, 67, 1],
        [66, 155, 2],
        [401, 150, 0],
        [87, 234, 1],
        [113, 220, 1],
        [113, 190, 1],
        [383, 222, 2],
        [357, 236, 2],
        [383, 192, 2],
        [235, 260, 0],
      ].map(([x, y, c], i) => block(x, y, c, "f" + i))}
    </svg>
  );
}
