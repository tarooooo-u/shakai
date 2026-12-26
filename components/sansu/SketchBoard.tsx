"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

/**
 * 問題の上に重ねる「透明な紙」。図に線や印を書きこめる。
 * - ペン（Apple Pencil）はいつでも書ける。指とマウスは「指で書く」を入れたときだけ書ける（はじめは切。切のとき、指は画面を動かす・図を大きくする）
 * - 指で書くときは、2本指で画面を動かす。ペンで書くと「指で書く」は自動で切れる（手のひらで書いてしまわないように）
 * - 線は、書き始めたところの画像（なければ全体）の横はばを 1 とした位置で持つ。iPad を回しても図からずれない
 * - 保存はしない。問題がかわったら消える（使う側で key を問題の id にする）
 */

type Point = { x: number; y: number; w: number };
/** img は何番目の画像の上に書いたか（-1 は画像の外） */
type Stroke = { img: number; color: string; points: Point[] };

// 画像の白い紙でも、ダークモードの黒い地でも見える色
const COLORS = [
  { name: "赤", value: "#e0301e" },
  { name: "青", value: "#2f7bf0" },
  { name: "緑", value: "#12996a" },
];
const PEN = 2.6;
const ERASER = 14;
/** iPad の Safari で canvas が作れなくなる大きさより小さくする */
const MAX_PIXELS = 12_000_000;
/** ペンをはなしてすぐの指は、手のひらとみなす時間（ミリ秒） */
const PALM = 600;

/** 指で書くかは、人ではなく端末ごとの設定（ペンのある iPad かどうか）なので、同期しない */
const FINGER_KEY = "sansu-sketch-finger";
const loadFinger = () => {
  try {
    return localStorage.getItem(FINGER_KEY) === "on";
  } catch {
    return false;
  }
};
const saveFinger = (on: boolean) => {
  try {
    localStorage.setItem(FINGER_KEY, on ? "on" : "off");
  } catch {
    // 保存できなくても、この問題のあいだは使える
  }
};
/** 次の問題でも同じ色のまま始める */
const last = { color: COLORS[0].value };

const remember = (x: Partial<typeof last>) => {
  Object.assign(last, x);
};
const now = () => performance.now();

const mid = (a: Point, b: Point) => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
const inDialog = (e: Event) => e.target instanceof Element && !!e.target.closest("[role=dialog]");

/** 点 (x, y) から線分 ab までの長さ */
function distance(x: number, y: number, a: Point, b: Point) {
  const [dx, dy] = [b.x - a.x, b.y - a.y];
  const len = dx * dx + dy * dy;
  const t = len ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / len)) : 0;
  return Math.hypot(x - a.x - t * dx, y - a.y - t * dy);
}

export default function SketchBoard({ children }: { children: ReactNode }) {
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [history, setHistory] = useState<Stroke[][]>([]);
  const [color, setColor] = useState(last.color);
  const [eraser, setEraser] = useState(false);
  const [finger, setFinger] = useState(loadFinger);

  const boardRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef(strokes);
  const current = useRef<Stroke | null>(null);
  const pointerId = useRef<number | null>(null);
  /** 消しゴムで動かし始める前の線（1回の動きを、まとめて1つもどせるように） */
  const beforeErase = useRef<Stroke[] | null>(null);
  const eraseFrom = useRef<Point | null>(null);
  /** 今ふれている指の高さ。2本になったら、書くのをやめて画面を動かす */
  const touches = useRef(new Map<number, number>());
  const scrolling = useRef(false);
  const penAt = useRef(-PALM);

  /** 画像の位置と横はば（-1 は全体） */
  const frame = useCallback((img: number) => {
    const board = boardRef.current!;
    const base = board.getBoundingClientRect();
    const rect = img >= 0 ? (board.querySelectorAll("img")[img]?.getBoundingClientRect() ?? base) : base;
    return { left: rect.left - base.left, top: rect.top - base.top, width: rect.width };
  }, []);

  /** from 番目の点から後ろを描く（書いているとちゅうは、ふえた分だけ） */
  const paint = useCallback(
    (ctx: CanvasRenderingContext2D, s: Stroke, from = 0) => {
      const f = frame(s.img);
      const X = (p: { x: number }) => f.left + p.x * f.width;
      const Y = (p: { y: number }) => f.top + p.y * f.width;
      const p = s.points;
      ctx.strokeStyle = ctx.fillStyle = s.color;
      ctx.lineCap = ctx.lineJoin = "round";
      if (from === 0) {
        ctx.beginPath();
        ctx.arc(X(p[0]), Y(p[0]), (PEN * p[0].w) / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      // となりの点の中間を通る曲線にして、なめらかにする
      for (let i = Math.max(1, from); i < p.length; i++) {
        const a = i === 1 ? p[0] : mid(p[i - 2], p[i - 1]);
        const b = i === p.length - 1 ? p[i] : mid(p[i - 1], p[i]);
        ctx.lineWidth = (PEN * (p[i - 1].w + p[i].w)) / 2;
        ctx.beginPath();
        ctx.moveTo(X(a), Y(a));
        ctx.quadraticCurveTo(X(p[i - 1]), Y(p[i - 1]), X(b), Y(b));
        ctx.stroke();
      }
    },
    [frame],
  );

  const draw = useCallback(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const [w, h] = [canvas.clientWidth, canvas.clientHeight];
    if (!w || !h) return;
    const scale = Math.min(window.devicePixelRatio || 1, Math.sqrt(MAX_PIXELS / (w * h)));
    const [cw, ch] = [Math.round(w * scale), Math.round(h * scale)];
    if (canvas.width !== cw || canvas.height !== ch) {
      canvas.width = cw;
      canvas.height = ch;
    }
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    ctx.clearRect(0, 0, w, h);
    for (const s of strokesRef.current) paint(ctx, s);
    if (current.current) paint(ctx, current.current);
  }, [paint]);

  const update = useCallback(
    (next: Stroke[]) => {
      strokesRef.current = next;
      setStrokes(next);
      draw();
    },
    [draw],
  );

  // 画像が読みこまれたとき・iPad を回したときに描き直す
  useEffect(() => {
    const ro = new ResizeObserver(draw);
    ro.observe(boardRef.current!);
    return () => ro.disconnect();
  }, [draw]);

  // iPad の Safari は、ペンでなぞっても画面が動く。ペンのときと、書いているとちゅうの手のひらは止める
  useEffect(() => {
    const board = boardRef.current!;
    const stop = (e: TouchEvent) => {
      if (inDialog(e)) return;
      const pen = [...e.changedTouches].some((t) => (t as Touch & { touchType?: string }).touchType === "stylus");
      if ((pen || pointerId.current !== null || now() - penAt.current < PALM) && e.cancelable) e.preventDefault();
    };
    board.addEventListener("touchstart", stop, { passive: false });
    board.addEventListener("touchmove", stop, { passive: false });
    return () => {
      board.removeEventListener("touchstart", stop);
      board.removeEventListener("touchmove", stop);
    };
  }, []);

  const toPoint = (e: PointerEvent, img: number): Point => {
    const base = boardRef.current!.getBoundingClientRect();
    const f = frame(img);
    // ペンは筆圧で太さを変える（指・マウスは同じ太さ）
    const w = e.pointerType === "pen" && e.pressure > 0 ? 0.6 + e.pressure * 0.8 : 1;
    return { x: (e.clientX - base.left - f.left) / f.width, y: (e.clientY - base.top - f.top) / f.width, w };
  };

  /** 消しゴムが通ったところの線を、1本まるごと消す。速く動かしても飛ばさないように、前の点との間もこまかく見る */
  const eraseAt = (e: PointerEvent) => {
    const to = toPoint(e, -1);
    const start = eraseFrom.current ?? to;
    eraseFrom.current = to;
    const all = frame(-1).width;
    const steps = Math.max(1, Math.ceil((Math.hypot(to.x - start.x, to.y - start.y) * all) / (ERASER / 2)));
    const rest = strokesRef.current.filter((s) => {
      const f = frame(s.img);
      for (let k = 0; k <= steps; k++) {
        const x = ((start.x + ((to.x - start.x) * k) / steps) * all - f.left) / f.width;
        const y = ((start.y + ((to.y - start.y) * k) / steps) * all - f.top) / f.width;
        if (s.points.some((p, i) => distance(x, y, s.points[Math.max(0, i - 1)], p) < ERASER / f.width)) return false;
      }
      return true;
    });
    if (rest.length !== strokesRef.current.length) update(rest);
  };

  /** 書きかけ（消しかけ）をなかったことにして、2本指のスクロールへ */
  const startScroll = () => {
    const before = beforeErase.current;
    scrolling.current = true;
    pointerId.current = null;
    current.current = null;
    eraseFrom.current = null;
    beforeErase.current = null;
    if (before) update(before);
    else draw();
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const pen = e.pointerType === "pen";
    if (e.pointerType === "touch" && finger && !inDialog(e.nativeEvent)) {
      touches.current.set(e.pointerId, e.clientY);
      if (touches.current.size > 1) {
        e.currentTarget.setPointerCapture(e.pointerId);
        return startScroll();
      }
    }
    if (pointerId.current !== null || e.button > 0 || inDialog(e.nativeEvent) || !(pen || finger)) return;
    if (pen) {
      penAt.current = now();
      // ペンがあるなら、指は画面を動かすほうにもどす
      if (finger) chooseFinger(false);
    }
    e.currentTarget.setPointerCapture(e.pointerId);
    pointerId.current = e.pointerId;
    if (eraser) {
      beforeErase.current = strokesRef.current;
      eraseAt(e.nativeEvent);
      return;
    }
    const imgs = [...boardRef.current!.querySelectorAll("img")];
    const img = imgs.findIndex((x) => {
      const r = x.getBoundingClientRect();
      return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
    });
    current.current = { img, color, points: [toPoint(e.nativeEvent, img)] };
    draw();
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const y = touches.current.get(e.pointerId);
    if (y !== undefined) {
      touches.current.set(e.pointerId, e.clientY);
      if (scrolling.current) return window.scrollBy(0, (y - e.clientY) / touches.current.size);
    }
    if (e.pointerId !== pointerId.current) return;
    if (e.pointerType === "pen") penAt.current = now();
    const list = e.nativeEvent.getCoalescedEvents?.() ?? [];
    const events = list.length ? list : [e.nativeEvent];
    const s = current.current;
    if (!s) return events.forEach(eraseAt);
    const from = s.points.length;
    for (const ev of events) s.points.push(toPoint(ev, s.img));
    const ctx = canvasRef.current?.getContext("2d");
    if (ctx) paint(ctx, s, from);
  };

  const finish = (e: React.PointerEvent<HTMLDivElement>) => {
    touches.current.delete(e.pointerId);
    if (touches.current.size === 0) scrolling.current = false;
    if (e.pointerId !== pointerId.current) return;
    if (e.pointerType === "pen") penAt.current = now();
    pointerId.current = null;
    const before = beforeErase.current ?? strokesRef.current;
    const s = current.current;
    current.current = null;
    beforeErase.current = eraseFrom.current = null;
    if (s) update([...strokesRef.current, s]);
    if (strokesRef.current !== before) setHistory((h) => [...h, before]);
  };

  const chooseFinger = (on: boolean) => {
    saveFinger(on);
    setFinger(on);
  };
  const chooseColor = (value: string) => {
    remember({ color: value });
    setColor(value);
    setEraser(false);
  };
  const undo = () => {
    const before = history.at(-1);
    if (!before) return;
    setHistory(history.slice(0, -1));
    update(before);
  };
  const clear = () => {
    setHistory([...history, strokesRef.current]);
    update([]);
  };

  const button = "flex min-h-11 items-center justify-center rounded-xl border px-3 text-sm font-semibold transition-colors disabled:opacity-40";
  const off = "border-line bg-surface text-ink hover:bg-surface-2";
  const on = "border-accent bg-accent text-accent-ink";

  return (
    <div className="space-y-2">
      <div className="sticky top-(--top-edge) z-10 flex flex-wrap items-center gap-2 bg-bg py-2 select-none" role="group" aria-label="書きこみの道具">
        {COLORS.map((c) => {
          const active = !eraser && color === c.value;
          return (
            <button
              key={c.value}
              type="button"
              aria-label={`${c.name}のペン`}
              aria-pressed={active}
              onClick={() => chooseColor(c.value)}
              className={`flex size-11 items-center justify-center rounded-full border-2 ${active ? "border-ink" : "border-transparent"}`}
            >
              <span className="size-7 rounded-full" style={{ background: c.value }} />
            </button>
          );
        })}
        <button type="button" aria-pressed={eraser} onClick={() => setEraser(!eraser)} className={`${button} ${eraser ? on : off}`}>
          消しゴム
        </button>
        <button type="button" disabled={history.length === 0} onClick={undo} className={`${button} ${off}`}>
          ↶ もどす
        </button>
        <button type="button" disabled={strokes.length === 0} onClick={clear} className={`${button} ${off}`}>
          ぜんぶ消す
        </button>
        <button type="button" aria-pressed={finger} onClick={() => chooseFinger(!finger)} className={`${button} sm:ml-auto ${finger ? on : off}`}>
          指で書く：{finger ? "入" : "切"}
        </button>
      </div>
      <div
        ref={boardRef}
        className={`map-touch relative ${finger ? "cursor-crosshair touch-none [&_img]:cursor-crosshair!" : "touch-manipulation"}`}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={finish}
        onPointerCancel={finish}
        onDragStart={(e) => e.preventDefault()}
        // 書いたときに、画像が大きく開かないように
        onClickCapture={(e) => {
          if (!inDialog(e.nativeEvent) && (finger || now() - penAt.current < PALM)) e.stopPropagation();
        }}
      >
        {children}
        <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 size-full" />
      </div>
      <p className="text-xs text-muted">
        {finger ? "指でもペンでも、図にそのまま書けるよ。図の上で画面を動かすときは2本指で。図を大きく見るときは「指で書く」を切ろう。" : "ペンで図に書きこめるよ。指は画面を動かす。指で書きたいときは「指で書く」をおそう。"}
      </p>
    </div>
  );
}
