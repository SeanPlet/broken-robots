import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import pencilArt from "../assets/ui/pencil.webp";
import paintArt from "../assets/ui/paint.webp";
import eraserArt from "../assets/ui/eraser.webp";
import { books } from "../data/facts.ts";
import { PAGE, pour } from "../sketch/fill.ts";
import { paintTile, random, TILE } from "../sketch/paint.ts";
import { Icon } from "../ui.tsx";
import { lamp, RoomLife } from "../room-life.tsx";
import "./try-a-doodle.css";

/** Where this wall's lamp hangs, and the dust in its light. */
const room = lamp(0.04, 0.5);

// The game's crayons and brush sizes (core/drawing/doodle_palette.gd), on a
// page the size of the game's drawing page.
const crayons = [
  ["black", "#2b2622", "Black"],
  ["grey", "#8d8a86", "Grey"],
  ["white", "#fffdf6", "White"],
  ["tan", "#d9a877", "Tan"],
  ["brown", "#7a4b2c", "Brown"],
  ["red", "#d23b33", "Red"],
  ["orange", "#ee7f2d", "Orange"],
  ["yellow", "#f6c62f", "Yellow"],
  ["light_green", "#8cc63f", "Light green"],
  ["green", "#3b8f44", "Green"],
  ["teal", "#2a9d95", "Teal"],
  ["light_blue", "#74b9e6", "Light blue"],
  ["blue", "#2f66c4", "Blue"],
  ["navy", "#27365f", "Navy"],
  ["purple", "#7b4bb0", "Purple"],
  ["pink", "#ee82ab", "Pink"],
] as const;
const sizes = { S: 4, M: 10, L: 24 } as const;
type Size = keyof typeof sizes;
type Tool = "pencil" | "paint" | "eraser";

// The game's tray, in its order (ui/components/tool_tray.gd).
const tools: { id: Tool; name: string; art: string; tip?: string }[] = [
  { id: "pencil", name: "Pencil", art: pencilArt },
  {
    id: "paint",
    name: "Paint",
    art: paintArt,
    tip: "Fill an area with this colour",
  },
  { id: "eraser", name: "Eraser", art: eraserArt },
];

// Every book's possible first pictures, in the game's own words.
const prompts = books.flatMap((book) => book.firstPrompts);

type Point = { x: number; y: number };
/** A line of crayon, or the eraser's path. */
type Line = {
  kind: "crayon" | "eraser";
  colour: string;
  width: number;
  seed: number;
  points: Point[];
};
/** Paint poured: an area filled ("fill") or solid crayon recoloured ("wax"). */
type Poured = { kind: "fill" | "wax"; colour: string; rects: Int32Array };
type Stroke = Line | Poured | { kind: "clear" };

/** The page's layers: paint lies under the crayon, as in the game. */
interface Layers {
  lines: CanvasRenderingContext2D;
  paint: CanvasRenderingContext2D;
  scratch: CanvasRenderingContext2D;
  mask: CanvasRenderingContext2D;
}

function surface() {
  const canvas = document.createElement("canvas");
  canvas.width = PAGE.width;
  canvas.height = PAGE.height;
  return canvas.getContext("2d")!;
}

const patterns = new Map<string, CanvasPattern | null>();
function paintPattern(context: CanvasRenderingContext2D, colour: string) {
  if (!patterns.has(colour)) {
    const tile = document.createElement("canvas");
    tile.width = TILE;
    tile.height = TILE;
    tile
      .getContext("2d")!
      .putImageData(new ImageData(paintTile(colour), TILE, TILE), 0, 0);
    patterns.set(colour, context.createPattern(tile, "repeat"));
  }
  return patterns.get(colour) ?? colour;
}

/** Puts one step of the drawing on the page. */
function apply(layers: Layers, stroke: Stroke) {
  const { lines, paint } = layers;
  switch (stroke.kind) {
    case "clear":
      lines.clearRect(0, 0, PAGE.width, PAGE.height);
      paint.clearRect(0, 0, PAGE.width, PAGE.height);
      return;
    case "eraser":
      // The rubber lifts crayon and paint alike.
      trace(lines, stroke, "destination-out");
      trace(paint, stroke, "destination-out");
      return;
    case "crayon":
      crayon(layers.scratch, stroke, lines);
      return;
    default:
      pourOn(layers, stroke);
  }
}

/** Waxy crayon with paper showing through: drawn whole on the scratch layer,
    its tiny gaps punched out, then laid on the page. */
function crayon(
  scratch: CanvasRenderingContext2D,
  stroke: Line,
  target: CanvasRenderingContext2D,
) {
  scratch.clearRect(0, 0, PAGE.width, PAGE.height);
  trace(scratch, stroke, "source-over");
  // The paper's tooth: tiny gaps where the wax skipped.
  const next = random(stroke.seed);
  scratch.save();
  scratch.globalCompositeOperation = "destination-out";
  scratch.fillStyle = "rgb(0 0 0 / 0.55)";
  const points = stroke.points;
  for (let index = 0; index < points.length; index++) {
    const from = points[Math.max(0, index - 1)];
    const to = points[index];
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const specks = Math.ceil(Math.max(length, 1) * stroke.width * 0.035);
    for (let speck = 0; speck < specks; speck++) {
      const along = next();
      const across = (next() - 0.5) * stroke.width;
      // Spread across the stroke, at right angles to its direction.
      const angle = length
        ? Math.atan2(to.y - from.y, to.x - from.x) + Math.PI / 2
        : next() * Math.PI * 2;
      const x = from.x + (to.x - from.x) * along + Math.cos(angle) * across;
      const y = from.y + (to.y - from.y) * along + Math.sin(angle) * across;
      scratch.fillRect(x, y, 0.8 + next() * 1.6, 0.8 + next() * 1.2);
    }
  }
  scratch.restore();
  target.drawImage(scratch.canvas, 0, 0);
}

/** The stroke's path, round at the ends and corners. */
function trace(
  context: CanvasRenderingContext2D,
  stroke: Line,
  operation: GlobalCompositeOperation,
) {
  context.save();
  context.globalCompositeOperation = operation;
  context.lineCap = "round";
  context.lineJoin = "round";
  context.lineWidth = stroke.width;
  context.strokeStyle = stroke.colour;
  context.fillStyle = stroke.colour;
  const [first, ...rest] = stroke.points;
  context.beginPath();
  if (!rest.length) {
    context.arc(first.x, first.y, stroke.width / 2, 0, Math.PI * 2);
    context.fill();
  } else {
    context.moveTo(first.x, first.y);
    for (const point of rest) context.lineTo(point.x, point.y);
    context.stroke();
  }
  context.restore();
}

/** Paint poured: it takes the area's place under the lines, or gives solid
    crayon its colour and leaves its shape. */
function pourOn(layers: Layers, stroke: Poured) {
  const { mask, paint, lines } = layers;
  mask.clearRect(0, 0, PAGE.width, PAGE.height);
  mask.fillStyle = "#000";
  const r = stroke.rects;
  for (let index = 0; index < r.length; index += 4)
    mask.fillRect(r[index], r[index + 1], r[index + 2], r[index + 3]);
  mask.save();
  mask.globalCompositeOperation = "source-in";
  mask.fillStyle =
    stroke.kind === "fill" ? paintPattern(mask, stroke.colour) : stroke.colour;
  mask.fillRect(0, 0, PAGE.width, PAGE.height);
  mask.restore();
  if (stroke.kind === "wax") {
    lines.save();
    lines.globalCompositeOperation = "source-atop";
    lines.drawImage(mask.canvas, 0, 0);
    lines.restore();
    return;
  }
  // Earlier paint in the area makes way for the new colour.
  paint.save();
  paint.globalCompositeOperation = "destination-out";
  for (let index = 0; index < r.length; index += 4)
    paint.fillRect(r[index], r[index + 1], r[index + 2], r[index + 3]);
  paint.restore();
  paint.drawImage(mask.canvas, 0, 0);
}

/**
 * A little sketchpad dressed as the game's drawing page, with its crayons,
 * sizes, paint and tools. It is only a sketchpad: nothing looks at the
 * drawing and nothing leaves the visitor's device unless they save it.
 */
export function TryADoodle() {
  const linesCanvas = useRef<HTMLCanvasElement>(null);
  const paintCanvas = useRef<HTMLCanvasElement>(null);
  const wet = useRef<HTMLCanvasElement>(null);
  const extra = useRef<Pick<Layers, "scratch" | "mask"> | null>(null);
  const strokes = useRef<Stroke[]>([]);
  const undone = useRef<Stroke[]>([]);
  const current = useRef<Line | null>(null);
  const [tool, setTool] = useState<Tool>("pencil");
  const [crayonChoice, setCrayon] = useState<(typeof crayons)[number]>(
    crayons[5],
  );
  const [size, setSize] = useState<Size>("M");
  const [counts, setCounts] = useState({ done: 0, undone: 0 });
  const [prompt, setPrompt] = useState(0);
  // The keyboard's crayon, shown only while the keyboard is drawing.
  const [cursor, setCursor] = useState({
    x: PAGE.width / 2,
    y: PAGE.height / 2,
    down: false,
    shown: false,
  });
  const helpId = useId();

  const sync = useCallback(
    () =>
      setCounts({
        done: strokes.current.length,
        undone: undone.current.length,
      }),
    [],
  );

  const layers = useCallback((): Layers | null => {
    // Read back on every pour, so kept in memory rather than on the GPU.
    const options: CanvasRenderingContext2DSettings = {
      willReadFrequently: true,
    };
    const lines = linesCanvas.current?.getContext("2d", options);
    const paint = paintCanvas.current?.getContext("2d", options);
    if (!lines || !paint) return null;
    extra.current ??= { scratch: surface(), mask: surface() };
    return { lines, paint, ...extra.current };
  }, []);

  const redraw = useCallback(() => {
    const ready = layers();
    if (!ready) return;
    ready.lines.clearRect(0, 0, PAGE.width, PAGE.height);
    ready.paint.clearRect(0, 0, PAGE.width, PAGE.height);
    for (const stroke of strokes.current) apply(ready, stroke);
  }, [layers]);

  // A new prompt for every visit, chosen once the page is live.
  useEffect(() => {
    setPrompt(Math.floor(Math.random() * prompts.length));
  }, []);

  function commit(stroke: Stroke) {
    strokes.current.push(stroke);
    undone.current = [];
    sync();
  }

  function pourAt(point: Point) {
    const ready = layers();
    if (!ready) return;
    const found = pour(
      ready.lines.getImageData(0, 0, PAGE.width, PAGE.height).data,
      ready.paint.getImageData(0, 0, PAGE.width, PAGE.height).data,
      point,
    );
    if (!found) return;
    const stroke: Stroke = {
      kind: found.kind === "wax" ? "wax" : "fill",
      colour: crayonChoice[1],
      rects: found.rects,
    };
    apply(ready, stroke);
    commit(stroke);
  }

  function begin(point: Point) {
    if (tool === "paint") {
      pourAt(point);
      return;
    }
    current.current = {
      kind: tool === "eraser" ? "eraser" : "crayon",
      colour: crayonChoice[1],
      width: tool === "eraser" ? sizes[size] * 2 : sizes[size],
      seed: Math.floor(Math.random() * 2 ** 31),
      points: [point],
    };
    showWet();
  }

  function extend(point: Point) {
    const stroke = current.current;
    if (!stroke) return;
    const last = stroke.points[stroke.points.length - 1];
    if (Math.hypot(point.x - last.x, point.y - last.y) < 1.5) return;
    stroke.points.push(point);
    showWet();
  }

  // The stroke being drawn lives on its own layer until it is finished; the
  // eraser works on the page straight away.
  function showWet() {
    const stroke = current.current;
    const layer = wet.current?.getContext("2d");
    const ready = layers();
    if (!stroke || !layer || !ready) return;
    if (stroke.kind === "eraser") {
      apply(ready, { ...stroke, points: stroke.points.slice(-2) });
      return;
    }
    layer.clearRect(0, 0, PAGE.width, PAGE.height);
    crayon(ready.scratch, stroke, layer);
  }

  function finish() {
    const stroke = current.current;
    if (!stroke) return;
    current.current = null;
    wet.current?.getContext("2d")?.clearRect(0, 0, PAGE.width, PAGE.height);
    commit(stroke);
    redraw();
  }

  function pagePoint(
    event: { clientX: number; clientY: number },
    box: DOMRect,
  ) {
    return {
      x: ((event.clientX - box.left) / box.width) * PAGE.width,
      y: ((event.clientY - box.top) / box.height) * PAGE.height,
    };
  }

  function down(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    setCursor((value) => ({ ...value, down: false, shown: false }));
    event.currentTarget.setPointerCapture(event.pointerId);
    begin(pagePoint(event, event.currentTarget.getBoundingClientRect()));
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (!current.current) return;
    const events = event.nativeEvent.getCoalescedEvents?.() ?? [
      event.nativeEvent,
    ];
    const box = event.currentTarget.getBoundingClientRect();
    for (const each of events) extend(pagePoint(each, box));
  }

  // Drawing with the keyboard: arrows move the crayon, Space puts it down or
  // lifts it, or pours the paint (the game can be played entirely from the
  // keyboard, too).
  function keys(event: KeyboardEvent<HTMLDivElement>) {
    const step = event.shiftKey ? 32 : 8;
    const offset = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    }[event.key];
    if (offset) {
      event.preventDefault();
      const x = Math.min(PAGE.width, Math.max(0, cursor.x + offset[0]));
      const y = Math.min(PAGE.height, Math.max(0, cursor.y + offset[1]));
      setCursor({ ...cursor, x, y, shown: true });
      if (cursor.down) extend({ x, y });
    } else if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      if (tool === "paint") {
        pourAt({ x: cursor.x, y: cursor.y });
        setCursor({ ...cursor, shown: true });
        return;
      }
      if (cursor.down) finish();
      else begin({ x: cursor.x, y: cursor.y });
      setCursor({ ...cursor, down: !cursor.down, shown: true });
    }
  }

  function focused(event: FocusEvent<HTMLDivElement>) {
    // Only a keyboard arrival shows the keyboard's crayon.
    let byKeyboard = false;
    try {
      byKeyboard = event.currentTarget.matches(":focus-visible");
    } catch {
      // A browser without :focus-visible shows it once a key is pressed.
    }
    if (byKeyboard) setCursor((value) => ({ ...value, shown: true }));
  }

  function pickTool(next: Tool) {
    if (cursor.down) finish();
    setCursor((value) => ({ ...value, down: false }));
    setTool(next);
  }

  function undo() {
    const stroke = strokes.current.pop();
    if (stroke) undone.current.push(stroke);
    redraw();
    sync();
  }

  function redo() {
    const stroke = undone.current.pop();
    if (stroke) strokes.current.push(stroke);
    redraw();
    sync();
  }

  function clear() {
    if (!strokes.current.length) return;
    commit({ kind: "clear" });
    redraw();
  }

  function save() {
    const drawing = linesCanvas.current;
    const painting = paintCanvas.current;
    if (!drawing || !painting) return;
    const page = surface();
    page.fillStyle = "#fbf2df";
    page.fillRect(0, 0, PAGE.width, PAGE.height);
    page.drawImage(painting, 0, 0);
    page.drawImage(drawing, 0, 0);
    page.canvas.toBlob((blob) => {
      if (!blob) return;
      const link = document.createElement("a");
      link.href = URL.createObjectURL(blob);
      link.download = "my-doodle.png";
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 1000);
    }, "image/png");
  }

  const empty =
    !strokes.current.length ||
    strokes.current[strokes.current.length - 1].kind === "clear";

  return (
    <section
      id="doodle"
      className="doodle-section"
      data-surface="wall"
      style={room.style}
      aria-labelledby="doodle-heading"
    >
      <RoomLife life={room.life} />
      <div className="doodle-section-inner">
        <p className="doodle-eyebrow">Try a doodle</p>
        <h2 id="doodle-heading" className="doodle-heading">
          Pick up a crayon.
        </h2>
        <p className="doodle-lede">
          A little sketchpad with the game&rsquo;s sixteen crayons, its three
          sizes and its paint. It isn&rsquo;t the game: nothing here looks at
          your drawing, and nothing leaves your device unless you save it.
        </p>

        <div className="sketch">
          <div className="sketch-page">
            <div className="sketch-prompt">
              <p aria-live="polite">
                <span className="doodle-underline">{prompts[prompt]}</span>
              </p>
              <button
                type="button"
                className="sketch-tool sketch-tool-small"
                onClick={() => setPrompt((prompt + 1) % prompts.length)}
              >
                <Icon name="next" />
                <span>Another</span>
              </button>
            </div>
            <div
              className="sketch-canvas"
              tabIndex={0}
              role="application"
              aria-label="Drawing page"
              aria-describedby={helpId}
              data-tool={tool}
              onPointerDown={down}
              onPointerMove={move}
              onPointerUp={finish}
              onPointerCancel={finish}
              onKeyDown={keys}
              onFocus={focused}
              onBlur={() => {
                if (cursor.down) finish();
                setCursor((value) => ({ ...value, down: false, shown: false }));
              }}
            >
              <canvas
                ref={paintCanvas}
                width={PAGE.width}
                height={PAGE.height}
                aria-hidden="true"
              />
              <canvas
                ref={linesCanvas}
                width={PAGE.width}
                height={PAGE.height}
                aria-hidden="true"
              />
              <canvas
                ref={wet}
                width={PAGE.width}
                height={PAGE.height}
                aria-hidden="true"
              />
              {cursor.shown && (
                <span
                  className="sketch-cursor"
                  data-down={cursor.down}
                  style={
                    {
                      left: `${(cursor.x / PAGE.width) * 100}%`,
                      top: `${(cursor.y / PAGE.height) * 100}%`,
                      "--size": `${(sizes[size] / PAGE.width) * 100}%`,
                    } as CSSProperties
                  }
                />
              )}
              {empty && (
                <p className="sketch-empty" aria-hidden="true">
                  Draw here
                </p>
              )}
            </div>
            <p id={helpId} className="sketch-help">
              Draw with a mouse, pen or finger. With the keyboard: arrow keys
              move the crayon (Shift moves faster), Space puts it down or lifts
              it, or pours the paint.
            </p>
          </div>

          <div className="sketch-tools doodle-panel" data-kind="wood">
            <div className="sketch-group" role="group" aria-label="Tool">
              {tools.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  className="sketch-tool"
                  aria-pressed={tool === entry.id}
                  title={entry.tip}
                  onClick={() => pickTool(entry.id)}
                >
                  <img
                    src={entry.art}
                    alt=""
                    width="120"
                    height="120"
                    loading="lazy"
                  />
                  <span>{entry.name}</span>
                </button>
              ))}
            </div>

            <div
              className="sketch-swatches"
              role="radiogroup"
              aria-label="Crayon colour"
            >
              {crayons.map((entry) => (
                <button
                  key={entry[0]}
                  type="button"
                  role="radio"
                  aria-checked={crayonChoice[0] === entry[0]}
                  aria-label={entry[2]}
                  title={entry[2]}
                  className="sketch-swatch"
                  style={{ "--crayon": entry[1] } as CSSProperties}
                  onClick={() => {
                    setCrayon(entry);
                    // A new colour puts the eraser down (tool_tray.gd).
                    if (tool === "eraser") pickTool("pencil");
                  }}
                />
              ))}
            </div>
            <p className="sketch-colour" aria-hidden="true">
              {crayonChoice[2]}
            </p>

            <div className="sketch-group" role="group" aria-label="Size">
              {(Object.keys(sizes) as Size[]).map((name) => (
                <button
                  key={name}
                  type="button"
                  className="sketch-tool sketch-size"
                  aria-pressed={size === name}
                  aria-label={{ S: "Small", M: "Medium", L: "Large" }[name]}
                  onClick={() => {
                    setSize(name);
                    // A brush puts the paint down (tool_tray.gd).
                    if (tool === "paint") pickTool("pencil");
                  }}
                >
                  <span
                    className="sketch-size-dot"
                    style={
                      { "--dot": `${sizes[name] / 2 + 3}px` } as CSSProperties
                    }
                  />
                  <span aria-hidden="true">{name}</span>
                </button>
              ))}
            </div>

            <div className="sketch-group" role="group" aria-label="Changes">
              <button
                type="button"
                className="sketch-tool"
                onClick={undo}
                disabled={!counts.done}
              >
                <Icon name="undo" />
                <span>Undo</span>
              </button>
              <button
                type="button"
                className="sketch-tool"
                onClick={redo}
                disabled={!counts.undone}
              >
                <Icon name="redo" />
                <span>Redo</span>
              </button>
              <button
                type="button"
                className="sketch-tool"
                onClick={clear}
                disabled={empty}
              >
                <Icon name="clear" />
                <span>Clear</span>
              </button>
            </div>

            <button
              type="button"
              className="doodle-button sketch-save"
              data-kind="leaf"
              onClick={save}
              disabled={empty}
            >
              <Icon name="folder" />
              Save picture
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
