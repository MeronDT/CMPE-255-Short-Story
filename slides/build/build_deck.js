// Builds slides/dr_reliability_short_story.pptx
// Run from slides/build:  node build_deck.js
const path = require("path");
const fs = require("fs");
const pptxgen = require("pptxgenjs");
// Optional: a helper that writes THEME colors into the .pptx theme. Without it, scheme colors use Office defaults.
const applyTheme = process.env.PPTX_SKILL
  ? require(process.env.PPTX_SKILL + "/scripts/apply_theme.js").applyTheme
  : async () => console.warn("PPTX_SKILL not set: theme colors not applied");

const ROOT = path.resolve(__dirname, "..", "..");
const FIG = (f) => path.join(ROOT, "figures", f);
const OUT = path.join(ROOT, "slides", "dr_reliability_short_story.pptx");

const THEME = {
  name: "Backstage",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1A1F36", lt1: "FFFFFF", dk2: "22264B", lt2: "F3F4F8",
    accent1: "F2A541", accent2: "257DE0", accent3: "F47230", accent4: "00B894",
    accent5: "6A4CE2", accent6: "EC4647", hlink: "257DE0", folHlink: "6A4CE2",
  },
};

const pres = new pptxgen();
pres.layout = "LAYOUT_WIDE"; // 13.33 x 7.5
pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
pres.title = "Unveiling the High-dimensional Backstage: reliable DR for visual analytics";
pres.subject = "CMPE 255 short story on Jeon et al., CHI 2025 (arXiv 2501.10168)";
const C = pres.SchemeColor;
// Speaker notes come from _notes/video_script.md ("## Slide N" sections) when present; otherwise the short fallback.
const SCRIPT = {};
const scriptPath = path.join(ROOT, "_notes", "video_script.md");
if (fs.existsSync(scriptPath)) {
  fs.readFileSync(scriptPath, "utf8").split(/^## Slide (\d+)[ \t]*\r?$/m).forEach((chunk, i, arr) => {
    if (i % 2 === 1) SCRIPT[Number(chunk)] = arr[i + 1].trim();
  });
}
const _addSlide = pres.addSlide.bind(pres);
let slideNo = 0;
pres.addSlide = (opts) => { const sl = _addSlide(opts); sl.__no = ++slideNo; return sl; };
const notes = (sl, fallback) => sl.addNotes(SCRIPT[sl.__no] || fallback);
const W = 13.333, H = 7.5;

// ---------- layouts ----------
pres.defineSlideMaster({
  title: "DARK",
  background: { color: THEME.colors.dk2 },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.8, y: 2.3, w: 11.7, h: 1.6,
      fontFace: THEME.headFontFace, fontSize: 40, bold: true, color: C.background1, valign: "bottom", align: "left", margin: 0 },
      text: "" } },
    { placeholder: { options: { name: "body", type: "body", x: 0.8, y: 4.05, w: 11.7, h: 1.4,
      fontFace: THEME.bodyFontFace, fontSize: 20, color: C.accent1, valign: "top", align: "left", margin: 0 }, text: "" } },
  ],
});
pres.defineSlideMaster({
  title: "LIGHT",
  background: { color: THEME.colors.lt1 },
  slideNumber: { x: 12.45, y: 7.0, w: 0.5, h: 0.3, fontSize: 10, color: "8A8FA3", align: "right" },
  objects: [
    { placeholder: { options: { name: "title", type: "title", x: 0.6, y: 0.35, w: 12.1, h: 0.9,
      fontFace: THEME.headFontFace, fontSize: 32, bold: true, color: C.text2, valign: "middle", align: "left", margin: 0 },
      text: "" } },
    { text: { text: "Jeon et al., CHI '25 · arXiv 2501.10168", options: { x: 0.6, y: 7.0, w: 6, h: 0.3,
      fontSize: 10, color: "8A8FA3", margin: 0 } } },
  ],
});

// ---------- helpers ----------
const SIZES = {
  "fig01_workflow_model.png": 2.267, "fig02_taxonomy.png": 2.172, "fig03_cluster_imbalance.png": 2.135,
  "fig04_corpus_fields.png": 2.49, "fig05_selection_pipeline.png": 3.605, "fig06_expert_scores.png": 2.04,
  "fig07_dr_distortion.png": 2.478, "fig08_tnc_vs_k_digits.png": 2.383, "fig09_hyperparameter_sweep.png": 1.608,
  "fig10_seed_instability.png": 2.598,
};
function img(slide, file, x, y, maxW, maxH, alt) {
  const r = SIZES[file];
  let w = maxW, h = maxW / r;
  if (h > maxH) { h = maxH; w = maxH * r; }
  slide.addImage({ path: FIG(file), x: x + (maxW - w) / 2, y, w, h, altText: alt, objectName: file });
}
function light(title, section) {
  const s = pres.addSlide({ masterName: "LIGHT", sectionTitle: section });
  s.addText(title, { placeholder: "title" });
  return s;
}
function bullets(slide, items, x, y, w, h, size = 16) {
  slide.addText(items.map((t, i) => {
    const runs = typeof t === "string" ? { text: t, options: {} } : t;
    return { text: runs.text, options: { bullet: true, breakLine: i < items.length - 1, ...runs.options } };
  }), { x, y, w, h, fontSize: size, color: C.text1, valign: "top", paraSpaceAfter: 8, isTextBox: true,
    objectName: "bullets" });
}
function card(slide, x, y, w, h, head, body, accent, name) {
  slide.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y, w, h, rectRadius: 0.12, fill: { color: C.background2 },
    line: { color: C.background2 }, objectName: name + "-bg" });
  slide.addShape(pres.shapes.OVAL, { x: x + 0.22, y: y + 0.24, w: 0.34, h: 0.34, fill: { color: accent },
    line: { color: accent }, objectName: name + "-dot" });
  slide.addText(head, { x: x + 0.68, y: y + 0.16, w: w - 0.85, h: 0.5, fontSize: 16, bold: true,
    color: C.text2, valign: "middle", margin: 0, isTextBox: true, objectName: name + "-head" });
  slide.addText(body, { x: x + 0.22, y: y + 0.72, w: w - 0.44, h: h - 0.85, fontSize: 14, color: C.text1,
    valign: "top", margin: 0, isTextBox: true, objectName: name + "-body" });
}
function stat(slide, x, y, w, num, label, name) {
  slide.addText(num, { x, y, w, h: 1.0, fontSize: 54, bold: true, color: C.accent1, fontFace: THEME.headFontFace,
    margin: 0, isTextBox: true, objectName: name + "-num" });
  slide.addText(label, { x, y: y + 1.0, w, h: 0.75, fontSize: 14, color: C.background1, margin: 0, valign: "top",
    isTextBox: true, objectName: name + "-label" });
}

// ---------- 1. title ----------
pres.addSection({ title: "Opening" });
let s = pres.addSlide({ masterName: "DARK", sectionTitle: "Opening" });
s.addText("Unveiling the High-dimensional Backstage", { placeholder: "title" });
s.addText("Why your t-SNE / UMAP plot may be lying, and what 133 papers say about fixing it",
  { placeholder: "body" });
s.addShape(pres.shapes.OVAL, { x: 10.6, y: 0.6, w: 1.9, h: 1.9, fill: { type: "none" },
  line: { color: C.accent1, width: 4 }, objectName: "spotlight" });
s.addText("Short story on Jeon, Lee, Kuo, Yang, Archambault, Ko, Fujiwara, Ma & Seo · ACM CHI 2025 · arXiv 2501.10168\nCMPE 255 Data Mining",
  { x: 0.8, y: 6.1, w: 11.7, h: 0.8, fontSize: 13, color: "C9CCE0", margin: 0, isTextBox: true, objectName: "byline" });
notes(s, "Introduce the topic: dimensionality reduction (DR) is one of the core data-mining tools in this course. " +
  "This CHI 2025 survey asks a simple question: when we look at a 2-D projection of high-dimensional data, how much can we trust what we see?");

// ---------- 2. hook ----------
pres.addSection({ title: "Motivation" });
s = light("Same data, three different stories", "Motivation");
img(s, "fig07_dr_distortion.png", 0.6, 1.4, 12.1, 4.6, "PCA, t-SNE and UMAP projections of the same three 50-D clusters");
s.addText([
  { text: "Ground truth: ", options: { bold: true } },
  { text: "A is tight, B is close to A, C is wide and far away. Only PCA keeps sizes and gaps; t-SNE and UMAP equalize cluster sizes and scramble distances, yet score higher on local metrics (T, C)." },
], { x: 0.6, y: 6.05, w: 12.1, h: 0.8, fontSize: 15, color: C.text1, margin: 0, isTextBox: true, objectName: "caption" });
notes(s, "This is my own experiment, not from the paper. Three Gaussian clusters in 50 dimensions with different spreads and gaps. " +
  "PCA preserves global geometry (Spearman of pairwise distances 0.95). t-SNE and UMAP make every cluster look the same size and move C next to A or B. " +
  "Their trustworthiness and continuity are actually higher, because those metrics look only at local neighbourhoods. That tension is the whole paper in one picture.");

// ---------- 3. paper at a glance ----------
s = pres.addSlide({ masterName: "DARK", sectionTitle: "Motivation" });
s.addText("The paper at a glance", { x: 0.8, y: 0.5, w: 11.7, h: 0.9, fontSize: 34, bold: true, color: C.background1,
  fontFace: THEME.headFontFace, margin: 0, isTextBox: true, objectName: "glance-title" });
const stats = [["133", "papers surveyed\n(1964 – 2024)"], ["6", "workflow stages\n(4 machine, 2 analyst)"],
  ["8", "classes of reliability\nproblem"], ["6", "research clusters from\nmeta-analysis"], ["3", "open challenges,\nchecked by 8 experts"]];
stats.forEach(([n, l], i) => stat(s, 0.8 + i * 2.45, 2.0, 2.2, n, l, "stat" + i));
s.addText("First survey dedicated to the reliability of visual analytics with dimensionality reduction. Published at ACM CHI 2025 (Yokohama). Authors from Seoul National Univ., UNIST, UC Davis, Newcastle Univ. and Linköping Univ.",
  { x: 0.8, y: 4.6, w: 11.7, h: 1.2, fontSize: 17, color: "E1E3EE", margin: 0, isTextBox: true, objectName: "glance-body" });
notes(s, "Five numbers to remember. The contribution is not a new algorithm but a map of the field: a workflow model, a taxonomy, a meta-analysis that clusters the papers, and a list of open challenges.");

// ---------- 4. method ----------
pres.addSection({ title: "Survey design" });
s = light("How the survey was built", "Survey design");
img(s, "fig05_selection_pipeline.png", 0.6, 1.35, 12.1, 3.4, "Paper selection pipeline 85 to 133");
bullets(s, [
  "Keyword query: (DR OR dimension reduction OR multidimensional projection OR MDS) AND (reliability OR trustworthy OR distortion OR uncertainty OR quality)",
  "39 seeds + 180 papers from their related work = 219 → screened to 141 → 133 after a unanimous three-author check",
  "Three coders, iterative thematic analysis; initial Cohen's κ = 0.63, refined over two rounds",
], 0.6, 4.85, 12.1, 2.0, 15);
notes(s, "Standard systematic-review protocol. The interesting detail is that 85 keyword hits became 133 papers mostly via snowballing, so the corpus reaches back to 1964 projection pursuit work.");

// ---------- 5. workflow ----------
s = light("Architecture: the DR visual-analytics workflow", "Survey design");
img(s, "fig01_workflow_model.png", 0.6, 1.3, 8.0, 5.4, "Workflow model with four machine stages and two analyst stages");
card(s, 8.95, 1.45, 3.8, 2.4, "Machine side", "Preprocessing → DR → Quantitative evaluation → Visualization. Every stage has configurations an analyst must pick.", C.accent2, "c-machine");
card(s, 8.95, 4.1, 3.8, 2.4, "Analyst side", "Sensemaking and Interaction close the loop: the analyst re-configures any stage and runs again.", C.accent3, "c-analyst");
notes(s, "This is the paper's 'architecture'. Inspired by van Wijk's model of visualization and by the KDD process from Fayyad et al. 1996, which we covered in class. " +
  "The key point: unreliability can enter at any machine stage, and the analyst's loop can amplify it.");

// ---------- 6. taxonomy ----------
s = light("A four-dimensional taxonomy", "Survey design");
img(s, "fig02_taxonomy.png", 0.6, 1.3, 12.1, 5.6, "Taxonomy: stage, problem, aim, solution");
notes(s, "Every paper gets tagged on four axes: where the problem originates, what kind of problem, what the paper aims for, and what it contributes. " +
  "Turning each paper into a binary vector over these 23 categories is what makes the meta-analysis possible.");

// ---------- 7. eight problems ----------
s = light("Eight ways a projection can mislead", "Survey design");
const probs = [
  ["Inaccurate", "Distorts true neighbours, distances or clusters"],
  ["Suboptimal", "Wrong technique or hyperparameters for the task"],
  ["Incomplete", "Cannot show every structure at once (local vs global)"],
  ["Unstable", "Changes with seed, initialization or small data edits"],
  ["Uninterpretable", "Axes and positions have no clear meaning"],
  ["Unscalable", "Too many subspaces to inspect as dimensions grow"],
  ["Irreflective", "Ignores what the domain expert already knows"],
  ["Uninformed", "Analyst does not know the pitfalls or options"],
];
const accents = [C.accent2, C.accent3, C.accent4, C.accent1];
probs.forEach(([h, b], i) => {
  const col = i % 4, row = Math.floor(i / 4);
  card(s, 0.6 + col * 3.1, 1.7 + row * 2.4, 2.85, 1.95, h, b, accents[col], "p" + i);
});
notes(s, "The eight problem classes. The first four are about the algorithm's output; the last four are about people. " +
  "My experiments in the next section reproduce the first, second and fourth.");

// ---------- 8. meta-analysis ----------
pres.addSection({ title: "Findings" });
s = light("Meta-analysis: data mining the survey itself", "Findings");
img(s, "fig03_cluster_imbalance.png", 0.6, 1.3, 7.9, 5.5, "Bar chart of six paper clusters");
card(s, 8.85, 1.45, 3.9, 2.55, "How", "Binary taxonomy vectors, Jaccard distance; hierarchical, DBSCAN and HDBSCAN tuned by Bayesian optimization (100 iterations) on silhouette.", C.accent2, "c-how");
card(s, 8.85, 4.25, 3.9, 2.45, "Result", "Hierarchical clustering wins: 7 clusters, silhouette 0.292, merged by hand to 6 roles.", C.accent3, "c-res");
notes(s, "This is the most CMPE-255 part of the paper: the authors cluster their own literature. " +
  "Pioneers build DR techniques (48 papers, 36%). Judges build metrics, Instructors give guidance, Explorers navigate subspaces, Explainers overlay distortions on plots, Architects build full VA systems. " +
  "Note the silhouette of 0.292 is weak, which is why manual validation was needed.");

// ---------- 9. imbalance ----------
s = light("The imbalance: many new methods, little evaluation", "Findings");
img(s, "fig04_corpus_fields.png", 0.6, 1.4, 7.6, 3.3, "Corpus by publication field");
bullets(s, [
  "48 Pioneer papers vs. 17 Judge and only 6 Explorer papers",
  "Only 5 of 22 Instructor papers run human-centered experiments",
  "Only 2 of 133 papers come from HCI venues",
  "Low-level accuracy is well studied; interpretability and domain knowledge are not",
], 8.5, 1.5, 4.3, 5.2, 16);
s.addText("Authors' observation: t-SNE, UMAP and PCA dominate practice, even for tasks they handle poorly (density, global distances).",
  { x: 0.6, y: 5.0, w: 7.6, h: 1.4, fontSize: 15, italic: true, color: C.text2, margin: 0, isTextBox: true, objectName: "imb-quote" });
notes(s, "The paper's headline finding. The field keeps inventing projections but rarely checks whether people read them correctly. That is why the authors call on the HCI community.");

// ---------- 10. metrics ----------
pres.addSection({ title: "Experiments" });
s = light("Metrics have hyperparameters too", "Experiments");
img(s, "fig08_tnc_vs_k_digits.png", 0.6, 1.3, 12.1, 4.6, "Trustworthiness and continuity versus k on digits");
s.addText([
  { text: "Digits, 64-D → 2-D. ", options: { bold: true } },
  { text: "At k = 10 t-SNE wins clearly (T 0.986 vs PCA 0.816). At k = 400 PCA wins (0.819 vs 0.777). Global distance correlation: PCA 0.64, t-SNE 0.37, UMAP 0.27." },
], { x: 0.6, y: 6.0, w: 12.1, h: 0.8, fontSize: 15, color: C.text1, margin: 0, isTextBox: true, objectName: "tnc-caption" });
notes(s, "The survey's Quantitative Evaluation stage has its own configuration: the metric and its hyperparameter. " +
  "Trustworthiness and Continuity need a neighbourhood size k. Change k and the ranking of methods flips. Reporting one k is a reliability problem in itself.");

// ---------- 11. configuration & instability ----------
s = light("Suboptimal: one knob reshapes the picture", "Experiments");
img(s, "fig09_hyperparameter_sweep.png", 0.6, 1.3, 8.6, 5.55, "t-SNE perplexity and UMAP n_neighbors sweep");
bullets(s, [
  "Cluster shapes and spacing change from panel to panel",
  "The gaps between A, B and C cannot be read off any single setting",
  "The \"right\" setting depends on the task, which is exactly the paper's suboptimality problem",
], 9.5, 1.6, 3.25, 5.0, 16);
notes(s, "One knob at a time, everything else fixed. This is my stand-in for an ablation study, since a survey has none of its own. " +
  "Notice how the relative position of A, B and C changes with the setting.");

s = light("Unstable: only the random seed changed", "Experiments");
img(s, "fig10_seed_instability.png", 0.6, 1.3, 12.1, 4.65, "UMAP with three random seeds on digits");
s.addText([
  { text: "Same data, same settings. ", options: { bold: true } },
  { text: "Procrustes disparity between layouts reaches 0.31, yet trustworthiness stays at 0.975 – 0.978. A single quality score cannot tell you the layout moved." },
], { x: 0.6, y: 6.05, w: 12.1, h: 0.8, fontSize: 15, color: C.text1, margin: 0, isTextBox: true, objectName: "seed-caption" });
notes(s, "Digit 0 stays isolated, but where 1 and 7 sit relative to the other digits changes from seed to seed. " +
  "If an analyst reads meaning into the distance between two clusters, a different seed could tell a different story.");

// ---------- 12. challenges ----------
pres.addSection({ title: "Challenges" });
s = light("Three open challenges, checked by experts", "Challenges");
card(s, 0.6, 1.35, 3.9, 1.65, "1 · Human-centered evaluation", "Few user studies, none on preprocessing, and none covering modern t-SNE/UMAP broadly.", C.accent2, "ch1");
card(s, 4.7, 1.35, 3.9, 1.65, "2 · Beyond 2-D scatterplots", "3-D, immersive, torus or sphere layouts, parallel coordinates.", C.accent3, "ch2");
card(s, 8.8, 1.35, 3.9, 1.65, "3 · Libraries", "Only one library in the corpus; nothing for the visualization stage.", C.accent4, "ch3");
img(s, "fig06_expert_scores.png", 0.6, 3.2, 12.1, 3.65, "Heatmap of expert Likert scores");
notes(s, "Eight experts (academia and industry, average h-index 15.5) rated each challenge on significance and urgency. " +
  "All averages are above neutral. Challenge 2 is the least urgent (3.75), because even experts struggle to imagine alternatives to scatterplots. " +
  "Completeness got only 3.38: experts think scalability and speed are missing.");

// ---------- 13. related surveys ----------
s = light("Where this survey sits among related work", "Challenges");
const rel = [
  ["Nonato & Aupetit, TVCG 2019", "Links projection techniques to distortions, tasks and layout enrichment; the closest prior survey."],
  ["Espadoto et al., TVCG 2021", "Quantitative benchmark of 44 DR techniques on 18 datasets with standard quality metrics."],
  ["Sacha et al., TVCG 2017", "Structured analysis of how users interact with DR; the source of the interaction loop."],
  ["Kobak & Linderman, Nat. Biotech 2021", "Shows initialization, not the algorithm, drives global structure in t-SNE and UMAP."],
  ["Wattenberg et al., Distill 2016", "\"How to use t-SNE effectively\": perplexity, cluster sizes and distances can mislead."],
];
rel.forEach(([h, b], i) => {
  const y = 1.4 + i * 1.08;
  s.addShape(pres.shapes.OVAL, { x: 0.6, y: y + 0.12, w: 0.42, h: 0.42, fill: { color: C.accent1 }, line: { color: C.accent1 }, objectName: "rel-dot" + i });
  s.addText(String(i + 1), { x: 0.6, y: y + 0.12, w: 0.42, h: 0.42, fontSize: 14, bold: true, color: C.text2, align: "center", valign: "middle", margin: 0, isTextBox: true, objectName: "rel-n" + i });
  s.addText([{ text: h, options: { bold: true, breakLine: true } }, { text: b, options: { color: "4A4F66" } }],
    { x: 1.25, y, w: 11.4, h: 0.95, fontSize: 15, color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: "rel-t" + i });
});
notes(s, "The rubric asks to bring in other surveys. These five are cited by the paper and give the background: the earlier taxonomy of distortions, the large benchmark, the interaction survey, and two widely read practical warnings.");

// ---------- 14. practitioner checklist ----------
pres.addSection({ title: "Takeaways" });
s = light("A practitioner checklist", "Takeaways");
const checks = [
  ["Scale first", "Preprocessing changes the patterns you will see"],
  ["Match method to task", "Clusters → t-SNE/UMAP; distances or density → PCA, MDS, others"],
  ["Sweep the knobs", "Perplexity, n_neighbors, init, seed; look for what persists"],
  ["Score at several k", "Report T&C over a range, plus a global measure"],
  ["Overlay distortion", "Use Explainer-style views before trusting a gap"],
  ["Share the analysis", "Code and dashboards help the field study real practice"],
];
checks.forEach(([h, b], i) => {
  const col = i % 3, row = Math.floor(i / 3);
  card(s, 0.6 + col * 4.1, 1.7 + row * 2.3, 3.85, 1.85, h, b, [C.accent2, C.accent3, C.accent4][col], "k" + i);
});
notes(s, "Combines the paper's 'call for analysts' (Sect. 8.1) with what the experiments showed. Use this slide to give your own opinion about which items matter most.");

// ---------- 15. closing ----------
s = pres.addSlide({ masterName: "DARK", sectionTitle: "Takeaways" });
s.addText("A projection is a hypothesis, not a photograph", { placeholder: "title" });
s.addText("Paper: arxiv.org/abs/2501.10168 · Interactive guide: dr-reliability.github.io/guide\nCode, figures and slides: github.com/MeronDT/CMPE-255-Exploratory-data-analysis",
  { placeholder: "body" });
s.addShape(pres.shapes.OVAL, { x: 10.6, y: 0.6, w: 1.9, h: 1.9, fill: { type: "none" },
  line: { color: C.accent1, width: 4 }, objectName: "spotlight-end" });
notes(s, "Wrap up with your own opinion: what surprised you, what you would study next, and whether you agree with the call for more human-centered evaluation.");

(async () => {
  await pres.writeFile({ fileName: OUT });
  await applyTheme(OUT, THEME);
  console.log("wrote", OUT);
})();
