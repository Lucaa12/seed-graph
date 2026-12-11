import { app } from "../../scripts/app.js";

const marked = (node) => node?.properties?.seedraai_graphite === true;
const nodeSelector = (node) => `.lg-node[data-node-id="${CSS.escape(String(node.id))}"]`;
let sheet;
let hintObserver;
let hintsById = new Map();
let canvasBackup;

const porcelainWires = {
  IMAGE: "#a7b5c5", MASK: "#a4b1a2", LATENT: "#c3abc5", MODEL: "#b4a9cc",
  CLIP: "#c5b495", VAE: "#c29c9d", CONDITIONING: "#c2a68e", VIDEO: "#aab4c6",
  AUDIO: "#b9a9c5", STRING: "#adaca4", INT: "#adb6aa", FLOAT: "#adb6aa",
  BOOLEAN: "#baac9e",
};
const champagneWires = {
  IMAGE: "#AABCC3", MASK: "#A8B597", LATENT: "#C3A48F", MODEL: "#E9DED0",
  CLIP: "#C7B48C", VAE: "#D1A094", CONDITIONING: "#CAAE91", VIDEO: "#9AB7B7",
  AUDIO: "#BD9B82", STRING: "#C8BFB1", INT: "#B2B9A6", FLOAT: "#B2B9A6",
  BOOLEAN: "#BFAD95",
};
const themes = {
  porcelain: { background: "#19191E", dot: "#67616F", link: "#A9A1B2", wires: porcelainWires },
  cream: { background: "#191919", dot: "#3D3731", link: "#B9A99A", wires: champagneWires },
};

function syncCanvas(mode) {
  const canvas = app.canvas;
  for (const name of Object.keys(themes)) {
    app.canvasContainer?.classList.toggle(`seedraai-${name}-canvas`, mode === name);
  }
  if (canvasBackup && (canvasBackup.mode !== mode || canvasBackup.canvas !== canvas)) {
    const {canvas: previous, ctor, colors, props} = canvasBackup;
    Object.assign(previous, props);
    if (colors) ctor.link_type_colors = colors;
    previous._pattern = undefined;
    previous.setDirty(true, true);
    canvasBackup = undefined;
  }
  if (mode && canvas && !canvasBackup) {
    const theme = themes[mode];
    const ctor = canvas.constructor;
    const colors = ctor.link_type_colors;
    canvasBackup = {
      mode, canvas, ctor, colors,
      props: {
        background_image: canvas.background_image,
        clear_background_color: canvas.clear_background_color,
        default_link_color: canvas.default_link_color,
        default_connection_color_byType: canvas.default_connection_color_byType,
      },
    };
    canvas.background_image = "data:image/svg+xml," + encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20"><circle cx="10" cy="10" r="1" fill="${theme.dot}"/></svg>`,
    );
    canvas.clear_background_color = theme.background;
    canvas.default_link_color = theme.link;
    canvas.default_connection_color_byType = {
      ...canvas.default_connection_color_byType, ...theme.wires,
    };
    if (colors) ctor.link_type_colors = {...colors, ...theme.wires};
    canvas._pattern = undefined;
    canvas.setDirty(true, true);
  }
}

function refreshHintLabels() {
  for (const element of app.canvasContainer?.querySelectorAll(".lg-node") ?? []) {
    const header = element.querySelector(".lg-node-header");
    if (!header) continue;
    const hint = hintsById.get(element.dataset.nodeId);
    if (hint) {
      header.title = hint;
      header.dataset.seedraHint = "";
    } else if ("seedraHint" in header.dataset) {
      header.removeAttribute("title");
      delete header.dataset.seedraHint;
    }
  }
}

function refreshGraphite() {
  const nodes = (app.canvas?.graph?.nodes ?? app.graph?.nodes ?? []).filter(marked);
  const dark = nodes.some((node) => node.properties.seedraai_dark_cards);
  const cream = nodes.some((node) => node.properties.seedraai_cream);
  const porcelain = nodes.some((node) => node.properties.seedraai_porcelain);
  syncCanvas(cream ? "cream" : porcelain ? "porcelain" : null);
  hintsById = new Map(nodes.filter((node) => node.properties.seedraai_hint)
    .map((node) => [String(node.id), node.properties.seedraai_hint]));
  refreshHintLabels();
  hintObserver?.disconnect();
  if (hintsById.size && app.canvasContainer) {
    hintObserver ??= new MutationObserver(refreshHintLabels);
    hintObserver.observe(app.canvasContainer, {childList: true, subtree: true});
  }
  if (!nodes.length) {
    if (sheet) sheet.textContent = "";
    return;
  }
  sheet ??= document.head.appendChild(document.createElement("style"));
  const scope = `:is(${nodes.map(nodeSelector).join(",")})`;
  const guides = nodes.filter((node) => node.properties.seedraai_graphite_guide);
  const sampler = nodes.filter((node) => node.comfyClass === "SeedVR2VideoUpscaler");
  const contrastHeaders = nodes.filter((node) => cream
    ? node.properties.seedraai_ink_header
    : node.properties.seedraai_porcelain_accent);
  const foreground = dark ? "#29241F" : cream ? "#141414" : "#F1ECE7";
  const highlight = dark ? "#584A3C" : cream ? "#554A3C" : "#B8A7C8";
  const field = dark ? "#DDD4C5" : cream ? "#E9DED0" : "#222129";
  const hover = dark ? "#D2C7B5" : cream ? "#DFD0C1" : "#38353F";
  const border = dark ? "#9E927E" : cream ? "#C9BBAA" : "#514B59";
  const muted = dark ? "#665D51" : cream ? "#685C50" : "#746D7B";
  const hintBorder = dark ? "#756755" : cream ? "#847362" : "#81798B";
  const link = dark ? "#56432F" : cream ? "#4E4035" : "#E5DCCC";
  const contrast = cream ? "#F7F1E8" : "#242129";
  sheet.textContent = `
    .seedraai-porcelain-canvas {background-color: #19191e;}
    .seedraai-cream-canvas {background-color: ${themes.cream.background};}
    .seedraai-cream-canvas ${scope} {
      --foreground: ${foreground};
      --input-text: ${foreground};
      --muted: ${hover};
      --muted-foreground: ${muted};
      --secondary: ${hover};
      --accent: ${dark ? "#C4B8A6" : "#D5C5B6"};
      --ring: ${dark ? "#AE937A" : "#746456"};
    }
    ${scope} {
      --node-foreground: ${foreground};
      --primary: ${highlight};
      --input: ${field};
      --component-node-widget-background: ${field};
      --component-node-widget-background-hovered: ${hover};
      --color-bypass: ${muted};
      --bypass: ${muted};
      ${Object.entries(cream ? champagneWires : porcelainWires).map(([type, color]) =>
        `--color-datatype-${type}: ${color};`).join("\n")}
      color: ${foreground};
      font-family: system-ui, sans-serif;
      filter: none;
    }
    ${scope} [data-testid="node-inner-wrapper"] {
      border: 1px solid ${border};
      border-radius: 10px;
    }
    ${scope} .lg-node-header {
      color: ${foreground};
      letter-spacing: -.015em;
      font-weight: 600;
    }
    ${scope} textarea {color: ${foreground};}
    ${scope} .lg-node-header[data-seedra-hint]::after {
      content: "?";
      position: absolute;
      top: 6px;
      right: 13px;
      display: grid;
      place-items: center;
      width: 16px;
      height: 16px;
      border: 1px solid ${hintBorder};
      border-radius: 50%;
      color: ${link};
      font-size: 10px;
      pointer-events: none;
    }
    ${contrastHeaders.map((node) => `
      ${nodeSelector(node)} .lg-node-header {color: ${contrast};}
      ${nodeSelector(node)} .lg-node-header[data-seedra-hint]::after {
        border-color: ${hintBorder}; color: ${contrast};
      }
      ${cream ? `
        ${nodeSelector(node)} button.bg-node-header {color: ${contrast};}
        ${nodeSelector(node)} button.bg-node-header:hover {background-color: #3A3936 !important;}
      ` : ""}
    `).join("\n")}
    ${guides.map((node) => `
      ${nodeSelector(node)} :is(.comfy-markdown-content, .tiptap) {
        color: ${foreground}; padding: 10px 17px 8px; font-size: 14px !important; line-height: 1.42;
      }
      ${nodeSelector(node)} .comfy-markdown-content h2 {
        font-size: 26px; font-weight: 600; letter-spacing: -.035em; margin: 0 0 7px;
      }
      ${nodeSelector(node)} .comfy-markdown-content p {margin: 0 0 7px; line-height: 1.4;}
      ${nodeSelector(node)} .comfy-markdown-content a {color: ${link}; text-decoration: underline;}
      ${nodeSelector(node)} .comfy-markdown-content code {color: ${foreground}; background: ${field};}
    `).join("\n")}
    ${sampler.map((node) => `
      ${nodeSelector(node)} [data-widget-name="resolution"] {font-weight: 700;}
    `).join("\n")}
    .seedraai-cream-canvas .seedra-dataset {color: ${foreground}; background: ${field}; border-color: ${border};}
    .seedraai-cream-canvas .seedra-dataset button {background: ${hover}; border-color: ${border};}
    .seedraai-cream-canvas .seedra-dataset li.current {background: ${dark ? "#C4B8A6" : "#D5C5B6"};}
  `;
}

app.registerExtension({
  name: "seedraai.Graphite",
  setup() {
    app.canvas?.canvas?.addEventListener("litegraph:set-graph",
      () => requestAnimationFrame(refreshGraphite));
  },
  loadedGraphNode(node) {
    if (!marked(node)) return;
    if (node.properties.seedraai_dark_cards) {
      node.title_color = node.properties.seedraai_ink_header ? "#F7F1E8" : "#29241F";
      node.boxcolor = "#928571";
      return;
    }
    if (node.properties.seedraai_cream) {
      node.title_color = node.properties.seedraai_ink_header ? "#F7F1E8" : "#141414";
      node.boxcolor = themes.cream.link;
      return;
    }
    node.title_color = node.properties.seedraai_porcelain_accent ? "#242129" : "#f1ece7";
    node.boxcolor = "#a9a1b2";
  },
  beforeConfigureGraph(workflow) {
    const subgraphs = workflow?.definitions?.subgraphs;
    if (!Array.isArray(subgraphs) || !subgraphs.length || !workflow.nodes?.some(marked)) return;
    // Some ComfyUI versions export empty link collections as null.
    for (const graph of [workflow, ...subgraphs]) {
      graph.floatingLinks ??= [];
      graph.reroutes ??= [];
    }
  },
  beforeLoadGraph() {
    if (sheet) sheet.textContent = "";
    hintObserver?.disconnect();
    hintsById.clear();
    refreshHintLabels();
  },
  getNodeMenuItems(node) {
    const hint = marked(node) && node.properties.seedraai_hint;
    if (!hint) return [];
    return [{content: "SeedraAI · Node Tip", callback: () => window.alert(hint)}];
  },
  afterLoadGraph: refreshGraphite,
});
