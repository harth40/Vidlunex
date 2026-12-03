"use strict";
const $ = (selector, root = document) => root.querySelector(selector);
const svgNS = "http://www.w3.org/2000/svg";
const itemById = new Map(appearances.map(item => [item.id, item]));
const polar = itemById.get("polar");
const state = {category:"all",tone:"all",sort:"curated",query:"",savedOnly:false};
const key = "vidlunex.bookmarks.v1";
const desktop = matchMedia("(min-width:925px)");
const collation = new Intl.Collator("ar");
let chosen = null;
let previewOpener = null;
function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem(key) || "[]");
    return new Set(Array.isArray(ids) ? ids.filter(id => itemById.has(id)) : []);
  } catch { return new Set(); }
}
let saved = readSaved();
function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}
function icon(name) {
  const svg = document.createElementNS(svgNS,"svg");
  svg.setAttribute("class","icon");
  svg.setAttribute("aria-hidden","true");
  const use = document.createElementNS(svgNS,"use");
  use.setAttribute("href","#i-" + name);
  svg.append(use);
  return svg;
}
function swatch(color) {
  const chip = element("i");
  chip.style.setProperty("--sw",color);
  return chip;
}
function paletteSample(colors) {
  const box = element("span","palette-sample");
  const swatches = element("span","swatches");
  swatches.append(...colors.slice(1).map(swatch));
  const buttons = element("span","button-pair");
  buttons.append(element("i"),element("i"));
  box.append(swatches,buttons);
  return box;
}
function browserChrome() {
  const chrome = element("div","cmp-chrome");
  const row = element("div","cmp-search-row");
  const field = element("div","cmp-address");
  field.append(icon("search"),element("span",null,"ابحث أو اكتب عنواناً"));
  row.append(field);
  const bar = element("div","cmp-toolbar");
  bar.append(...["back","refresh","mark","tabs","search","home"].map(icon));
  const tabs = element("div","cmp-tabrow");
  const active = element("span");
  active.append(icon("close"));
  tabs.append(element("span"),active,element("span"));
  chrome.append(row,bar,tabs);
  return chrome;
}
function comparison(item) {
  const frame = element("div","compare-window");
  frame.dataset.theme = item.sample;
  const before = element("div","cmp-layer cmp-before");
  const after = element("div","cmp-layer cmp-after");
  const sample = browserChrome();
  before.append(sample);
  after.append(sample.cloneNode(true));
  const [base,pane,edge,ink] = item.colors;
  after.style.setProperty("--scene1",pane);
  after.style.setProperty("--scene2",base);
  after.style.setProperty("--pane",pane);
  after.style.setProperty("--face",ink);
  after.style.setProperty("--edge",edge);
  after.style.setProperty("--field",base);
  after.style.setProperty("--fade",base);
  after.style.setProperty("--tab-edge",edge);
  const beforeLabel = element("span","cmp-badge before","قبل");
  const afterLabel = element("span","cmp-badge after","بعد");
  const divider = element("span","cmp-divider");
  const handle = element("span","cmp-handle");
  handle.append(icon("handle"));
  divider.append(handle);
  const range = element("input","cmp-input");
  range.type = "range";
  range.min = "0";
  range.max = "100";
  range.step = "1";
  range.value = "50";
  range.setAttribute("aria-label","اسحب لمقارنة المظهر الأصلي بمظهر " + item.name);
  function setSplit(value) {
    const split = Math.min(100,Math.max(0,Math.round(value)));
    range.value = String(split);
    range.setAttribute("aria-valuetext","الأصلي " + split + "٪، " + item.name + " " + (100-split) + "٪");
    frame.style.setProperty("--split",split + "%");
  }
  range.addEventListener("input",() => setSplit(Number(range.value)));
  function trackPointer(ev) {
    const bounds = frame.getBoundingClientRect();
    setSplit(100 * (ev.clientX - bounds.left) / bounds.width);
  }
  range.addEventListener("pointerdown",ev => {
    if (ev.button !== 0 || !ev.isPrimary) return;
    ev.preventDefault();
    range.focus({preventScroll:true});
    range.setPointerCapture(ev.pointerId);
    trackPointer(ev);
  });
  range.addEventListener("pointermove",ev => {
    if (range.hasPointerCapture(ev.pointerId)) trackPointer(ev);
  });
  [before,after,beforeLabel,afterLabel,divider].forEach(node => node.setAttribute("aria-hidden","true"));
  setSplit(50);
  frame.append(before,after,beforeLabel,afterLabel,divider,range);
  return frame;
}
function tile(item) {
  const button = element("button","tile tile-" + item.sample);
  button.type = "button";
  button.dataset.item = item.id;
  button.setAttribute("aria-label","معاينة " + item.name);
  const sample = element("span","specimen");
  sample.setAttribute("aria-hidden","true");
  if (item.sample === "glyph") sample.append(element("span","glyph","ع"));
  else if (item.sample === "paper") sample.append(element("span","paper-word","أبجد"));
  else if (item.sample === "outline") {
    const row = element("span","icon-row");
    row.append(...["back","refresh","mark","home"].map(icon));
    sample.append(row);
  } else if (item.sample === "rounded") {
    const row = element("span","soft-icons");
    for (const name of ["tabs","mark","home"]) {
      const outline = element("i");
      outline.append(icon(name));
      row.append(outline);
    }
    sample.append(row);
  } else sample.append(paletteSample(item.colors));
  button.append(sample,element("span","tile-name",item.name));
  if (saved.has(item.id)) {
    const badge = element("span","tile-saved");
    badge.append(icon("mark"));
    button.append(badge);
    button.setAttribute("aria-label","معاينة " + item.name + "، محفوظ");
  }
  return button;
}
function normalize(value) {
  return value.normalize("NFKC").toLocaleLowerCase("ar").replace(/[\u064b-\u065f\u0670\u0640]/g,"")
    .replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").trim();
}
function resetFilters() {
  Object.assign(state,{category:"all",tone:"all",sort:"curated",query:""});
  $("#query").value = "";
}
function render() {
  const query = normalize(state.query);
  const filtered = !!query || state.category !== "all" || state.tone !== "all" || state.sort !== "curated";
  const featured = !filtered && !state.savedOnly;
  $("#featured").hidden = !featured;
  $("#stage").classList.toggle("full",!featured);
  $("#page-title").textContent = state.savedOnly ? "المحفوظات" : "استكشف المظاهر";
  document.title = $("#page-title").textContent + " · Vidlunex";
  $("#open-saved").setAttribute("aria-pressed",String(state.savedOnly));
  $("#open-saved").setAttribute("aria-label",state.savedOnly ? "العودة إلى كل المظاهر" : "المحفوظات");
  for (const btn of document.querySelectorAll("[data-category]")) btn.setAttribute("aria-pressed",String(btn.dataset.category === state.category));
  $("#filters").classList.toggle("is-active",state.tone !== "all" || state.sort !== "curated");
  const terms = query.split(/\s+/).filter(Boolean);
  const items = appearances.filter(item => {
    const source = normalize([item.name,item.words,item.kind === "icons" ? "أيقونات" : "ثيمات",item.description].join(" "));
    return (!featured || item.id !== "polar") && (!state.savedOnly || saved.has(item.id)) &&
      (state.category === "all" || state.category === item.kind) && (state.tone === "all" || item.tone === state.tone) &&
      terms.every(term => source.includes(term));
  });
  if (state.sort === "name") items.sort((a,b) => collation.compare(a.name,b.name));
  const laneCount = !featured && desktop.matches ? 3 : 2;
  const rows = Array.from({length:laneCount},() => element("div","lane"));
  const heights = Array(laneCount).fill(0);
  for (const item of items) {
    const col = heights.indexOf(Math.min(...heights));
    rows[col].append(tile(item));
    heights[col] += item.weight + .06;
  }
  $("#grid").replaceChildren(...rows);
  $("#grid").hidden = !items.length;
  $("#empty").hidden = items.length > 0;
  const noSaves = state.savedOnly && !saved.size;
  $("#empty-title").textContent = noSaves ? "محفوظاتك فارغة" : "ماكو نتائج";
  $("#empty-copy").textContent = noSaves ? "افتح معاينة أي مظهر واضغط حفظ حتى تلگاه هنا." : "جرّب كلمة ثانية أو امسح التصفية.";
  $("#empty-reset").textContent = noSaves ? "استكشف المظاهر" : "مسح التصفية";
  $("#empty-icon").setAttribute("href",noSaves ? "#i-mark" : "#i-search");
  $("#selection").hidden = !filtered;
  const toneLabel = {dark:"داكن",light:"فاتح",all:""}[state.tone];
  const count = new Intl.NumberFormat("ar").format(items.length);
  $("#selection-label").textContent = [count + " نتائج",toneLabel,state.sort === "name" ? "أبجدي" : ""].filter(Boolean).join(" · ");
  $("#status").textContent = items.length || featured ? "المظاهر المعروضة " + (items.length + Number(featured)) : $("#empty-title").textContent;
}
function setSearch(open) {
  $("#search-box").hidden = !open;
  $("#open-search").setAttribute("aria-expanded",String(open));
  if (open) $("#query").focus();
  else {
    state.query = "";
    $("#query").value = "";
    render();
    $("#open-search").focus();
  }
}
function openSheet(dialog) {
  document.body.classList.add("has-sheet");
  dialog.showModal();
}
function updateSaveButton() {
  if (!chosen) return;
  const isSaved = saved.has(chosen.id);
  const btn = $("#toggle-save");
  btn.setAttribute("aria-pressed",String(isSaved));
  btn.replaceChildren(icon(isSaved ? "check" : "mark"),document.createTextNode(isSaved ? "إزالة من المحفوظات" : "حفظ المظهر"));
}
function openPreview(item,opener) {
  chosen = item;
  previewOpener = opener;
  $("#preview-kind").textContent = item.kind === "icons" ? "معاينة الأيقونات" : "معاينة الثيم";
  $("#preview-title").textContent = item.name;
  const colors = element("div","detail-colors");
  colors.setAttribute("aria-hidden","true");
  colors.append(...item.colors.map(swatch));
  $("#preview-content").replaceChildren(comparison(item),element("p","detail-copy",item.description),colors);
  updateSaveButton();
  openSheet($("#preview-dialog"));
}
$("#feature-comparison").append(comparison(polar));
$("#feature-preview").addEventListener("click",ev => openPreview(polar,ev.currentTarget));
$("#grid").addEventListener("click",ev => {
  const button = ev.target.closest("[data-item]");
  if (button) openPreview(itemById.get(button.dataset.item),button);
});
$("#open-search").addEventListener("click",() => setSearch($("#search-box").hidden));
$("#close-search").addEventListener("click",() => setSearch(false));
$("#query").addEventListener("input",ev => { state.query = ev.target.value; render(); });
$("#query").addEventListener("keydown",ev => {if (ev.key === "Escape") setSearch(false);});
$("#search-box").addEventListener("submit",ev => {ev.preventDefault(); render(); $("#query").blur();});
$("#open-saved").addEventListener("click",() => {state.savedOnly = !state.savedOnly; resetFilters(); render();});
$(".categories").addEventListener("click",ev => {
  const button = ev.target.closest("[data-category]");
  if (button) {state.category = button.dataset.category; render();}
});
$("#reset-selection").addEventListener("click",() => {resetFilters(); render();});
$("#empty-reset").addEventListener("click",() => {
  if (state.savedOnly && !saved.size) state.savedOnly = false;
  resetFilters(); render();
});
$("#toggle-save").addEventListener("click",() => {
  if (!chosen) return;
  if (saved.has(chosen.id)) saved.delete(chosen.id); else saved.add(chosen.id);
  try {localStorage.setItem(key,JSON.stringify([...saved]));} catch { /* Session-only bookmarks in restricted browsing. */ }
  updateSaveButton(); render();
});
$("#filters").addEventListener("click",() => {
  const form = $("#filter-form");
  form.elements.tone.value = state.tone;
  form.elements.sort.value = state.sort;
  openSheet($("#filter-dialog"));
});
$("#clear-filter").addEventListener("click",() => {
  const form = $("#filter-form");
  form.elements.tone.value = "all"; form.elements.sort.value = "curated";
});
$("#filter-form").addEventListener("submit",ev => {
  ev.preventDefault();
  state.tone = ev.currentTarget.elements.tone.value;
  state.sort = ev.currentTarget.elements.sort.value;
  $("#filter-dialog").close();
  render();
});
for (const dialog of document.querySelectorAll("dialog")) {
  $(".close-sheet",dialog).addEventListener("click",() => dialog.close());
  dialog.addEventListener("click",ev => {if (ev.target === dialog) dialog.close();});
  dialog.addEventListener("close",() => {
    document.body.classList.remove("has-sheet");
    if (dialog.id === "preview-dialog") {
      const oldId = chosen?.id;
      chosen = null;
      const target = previewOpener?.isConnected ? previewOpener : document.querySelector('[data-item="' + oldId + '"]');
      (target || $("#open-saved")).focus({preventScroll:true});
      previewOpener = null;
    }
  });
}
desktop.addEventListener("change",render);
window.addEventListener("storage",ev => {
  if (ev.key === key || ev.key === null) {saved = readSaved(); render(); updateSaveButton();}
});
render();
