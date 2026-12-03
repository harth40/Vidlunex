"use strict";
const $ = (selector, root = document) => root.querySelector(selector);
const svgNS = "http://www.w3.org/2000/svg";
const itemById = new Map(appearances.map(item => [item.id, item]));
const initialCategory = location.hash === "#wallpapers" ? "wallpaper" : "theme";
const state = {category:initialCategory,group:"all",tone:"all",sort:"curated",query:"",savedOnly:false};
const key = "vidlunex.bookmarks.v1";
const wide = matchMedia("(min-width:1050px)");
const tablet = matchMedia("(min-width:700px)");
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
function picture(item, fullSize = false) {
  const img = element("img", fullSize ? "wall-original" : "tile-image");
  img.decoding = "async";
  img.alt = fullSize ? item.alt : "";
  img.src = "/media/" + item.art + (fullSize ? "." + (item.extension || "jpg") : ".webp");
  return img;
}
function themeColors(node, item) {
  const [base,pane,edge,ink] = item.colors;
  for (const [name,value] of Object.entries({base,pane,edge,ink})) node.style.setProperty("--theme-" + name,value);
  node.style.setProperty("--pack-radius",item.radius + "px");
  node.style.setProperty("--pack-stroke",String(item.stroke));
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
  themeColors(frame,item);
  const before = element("div","cmp-layer cmp-before");
  const after = element("div","cmp-layer cmp-after");
  const sample = browserChrome();
  before.append(sample);
  const artwork = picture(item);
  artwork.className = "compare-art";
  after.append(artwork,sample.cloneNode(true));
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
  setSplit(28);
  frame.append(before,after,beforeLabel,afterLabel,divider,range);
  return frame;
}
function tile(item, position) {
  const isTheme = item.kind === "theme";
  const button = element("button", isTheme ? "tile theme-tile" : "tile wallpaper-tile");
  button.type = "button";
  button.dataset.item = item.id;
  button.setAttribute("aria-label",(isTheme ? "معاينة ثيم " : "فتح خلفية ") + item.name);
  button.style.aspectRatio = "1 / " + item.weight;
  const img = picture(item);
  img.loading = position < 4 ? "eager" : "lazy";
  button.append(img);
  if (isTheme && item.collection === "legends") {
    button.classList.add("legend-tile");
    const model = element("span","theme-card-preview");
    model.setAttribute("aria-hidden","true");
    model.append(uezyThemePreview.phone(item,"home",true));
    button.append(model,element("span","new-edition","جديد"));
  } else if (isTheme) {
    const bar = element("span","mini-toolbar");
    themeColors(bar,item);
    bar.setAttribute("aria-hidden","true");
    const field = element("span","mini-field");
    field.append(icon("search"),element("i"));
    const tools = element("span","mini-tools");
    tools.append(...["home","tabs","mark"].map(icon));
    bar.append(field,tools);
    button.append(bar);
  }
  const caption = element("span","card-caption");
  caption.append(element("span","tile-name",item.name));
  if (isTheme) {
    const chips = element("span","card-palette");
    chips.setAttribute("aria-hidden","true");
    chips.append(...item.colors.map(swatch));
    caption.append(chips);
  } else caption.append(element("span","card-group",item.group));
  button.append(caption);
  if (saved.has(item.id)) {
    const badge = element("span","tile-saved");
    badge.append(icon("mark"));
    button.append(badge);
  }
  return button;
}
function normalize(value) {
  return value.normalize("NFKC").toLocaleLowerCase("ar").replace(/[\u064b-\u065f\u0670\u0640]/g,"")
    .replace(/[أإآٱ]/g,"ا").replace(/ى/g,"ي").replace(/ة/g,"ه").trim();
}
function resetFilters() {
  Object.assign(state,{group:"all",tone:"all",sort:"curated",query:""});
  $("#query").value = "";
}
function render() {
  const query = normalize(state.query);
  const filtered = !!query || state.group !== "all" || state.tone !== "all" || state.sort !== "curated";
  $("#page-title").textContent = state.savedOnly ? "المحفوظات" : "خلفيات وثيمات";
  $("#query").placeholder = state.category === "theme" ? "ابحث في الثيمات" : "ابحث في الخلفيات";
  document.title = $("#page-title").textContent + " · UEZY Browser";
  $("#open-saved").setAttribute("aria-pressed",String(state.savedOnly));
  $("#open-saved").setAttribute("aria-label",state.savedOnly ? "العودة إلى كل المظاهر" : "المحفوظات");
  for (const btn of document.querySelectorAll("[data-category]")) btn.setAttribute("aria-pressed",String(btn.dataset.category === state.category));
  $("#filters").classList.toggle("is-active",state.group !== "all" || state.tone !== "all" || state.sort !== "curated");
  const terms = query.split(/\s+/).filter(Boolean);
  const items = appearances.filter(item => {
    const source = normalize([item.name,item.words,item.group,item.art,item.id].join(" "));
    return item.kind === state.category && (!state.savedOnly || saved.has(item.id)) &&
      (state.group === "all" || state.group === item.group) && (state.tone === "all" || state.tone === item.tone) &&
      terms.every(term => source.includes(term));
  });
  if (state.sort === "name") items.sort((a,b) => collation.compare(a.name,b.name));
  const laneCount = wide.matches ? 4 : tablet.matches ? 3 : 2;
  const rows = Array.from({length:laneCount},() => element("div","lane"));
  const heights = Array(laneCount).fill(0);
  for (const [position,item] of items.entries()) {
    const col = heights.indexOf(Math.min(...heights));
    rows[col].append(tile(item,position));
    heights[col] += item.weight + .06;
  }
  $("#grid").replaceChildren(...rows);
  $("#grid").hidden = !items.length;
  $("#empty").hidden = items.length > 0;
  const noSaves = state.savedOnly && !items.length && !filtered;
  const sectionName = state.category === "theme" ? "ثيمات" : "خلفيات";
  $("#empty-title").textContent = noSaves ? "ما عندك " + sectionName + " محفوظة" : "ماكو نتائج";
  $("#empty-copy").textContent = noSaves ? "افتح المعاينة واضغط حفظ حتى تلقاها هنا." : "جرّب كلمة ثانية أو امسح التصفية.";
  $("#empty-reset").textContent = noSaves ? "تصفّح المعرض" : "مسح التصفية";
  $("#empty-icon").setAttribute("href",noSaves ? "#i-mark" : "#i-search");
  $("#selection").hidden = !filtered;
  const toneLabel = {dark:"داكن",light:"فاتح",all:""}[state.tone];
  const count = new Intl.NumberFormat("ar").format(items.length);
  const countLabel = items.length === 1 ? "نتيجة واحدة" : items.length === 2 ? "نتيجتان" : count + " نتائج";
  $("#selection-label").textContent = [countLabel,state.group === "all" ? "" : state.group,toneLabel,state.sort === "name" ? "أبجدي" : ""].filter(Boolean).join(" · ");
  $("#status").textContent = items.length ? sectionName + "، " + countLabel : $("#empty-title").textContent;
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
  btn.replaceChildren(icon(isSaved ? "check" : "mark"),document.createTextNode(isSaved ? "إزالة من المحفوظات" : "حفظ"));
}
function openPreview(item,opener) {
  chosen = item;
  previewOpener = opener;
  const isTheme = item.kind === "theme";
  $("#preview-kind").textContent = isTheme ? "ثيم · UEZY Browser" : "خلفية · " + item.group;
  $("#preview-title").textContent = item.name;
  const content = $("#preview-content");
  const download = $("#download");
  if (isTheme && item.collection === "legends") {
    const assets = element("div","pack-assets");
    for (const name of ["search","tools","star","home","palette","tabs"]) {
      const img = element("img"); img.src = "/skins/" + item.id + "/icons/" + name + ".png";
      img.alt = ""; img.width = 40; img.height = 40; assets.append(img);
    }
    const details = element("details","pack-details");
    details.append(element("summary",null,"محتويات الحزمة وطريقة الاستخدام"),
      element("p",null,"خلفية أصلية + خامة للواجهة + 19 أيقونة مجسّمة بخلفية شفافة + بيانات الثيم. صورة الخلفية جاهزة للاستخدام؛ تطبيق الحزمة كثيم كامل يحتاج إلى برنامج يدعم استيرادها."));
    content.replaceChildren(uezyThemePreview.stage(item),element("p","detail-copy",item.themeCopy),assets,
      element("p","file-info","حزمة ZIP · تصميم يحافظ على توزيع واجهة UEZY"),details);
    download.href = "/download/themes/" + item.id + ".zip";
    download.download = "Vidlunex-" + item.id + ".zip";
    $("#download-label").textContent = "تنزيل حزمة الثيم";
  } else if (isTheme) {
    const colors = element("div","detail-colors");
    colors.setAttribute("aria-hidden","true");
    colors.append(...item.colors.map(swatch));
    content.replaceChildren(comparison(item),element("p","detail-copy",item.themeCopy),colors,element("p","file-info","ZIP · الخلفية وألوان الواجهة وإعداداتها"));
    download.href = "/download/themes/" + item.id + ".zip";
    download.download = "Vidlunex-" + item.id + ".zip";
    $("#download-label").textContent = "تنزيل حزمة الثيم";
  } else {
    const image = picture(item,true);
    const imageType = (item.extension || "jpg").toUpperCase();
    const dimensions = element("p","file-info",imageType);
    dimensions.dir = "ltr";
    function showSize() {
      if (image.naturalWidth) dimensions.textContent = image.naturalWidth + " × " + image.naturalHeight + " · " + imageType;
    }
    image.addEventListener("load",showSize,{once:true});
    content.replaceChildren(image,dimensions);
    showSize();
    download.href = "/download/wallpapers/" + item.art + "." + (item.extension || "jpg");
    download.download = "Vidlunex-" + item.art + "." + (item.extension || "jpg");
    $("#download-label").textContent = "تنزيل الخلفية";
  }
  updateSaveButton();
  openSheet($("#preview-dialog"));
}
$("#grid").addEventListener("click",ev => {
  const button = ev.target.closest("[data-item]");
  if (button) openPreview(itemById.get(button.dataset.item),button);
});
$("#open-search").addEventListener("click",() => setSearch($("#search-box").hidden));
$("#close-search").addEventListener("click",() => setSearch(false));
$("#query").addEventListener("input",ev => { state.query = ev.target.value; render(); });
$("#query").addEventListener("keydown",ev => {if (ev.key === "Escape") setSearch(false);});
$("#search-box").addEventListener("submit",ev => {ev.preventDefault(); render(); $("#query").blur();});
$("#open-saved").addEventListener("click",() => {
  state.savedOnly = !state.savedOnly;
  if (state.savedOnly && saved.size && !appearances.some(item => saved.has(item.id) && item.kind === state.category)) {
    state.category = state.category === "theme" ? "wallpaper" : "theme";
  }
  resetFilters();
  render();
});
$(".categories").addEventListener("click",ev => {
  const button = ev.target.closest("[data-category]");
  if (button) {
    state.category = button.dataset.category;
    if (!state.savedOnly) history.replaceState(null,"",state.category === "theme" ? "#themes" : "#wallpapers");
    render();
  }
});
$("#reset-selection").addEventListener("click",() => {resetFilters(); render();});
$("#empty-reset").addEventListener("click",() => {
  if (state.savedOnly && !state.query && state.group === "all" && state.tone === "all" && state.sort === "curated") state.savedOnly = false;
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
  form.elements.group.value = state.group;
  form.elements.tone.value = state.tone;
  form.elements.sort.value = state.sort;
  openSheet($("#filter-dialog"));
});
$("#clear-filter").addEventListener("click",() => {
  const form = $("#filter-form");
  form.elements.group.value = "all";
  form.elements.tone.value = "all"; form.elements.sort.value = "curated";
});
$("#filter-form").addEventListener("submit",ev => {
  ev.preventDefault();
  state.group = ev.currentTarget.elements.group.value;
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
wide.addEventListener("change",render);
tablet.addEventListener("change",render);
window.addEventListener("storage",ev => {
  if (ev.key === key || ev.key === null) {saved = readSaved(); render(); updateSaveButton();}
});
render();
