# HS Architect AI · Geometry

An offline toolkit for early architectural sketches. This standalone JavaScript module comes from the HS Architect AI prototype for Archicad. It runs locally without Archicad, AI credentials, external services or dependencies. The native add-on and AI integration are outside this repository.

**По-русски** — скачайте ZIP из меню Code, распакуйте архив и откройте demo.html. Выберите комнаты или банкетный зал и введите размеры в метрах. В режиме комнат можно переключаться между найденными вариантами.

## Try it

Download and extract the repository. Open [demo.html](demo.html) in a browser with geometry.js alongside it. The interface is in Russian. For a reproducible example, select the banquet hall (Банкетный зал) and set width to 20 m and depth to 14 m. The resulting grid has 24 tables and 144 seats under the demo assumptions.

For scripting, run Node.js from the repository directory. No install step is needed.

```js
const g = require('./geometry.js');
const lot = g.polygon([[0,0], [20,0], [20,30], [0,30]]);
console.log(lot.area, lot.perimeter); // 600 m², 100 m

const hall = g.banquet(20, 14, 1.8, 0.9, 0.55, 1.1, 1.1, 0.6);
if (hall) require('node:fs').writeFileSync('hall.svg', g.drawing(hall));
```

## API

Use metres and square metres. Work in a local Cartesian coordinate system.

- **polygon(points)** accepts 3–300 ordered [x,y] pairs. Omit the repeated closing vertex. Returns area, perimeter and edge lengths. Throws on crossings, duplicate adjacent vertices or degenerate area.
- **layouts(width, depth, outerWall, partition, corridor, minSide, rooms)** searches two rows separated by a corridor. Pass 2–12 objects such as {name: "Study", area: 12}. Returns up to three candidates ranked by proportions and excess area. An empty array means the heuristic found no fit.
- **banquet(width, depth, tableLength, tableWidth, chairDepth, perimeterGap, aisle, seatPitch)** compares two uniform grid orientations with seats along both long sides. Returns a plan with items and count, or null for rejected parameters or excessive grid size.
- **drawing(plan)** converts a trusted plan from either solver into SVG markup.
- **overlap(a,b)** checks axis-aligned boxes with xMin, xMax and corresponding y and z bounds. Face contact is excluded.
- **mask(a,b)** compares equal-sized RGBA buffers, writes a colour overlay into the first buffer and returns added, removed and union pixel counts. Copy the first buffer to preserve it.

## Limits and testing

These are schematic estimates. Door swings, structural constraints, accessibility, egress and local occupancy rules require separate review. Grid counts may miss mixed orientations.

Run `node test.js` (tested with Node.js 24). Tests cover layout bounds, minimum areas, clearances, SVG escaping, site geometry, bounding boxes and a 4K mask. For bug reports include dimensions, expected results and a minimal synthetic example. Keep client drawings private.

MIT license for the files in this repository.
