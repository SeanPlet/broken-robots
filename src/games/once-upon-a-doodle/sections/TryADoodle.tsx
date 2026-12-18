import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent,
} from "react";
import pencilArt from "../assets/ui/pencil.webp";
import eraserArt from "../assets/ui/eraser.webp";
import { books } from "../data/facts.ts";
import { Icon } from "../ui.tsx";
import "./try-a-doodle.css";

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
const PAGE = { width: 1024, height: 768 };

// Every book's possible first pictures, in the game's own words.
const prompts = books.flatMap((book) => book.firstPrompts);

interface Stroke {
  kind: "crayon" | "eraser" | "clear";
  colour: string;
  width: number;
  seed: number;
  points: { x: number; y: number }[];
}

/** A small, repeatable random sequence, so redrawn strokes look the same. */
function random(seed: number) {
  let state = seed >>> 0 || 1;
  return () => {
    state ^= state << 13;
    state ^= state >>> 17;
    state ^= state << 5;
    return (state >>> 0) / 4294967296;
  };
}

/** Draws one stroke: waxy crayon with paper showing through, or the eraser. */
function paint(
  target: CanvasRenderingContext2D,
  scratch: CanvasRenderingContext2D,
  stroke: Stroke,
) {
  if (stroke.kind === "clear") {
    target.clearRect(0, 0, PAGE.width, PAGE.height);
    return;
  }
  const context = stroke.kind === "eraser" ? target : scratch;
  if (stroke.kind === "crayon")
    scratch.clearRect(0, 0, PAGE.width, PAGE.height);
  context.save();
  context.lineCap = "round";
  context.lineJoin = "round";
  context.lineWidth = stroke.width;
  context.strokeStyle = stroke.colour;
  context.fillStyle = stroke.colour;
  if (stroke.kind === "eraser")
    context.globalCompositeOperation = "destination-out";
  const [first, ...rest] = stroke.points;
  if (!rest.length) {
    context.beginPath();
    context.arc(first.x, first.y, stroke.width / 2, 0, Math.PI * 2);
    context.fill();
  } else {
    context.beginPath();
    context.moveTo(first.x, first.y);
    for (const point of rest) context.lineTo(point.x, point.y);
    context.stroke();
  }
  context.restore();
  if (stroke.kind === "eraser") return;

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

/**
 * A little sketchpad dressed as the game's drawing page, with its crayons,
 * sizes and tools. It is only a sketchpad: nothing looks at the drawing and
 * nothing leaves the visitor's device unless they save it.
 */
export function TryADoodle() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const wet = useRef<HTMLCanvasElement>(null);
  const scratch = useRef<CanvasRenderingContext2D | null>(null);
  const strokes = useRef<Stroke[]>([]);
  const undone = useRef<Stroke[]>([]);
  const current = useRef<Stroke | null>(null);
  const [tool, setTool] = useState<"crayon" | "eraser">("crayon");
  const [crayon, setCrayon] = useState<(typeof crayons)[number]>(crayons[5]);
  const [size, setSize] = useState<Size>("M");
  const [counts, setCounts] = useState({ done: 0, undone: 0 });
  const [prompt, setPrompt] = useState(0);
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

  const contexts = useCallback(() => {
    const main = canvas.current?.getContext("2d");
    if (!main) return null;
    if (!scratch.current) {
      const surface = document.createElement("canvas");
      surface.width = PAGE.width;
      surface.height = PAGE.height;
      scratch.current = surface.getContext("2d");
    }
    return scratch.current ? { main, scratch: scratch.current } : null;
  }, []);

  const redraw = useCallback(() => {
    const ready = contexts();
    if (!ready) return;
    ready.main.clearRect(0, 0, PAGE.width, PAGE.height);
    for (const stroke of strokes.current)
      paint(ready.main, ready.scratch, stroke);
  }, [contexts]);

  // A new prompt for every visit, chosen once the page is live.
  useEffect(() => {
    setPrompt(Math.floor(Math.random() * prompts.length));
  }, []);

  function begin(point: { x: number; y: number }) {
    current.current = {
      kind: tool,
      colour: crayon[1],
      width: tool === "eraser" ? sizes[size] * 2 : sizes[size],
      seed: Math.floor(Math.random() * 2 ** 31),
      points: [point],
    };
    showWet();
  }

  function extend(point: { x: number; y: number }) {
    const stroke = current.current;
    if (!stroke) return;
    const last = stroke.points[stroke.points.length - 1];
    if (Math.hypot(point.x - last.x, point.y - last.y) < 1.5) return;
    stroke.points.push(point);
    showWet();
  }

  // The stroke being drawn lives on its own layer until it is finished.
  function showWet() {
    const stroke = current.current;
    const layer = wet.current?.getContext("2d");
    const ready = contexts();
    if (!stroke || !layer || !ready) return;
    if (stroke.kind === "eraser") {
      paint(ready.main, ready.scratch, {
        ...stroke,
        points: stroke.points.slice(-2),
      });
      return;
    }
    layer.clearRect(0, 0, PAGE.width, PAGE.height);
    paint(layer, ready.scratch, stroke);
  }

  function finish() {
    const stroke = current.current;
    if (!stroke) return;
    current.current = null;
    wet.current?.getContext("2d")?.clearRect(0, 0, PAGE.width, PAGE.height);
    strokes.current.push(stroke);
    undone.current = [];
    redraw();
    sync();
  }

  function pagePoint(event: PointerEvent) {
    const box = event.currentTarget.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * PAGE.width,
      y: ((event.clientY - box.top) / box.height) * PAGE.height,
    };
  }

  function down(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    begin(pagePoint(event));
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    if (!current.current) return;
    const events = event.nativeEvent.getCoalescedEvents?.() ?? [
      event.nativeEvent,
    ];
    const box = event.currentTarget.getBoundingClientRect();
    for (const each of events)
      extend({
        x: ((each.clientX - box.left) / box.width) * PAGE.width,
        y: ((each.clientY - box.top) / box.height) * PAGE.height,
      });
  }

  // Drawing with the keyboard: arrows move the crayon, Space puts it down
  // or lifts it (the game can be played entirely from the keyboard, too).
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
      if (cursor.down) finish();
      else begin({ x: cursor.x, y: cursor.y });
      setCursor({ ...cursor, down: !cursor.down, shown: true });
    }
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
    strokes.current.push({
      kind: "clear",
      colour: "",
      width: 0,
      seed: 0,
      points: [],
    });
    undone.current = [];
    redraw();
    sync();
  }

  function save() {
    const drawing = canvas.current;
    if (!drawing) return;
    const page = document.createElement("canvas");
    page.width = PAGE.width;
    page.height = PAGE.height;
    const context = page.getContext("2d");
    if (!context) return;
    context.fillStyle = "#fbf2df";
    context.fillRect(0, 0, PAGE.width, PAGE.height);
    context.drawImage(drawing, 0, 0);
    page.toBlob((blob) => {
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
      aria-labelledby="doodle-heading"
    >
      <div className="doodle-section-inner">
        <p className="doodle-eyebrow">Try a doodle</p>
        <h2 id="doodle-heading" className="doodle-heading">
          Pick up a crayon.
        </h2>
        <p className="doodle-lede">
          A little sketchpad with the game&rsquo;s sixteen crayons and three
          sizes. It isn&rsquo;t the game: nothing here looks at your drawing,
          and nothing leaves your device unless you save it.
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
              onFocus={() => setCursor((value) => ({ ...value, shown: true }))}
              onBlur={() => {
                if (cursor.down) finish();
                setCursor((value) => ({ ...value, down: false, shown: false }));
              }}
            >
              <canvas ref={canvas} width={PAGE.width} height={PAGE.height} />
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
              it.
            </p>
          </div>

          <div className="sketch-tools doodle-panel" data-kind="wood">
            <div className="sketch-group" role="group" aria-label="Tool">
              <button
                type="button"
                className="sketch-tool"
                aria-pressed={tool === "crayon"}
                onClick={() => setTool("crayon")}
              >
                <img
                  src={pencilArt}
                  alt=""
                  width="120"
                  height="120"
                  loading="lazy"
                />
                <span>Pencil</span>
              </button>
              <button
                type="button"
                className="sketch-tool"
                aria-pressed={tool === "eraser"}
                onClick={() => setTool("eraser")}
              >
                <img
                  src={eraserArt}
                  alt=""
                  width="120"
                  height="120"
                  loading="lazy"
                />
                <span>Eraser</span>
              </button>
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
                  aria-checked={crayon[0] === entry[0]}
                  aria-label={entry[2]}
                  title={entry[2]}
                  className="sketch-swatch"
                  style={{ "--crayon": entry[1] } as CSSProperties}
                  onClick={() => {
                    setCrayon(entry);
                    setTool("crayon");
                  }}
                />
              ))}
            </div>
            <p className="sketch-colour" aria-hidden="true">
              {crayon[2]}
            </p>

            <div className="sketch-group" role="group" aria-label="Size">
              {(Object.keys(sizes) as Size[]).map((name) => (
                <button
                  key={name}
                  type="button"
                  className="sketch-tool sketch-size"
                  aria-pressed={size === name}
                  aria-label={{ S: "Small", M: "Medium", L: "Large" }[name]}
                  onClick={() => setSize(name)}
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
