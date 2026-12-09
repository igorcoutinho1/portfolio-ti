const positions = {
  input: [0.045, 0.63], fiber: [0.13, 0.48], device: [0.12, 0.82], edge: [0.24, 0.64],
  wifi: [0.20, 0.24], access: [0.33, 0.39], local: [0.35, 0.83], switch: [0.43, 0.56],
  repeater: [0.43, 0.22], relay: [0.53, 0.33], core: [0.58, 0.49], cache: [0.54, 0.73],
  storage: [0.67, 0.87], backbone: [0.70, 0.43], north: [0.66, 0.17], gateway: [0.80, 0.27],
  archive: [0.77, 0.65], peer: [0.90, 0.52], uplink: [0.94, 0.17], remote: [0.96, 0.35],
  cloud: [0.95, 0.77], region: [0.86, 0.80], loop: [0.73, 0.12]
};

const routes = [
  ["input", "edge", "switch", "core", "backbone", "gateway", "uplink"],
  ["device", "edge", "local", "cache", "archive", "region", "cloud"],
  ["wifi", "access", "relay", "north", "loop", "gateway", "remote"],
  ["fiber", "access", "switch", "relay", "core", "archive", "peer", "remote"],
  ["edge", "repeater", "relay", "core", "peer", "cloud"],
  ["switch", "cache", "storage", "region"]
];
const junctions = new Set(["edge", "switch", "core", "backbone", "gateway", "archive"]);

function makeGraph(width, height) {
  const nodes = Object.fromEntries(Object.entries(positions).map(([id, [x, y]]) => [id, { x: x * width, y: y * height }]));
  const cables = new Map();

  const paths = routes.map((route, routeIndex) => route.slice(1).map((id, index) => {
    const origin = route[index];
    const key = origin + ":" + id;
    if (!cables.has(key)) {
      const from = nodes[origin];
      const to = nodes[id];
      const run = to.x - from.x;
      const bend = (index % 2 ? -1 : 1) * height * 0.012;
      const first = { x: from.x + run * 0.50, y: from.y + bend };
      const second = { x: to.x - run * 0.45, y: to.y + bend };
      cables.set(key, { from, first, second, to, trunk: routeIndex === 0 });
    }
    return cables.get(key);
  }));

  return { nodes, cables, paths };
}

function pointOnCable({ from, first, second, to }, progress) {
  const rest = 1 - progress;
  const start = rest ** 3;
  const bendIn = 3 * rest ** 2 * progress;
  const bendOut = 3 * rest * progress ** 2;
  const end = progress ** 3;
  return {
    x: start * from.x + bendIn * first.x + bendOut * second.x + end * to.x,
    y: start * from.y + bendIn * first.y + bendOut * second.y + end * to.y
  };
}

function paintNetwork(context, graph, width, height, palette) {
  context.clearRect(0, 0, width, height);
  context.strokeStyle = palette.trace;
  context.lineWidth = 0.85;

  for (const { from, first, second, to, trunk } of graph.cables.values()) {
    context.globalAlpha = trunk ? 0.86 : 0.47;
    context.beginPath();
    context.moveTo(from.x, from.y);
    context.bezierCurveTo(first.x, first.y, second.x, second.y, to.x, to.y);
    context.stroke();

    if (trunk) {
      context.globalAlpha = 0.32;
      context.beginPath();
      context.moveTo(from.x, from.y);
      context.bezierCurveTo(first.x, first.y + 9, second.x, second.y + 9, to.x, to.y);
      context.stroke();
    }
  }

  let seed = 2026;
  const dust = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  context.fillStyle = palette.node;
  for (const cable of graph.cables.values()) {
    const count = cable.trunk ? 34 : 19;
    for (let index = 0; index < count; index++) {
      const point = pointOnCable(cable, (index + dust()) / count);
      const spread = cable.trunk ? 44 : 29;
      const x = point.x + (dust() - dust()) * spread;
      const y = point.y + (dust() - dust()) * spread;
      const size = 0.6 + dust() * 1.4;
      context.globalAlpha = 0.15 + dust() * 0.49;
      context.fillRect(x, y, size, size);
    }
  }

  for (const [id, { x, y }] of Object.entries(graph.nodes)) {
    const isJunction = junctions.has(id);
    context.globalAlpha = isJunction ? 0.98 : 0.61;
    context.beginPath();
    context.arc(x, y, isJunction ? 2.5 : 1.6, 0, Math.PI * 2);
    context.fill();

    if (isJunction) {
      context.globalAlpha = 0.54;
      context.strokeStyle = palette.node;
      context.beginPath();
      context.arc(x, y, 5.5, 0, Math.PI * 2);
      context.stroke();
    }
  }
  context.globalAlpha = 1;
}

function signalPath(cables) {
  const points = [{ ...cables[0].from, distance: 0 }];
  for (const cable of cables) {
    for (let step = 1; step <= 10; step++) {
      const point = pointOnCable(cable, step / 10);
      const previous = points.at(-1);
      point.distance = previous.distance + Math.hypot(point.x - previous.x, point.y - previous.y);
      points.push(point);
    }
  }
  const length = points.at(-1).distance;
  const keyframes = points.map(({ x, y, distance }) => {
    const progress = distance / length;
    return {
      offset: progress * 0.82,
      transform: `translate(${x - 2}px, ${y - 2}px)`,
      opacity: Math.min(0.94, progress * 8, (1 - progress) * 7)
    };
  });
  keyframes.push({ ...keyframes.at(-1), offset: 1 });
  return { keyframes, duration: Math.max(3100, length * 10) };
}

const figure = document.querySelector(".network-figure");
const visual = figure.querySelector(".network-visual");
const canvas = figure.querySelector(".network-canvas");
const layer = figure.querySelector(".network-signals");
const toggle = figure.querySelector(".network-toggle");
const context = canvas.getContext("2d");

function initTopology() {
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let paused = false;
  let animations = [];
  let graph;
  let width;
  let height;

  function updatePlayback() {
    const playing = !paused && !reducedMotion.matches && visible && !document.hidden;
    for (const animation of animations) {
      if (playing && animation.playState !== "running") animation.play();
      if (!playing && animation.playState !== "paused") animation.pause();
    }
    toggle.textContent = paused ? "Retomar animação" : "Pausar animação";
    toggle.hidden = reducedMotion.matches || animations.length === 0;
  }

  function buildSignals() {
    animations.forEach(animation => animation.cancel());
    layer.replaceChildren();
    animations = [];

    if (graph && !reducedMotion.matches) {
      animations = graph.paths.map((route, index) => {
        const dot = document.createElement("span");
        dot.className = "network-signal";
        layer.append(dot);
        const { keyframes, duration } = signalPath(route);
        return dot.animate(keyframes, { duration, delay: -duration * (0.12 + index * 0.13), iterations: Infinity });
      });
    }
    updatePlayback();
  }

  function redraw() {
    if (!graph) return;
    const style = getComputedStyle(visual);
    paintNetwork(context, graph, width, height, {
      trace: style.getPropertyValue("--network-trace").trim(),
      node: style.getPropertyValue("--network-node").trim()
    });
  }

  const sizeObserver = new ResizeObserver(([entry]) => {
    const { width: nextWidth, height: nextHeight } = entry.contentRect;
    if (!nextWidth || !nextHeight || (width === nextWidth && height === nextHeight)) return;
    width = nextWidth;
    height = nextHeight;
    const scale = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * scale);
    canvas.height = Math.round(height * scale);
    context.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    graph = makeGraph(width, height);
    redraw();
    buildSignals();
  });
  const visibilityObserver = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    updatePlayback();
  });

  sizeObserver.observe(visual);
  visibilityObserver.observe(visual);
  new MutationObserver(redraw).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  document.addEventListener("visibilitychange", updatePlayback);
  reducedMotion.addEventListener("change", buildSignals);
  toggle.addEventListener("click", () => {
    paused = !paused;
    updatePlayback();
  });
}

if (context) initTopology();
