/** Interactive Doodlify playground — bundled to a single browser script.
 *  Builds its controls generically from the style definition, so it works for
 *  any future style too. */

import { createAvatar, type Options } from "@doodlify/core";
import { doodleChibi } from "@doodlify/style-doodle-chibi";

const style = doodleChibi;

const BG_PALETTE = ["#b6e3f4", "#c0aede", "#ffd5dc", "#ffdfbf", "#d1f4d9", "#fde7a9", "transparent"];

type Overrides = Record<string, unknown>;
const variantChoice: Record<string, string> = {}; // componentKey -> "auto" | "off" | variant
const colorChoice: Record<string, string> = {}; // colorName -> "auto" | hex
const ui = {
  seed: "Mia",
  gender: "all",
  background: "#b6e3f4",
  radius: 50,
  flip: false,
};

function randomSeed(): string {
  const names = ["Mia", "Leo", "Aria", "Kai", "Nina", "Theo", "Zoe", "Max", "Luna", "Finn", "Ivy", "Sora", "Hugo", "Maya", "Cleo"];
  return names[Math.floor(Math.random() * names.length)] + Math.floor(Math.random() * 1000);
}

function buildOptions(): Options {
  const o: Overrides = {
    seed: ui.seed,
    size: 320,
    radius: ui.radius,
    clip: ui.radius > 0 || ui.background !== "transparent",
    flip: ui.flip,
  };
  if (ui.gender !== "all") o.tags = [ui.gender];
  if (ui.background !== "transparent") {
    o.backgroundColor = [ui.background];
  }
  for (const [key, choice] of Object.entries(variantChoice)) {
    if (choice === "auto") continue;
    if (choice === "off") o[`${key}Probability`] = 0;
    else o[key] = choice;
  }
  for (const [name, choice] of Object.entries(colorChoice)) {
    if (choice !== "auto") o[`${name}Color`] = [choice];
  }
  return o as Options;
}

let currentSvg = "";

function render() {
  currentSvg = createAvatar(style, buildOptions()).toString();
  const stage = document.getElementById("stage")!;
  stage.innerHTML = currentSvg;
}

// --- UI construction -------------------------------------------------------

function el(tag: string, attrs: Record<string, string> = {}, ...children: (Node | string)[]): HTMLElement {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  for (const c of children) e.append(c);
  return e;
}

function controlGroup(label: string, control: HTMLElement): HTMLElement {
  return el("div", { class: "group" }, el("label", {}, label), control);
}

function select(options: string[], onChange: (v: string) => void): HTMLSelectElement {
  const s = document.createElement("select");
  for (const opt of options) s.append(el("option", { value: opt }, opt));
  s.addEventListener("change", () => onChange(s.value));
  return s as HTMLSelectElement;
}

function swatchRow(values: string[], current: () => string, onPick: (v: string) => void): HTMLElement {
  const row = el("div", { class: "swatches" });
  for (const v of values) {
    const sw = el("button", {
      class: "swatch",
      title: v,
      style: v === "auto" ? "" : v === "transparent" ? "background:repeating-conic-gradient(#ccc 0 25%,#fff 0 50%) 0/10px 10px" : `background:${v}`,
    });
    if (v === "auto") sw.textContent = "A";
    sw.addEventListener("click", () => {
      onPick(v);
      row.querySelectorAll(".swatch").forEach((x) => x.classList.remove("on"));
      sw.classList.add("on");
      render();
    });
    if (v === current()) sw.classList.add("on");
    row.append(sw);
  }
  return row;
}

function buildControls() {
  const panel = document.getElementById("controls")!;

  // Seed
  const seedInput = el("input", { type: "text", value: ui.seed }) as HTMLInputElement;
  seedInput.addEventListener("input", () => {
    ui.seed = seedInput.value;
    render();
  });
  const dice = el("button", { class: "btn" }, "🎲");
  dice.addEventListener("click", () => {
    ui.seed = randomSeed();
    seedInput.value = ui.seed;
    render();
  });
  panel.append(controlGroup("Seed", el("div", { class: "row" }, seedInput, dice)));

  // Gender (drives which hair set + add-ons apply, via tags)
  panel.append(
    controlGroup(
      "gender",
      select(["all", "male", "female"], (v) => {
        ui.gender = v;
        render();
      }),
    ),
  );

  // Components
  for (const key of style.layers) {
    const comp = style.components[key];
    if (!comp) continue;
    variantChoice[key] = "auto";
    const variants = Object.keys(comp.variants);
    const opts = (comp.probability ?? 100) < 100 ? ["auto", "off", ...variants] : ["auto", ...variants];
    panel.append(
      controlGroup(
        key,
        select(opts, (v) => {
          variantChoice[key] = v;
          render();
        }),
      ),
    );
  }

  // Colors
  for (const [name, group] of Object.entries(style.colors)) {
    colorChoice[name] = "auto";
    panel.append(
      controlGroup(
        `${name} color`,
        swatchRow(["auto", ...group.values], () => colorChoice[name]!, (v) => {
          colorChoice[name] = v;
        }),
      ),
    );
  }

  // Background
  panel.append(
    controlGroup(
      "background",
      swatchRow(BG_PALETTE, () => ui.background, (v) => {
        ui.background = v;
      }),
    ),
  );

  // Radius
  const radius = el("input", { type: "range", min: "0", max: "50", value: String(ui.radius) }) as HTMLInputElement;
  radius.addEventListener("input", () => {
    ui.radius = Number(radius.value);
    render();
  });
  panel.append(controlGroup("corner radius", radius));

  // Flip
  const flip = el("input", { type: "checkbox" }) as HTMLInputElement;
  flip.addEventListener("change", () => {
    ui.flip = flip.checked;
    render();
  });
  panel.append(controlGroup("flip", flip));

  // Downloads
  const dlSvg = el("button", { class: "btn wide" }, "Download SVG");
  dlSvg.addEventListener("click", () => downloadSvg());
  const dlPng = el("button", { class: "btn wide" }, "Download PNG");
  dlPng.addEventListener("click", () => downloadPng());
  panel.append(controlGroup("export", el("div", { class: "row" }, dlSvg, dlPng)));
}

function downloadSvg() {
  triggerDownload(new Blob([currentSvg], { type: "image/svg+xml" }), `${ui.seed || "avatar"}.svg`);
}

function downloadPng() {
  const size = 512;
  const blob = new Blob([currentSvg], { type: "image/svg+xml" });
  const url = URL.createObjectURL(blob);
  const img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    c.getContext("2d")!.drawImage(img, 0, 0, size, size);
    c.toBlob((b) => {
      if (b) triggerDownload(b, `${ui.seed || "avatar"}.png`);
      URL.revokeObjectURL(url);
    });
  };
  img.src = url;
}

function triggerDownload(blob: Blob, name: string) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

document.addEventListener("DOMContentLoaded", () => {
  buildControls();
  render();
});
