"""Figures for the short story on Jeon et al., "Unveiling High-dimensional Backstage" (CHI '25).

Two kinds of figures:
  * Redrawn summaries of the survey (workflow model, taxonomy, cluster sizes, corpus, expert scores).
    Numbers come straight from the paper (Sects. 3-7, Tables 1 and 4).
  * A small experiment that reproduces the reliability problems the survey catalogues
    (inaccuracy, suboptimality, instability) with PCA, t-SNE and UMAP on synthetic data
    and on the scikit-learn digits dataset, scored with Trustworthiness & Continuity.

Run:  python code/make_figures.py      (writes PNGs to figures/ and tables to results/)
"""
from __future__ import annotations

import warnings
from pathlib import Path

import matplotlib.pyplot as plt
import numpy as np
import pandas as pd
from matplotlib.patches import FancyArrowPatch, FancyBboxPatch
from scipy.spatial import procrustes
from scipy.spatial.distance import pdist
from scipy.stats import spearmanr
from sklearn.datasets import load_digits
from sklearn.decomposition import PCA
from sklearn.manifold import TSNE, trustworthiness
from sklearn.preprocessing import StandardScaler

warnings.filterwarnings("ignore")
import umap  # noqa: E402  (imported after the filter: umap warns on import)

ROOT = Path(__file__).resolve().parents[1]
FIG = ROOT / "figures"
RES = ROOT / "results"
FIG.mkdir(exist_ok=True)
RES.mkdir(exist_ok=True)

# Palette (validated categorical order; <=3 series on scatter plots)
BLUE, ORANGE, AQUA = "#257de0", "#f47230", "#00b894"
TEXT, TEXT2, GRID = "#191919", "#666666", "#e6e6e6"
MACHINE, ANALYST = "#cce3fd", "#fde0d2"

plt.rcParams.update({
    "font.family": "DejaVu Sans", "font.size": 11, "text.color": TEXT,
    "axes.edgecolor": "#bbbbbb", "axes.labelcolor": TEXT2, "axes.titleweight": "bold",
    "axes.titlesize": 13, "axes.spines.top": False, "axes.spines.right": False,
    "xtick.color": TEXT2, "ytick.color": TEXT2, "axes.grid": False,
    "savefig.dpi": 200, "savefig.bbox": "tight", "figure.facecolor": "white",
})


def save(fig, name):
    fig.savefig(FIG / name)
    plt.close(fig)
    print("wrote", name)


def continuity(X, Y, k):
    # Continuity is Trustworthiness with the roles of the two spaces swapped.
    return trustworthiness(Y, X, n_neighbors=k)


def global_corr(X, Y):
    # Spearman correlation between all pairwise distances: how well global geometry survives.
    return spearmanr(pdist(X), pdist(Y)).correlation


# ----------------------------------------------------------------------------------------------
# 1. Survey summaries
# ----------------------------------------------------------------------------------------------
def fig_workflow():
    fig, ax = plt.subplots(figsize=(12, 4.9))
    ax.set_xlim(0, 12)
    ax.set_ylim(0, 4.9)
    ax.axis("off")
    machine = [("Preprocessing", 0.3), ("Dimensionality\nReduction", 3.2),
               ("Quantitative\nEvaluation", 6.1), ("Visualization", 9.0)]
    for label, x in machine:
        ax.add_patch(FancyBboxPatch((x, 2.6), 2.6, 1.2, boxstyle="round,pad=0.04,rounding_size=0.15",
                                    fc=MACHINE, ec=BLUE, lw=1.5))
        ax.text(x + 1.3, 3.2, label, ha="center", va="center", fontsize=12, weight="bold")
    for x0, x1 in [(2.9, 3.2), (5.8, 6.1), (8.7, 9.0)]:
        ax.add_patch(FancyArrowPatch((x0, 3.2), (x1, 3.2), arrowstyle="-|>", mutation_scale=16, color=TEXT2))
    analyst = [("Sensemaking", 7.6), ("Interaction", 2.0)]
    for label, x in analyst:
        ax.add_patch(FancyBboxPatch((x, 0.5), 2.6, 1.0, boxstyle="round,pad=0.04,rounding_size=0.15",
                                    fc=ANALYST, ec=ORANGE, lw=1.5))
        ax.text(x + 1.3, 1.0, label, ha="center", va="center", fontsize=12, weight="bold")
    ax.add_patch(FancyArrowPatch((10.3, 2.55), (9.4, 1.55), arrowstyle="-|>", mutation_scale=16, color=TEXT2))
    ax.add_patch(FancyArrowPatch((7.55, 1.0), (4.65, 1.0), arrowstyle="-|>", mutation_scale=16, color=TEXT2))
    ax.add_patch(FancyArrowPatch((2.8, 1.55), (1.6, 2.55), arrowstyle="-|>", mutation_scale=16, color=TEXT2,
                                 connectionstyle="arc3,rad=-0.2"))
    ax.text(0.2, 4.55, "Machine stages (where unreliability originates)", color=BLUE, weight="bold")
    ax.text(0.2, 0.05, "Analyst stages", color=ORANGE, weight="bold")
    ax.text(4.5, 3.9, "technique · hyperparameters ·\ninit · objective · distance", ha="center",
            fontsize=8.5, color=TEXT2)
    ax.text(7.4, 3.9, "metrics ·\nmetric hyperparameters", ha="center", fontsize=8.5, color=TEXT2)
    ax.text(6.1, 0.65, "re-configure any stage", ha="center", fontsize=9, color=TEXT2)
    ax.set_title("The DR visual-analytics workflow model (redrawn from Jeon et al., Fig. 3)", loc="left")
    save(fig, "fig01_workflow_model.png")


def fig_taxonomy():
    dims = {
        "Stage\n(where it originates)": ["Preprocessing", "Dimensionality Reduction",
                                         "Quantitative Evaluation", "Visualization"],
        "Problem\n(what goes wrong)": ["Inaccurate", "Suboptimal", "Incomplete", "Unstable", "Uninterpretable",
                                       "Unscalable (dimensionality)", "Irreflective of domain knowledge",
                                       "Uninformed"],
        "Aim\n(what the paper wants)": ["Enhance reliability", "Enhance awareness", "Enhance approachability"],
        "Solution\n(what it contributes)": ["Improve DR stage", "Improve evaluation stage",
                                            "Improve visualization stage", "DR framework",
                                            "Visual analytics system", "Literature review",
                                            "Human-centered experiment", "Computational experiment"],
    }
    fig, ax = plt.subplots(figsize=(13, 5.6))
    ax.set_xlim(0, 13)
    ax.set_ylim(0, 10)
    ax.axis("off")
    colors = [BLUE, ORANGE, AQUA, "#6a4ce2"]
    for i, (head, items) in enumerate(dims.items()):
        x = 0.2 + i * 3.2
        ax.add_patch(FancyBboxPatch((x, 8.3), 3.0, 1.4, boxstyle="round,pad=0.03,rounding_size=0.15",
                                    fc=colors[i], ec="none"))
        ax.text(x + 1.5, 9.0, head, ha="center", va="center", color="white", weight="bold", fontsize=11)
        for j, it in enumerate(items):
            y = 7.5 - j * 0.95
            ax.add_patch(FancyBboxPatch((x, y), 3.0, 0.78, boxstyle="round,pad=0.02,rounding_size=0.1",
                                        fc="#f5f5f5", ec="#dddddd"))
            ax.text(x + 1.5, y + 0.39, it, ha="center", va="center", fontsize=9.5)
    ax.set_title("Four-dimensional taxonomy used to classify the 133 surveyed papers", loc="left")
    save(fig, "fig02_taxonomy.png")


def fig_clusters():
    # Cluster sizes: Pioneer rows 1-48, Judge 17, Instructor 22, Explorer 6 (stated in Sect. 6.3);
    # Explainer rows 94-111 and Architect rows 112-133 (Table 1 row ranges).
    df = pd.DataFrame({
        "cluster": ["Pioneer", "Instructor", "Architect", "Explainer", "Judge", "Explorer"],
        "n": [48, 22, 22, 18, 17, 6],
        "role": ["new / improved DR techniques", "guidelines, reviews, experiments", "VA systems around DR",
                 "overlays that expose distortion", "new evaluation metrics", "subspace exploration"],
    })
    fig, ax = plt.subplots(figsize=(10, 4.4))
    bars = ax.barh(df["cluster"][::-1], df["n"][::-1], color=[GRID] * 5 + [BLUE], height=0.62)
    for b, n, role in zip(bars, df["n"][::-1], df["role"][::-1]):
        ax.text(b.get_width() + 0.6, b.get_y() + b.get_height() / 2,
                f"{n}  ({n / 133:.0%})  — {role}", va="center", fontsize=10, color=TEXT)
    ax.set_xlim(0, 75)
    ax.set_xlabel("papers (of 133)")
    ax.tick_params(axis="y", length=0)
    ax.set_title("Research imbalance: over a third of the field builds new DR techniques", loc="left")
    fig.text(0.01, -0.03, "Clusters from hierarchical clustering on binary taxonomy vectors (Jaccard), "
             "silhouette 0.292, 7→6 clusters after manual merge.", fontsize=8.5, color=TEXT2)
    save(fig, "fig03_cluster_imbalance.png")
    df.to_csv(RES / "cluster_sizes.csv", index=False)


def fig_corpus():
    df = pd.DataFrame({"field": ["Visualization & VA", "Machine learning", "Data mining & statistics",
                                 "Multidisciplinary", "Preprints", "HCI"], "n": [95, 22, 7, 5, 4, 2]})
    fig, ax = plt.subplots(figsize=(9, 3.6))
    bars = ax.barh(df["field"][::-1], df["n"][::-1], color=BLUE, height=0.6)
    for b, n in zip(bars, df["n"][::-1]):
        ax.text(b.get_width() + 1, b.get_y() + b.get_height() / 2, str(n), va="center")
    ax.set_xlim(0, 110)
    ax.tick_params(axis="y", length=0)
    ax.set_xlabel("papers")
    ax.set_title("Where the surveyed papers were published (Fig. 1f)", loc="left")
    save(fig, "fig04_corpus_fields.png")


def fig_selection():
    steps = [("Keyword search\n(VIS, TVCG, EuroVis,\nPacificVis, CGF, CHI)", 85), ("Seed papers", 39),
             ("+ related work\n(citation snowball)", 219), ("Screened", 141), ("Final corpus", 133)]
    fig, ax = plt.subplots(figsize=(11, 2.6))
    ax.set_xlim(0, 11)
    ax.set_ylim(0, 2.6)
    ax.axis("off")
    for i, (lab, n) in enumerate(steps):
        x = 0.1 + i * 2.2
        ax.add_patch(FancyBboxPatch((x, 0.5), 1.8, 1.6, boxstyle="round,pad=0.03,rounding_size=0.15",
                                    fc=MACHINE if i < 4 else BLUE, ec=BLUE))
        ax.text(x + 0.9, 1.6, str(n), ha="center", fontsize=20, weight="bold",
                color="white" if i == 4 else TEXT)
        ax.text(x + 0.9, 0.95, lab, ha="center", va="center", fontsize=8.2, color="white" if i == 4 else TEXT)
        if i:
            ax.add_patch(FancyArrowPatch((x - 0.38, 1.3), (x - 0.02, 1.3), arrowstyle="-|>",
                                         mutation_scale=14, color=TEXT2))
    ax.set_title("Paper selection pipeline (May 2024 search)", loc="left")
    save(fig, "fig05_selection_pipeline.png")


def fig_expert():
    # Table 4 averages over 8 experts (Likert 1-5). Q6 completeness was asked once for all challenges.
    idx = ["Q1 important problem", "Q2 advances knowledge", "Q3 practical impact",
           "Q4 urgent now", "Q5 prevents harm"]
    data = np.array([[4.50, 4.13, 4.50], [4.25, 4.13, 4.00], [4.50, 4.50, 4.88],
                     [4.63, 3.75, 4.50], [4.13, 3.88, 4.13]])
    cols = ["C1 human-centered\nevaluations", "C2 beyond 2D\nscatterplots", "C3 libraries"]
    fig, ax = plt.subplots(figsize=(8.2, 4.4))
    im = ax.imshow(data, cmap="Blues", vmin=3, vmax=5, aspect="auto")
    for i in range(data.shape[0]):
        for j in range(data.shape[1]):
            ax.text(j, i, f"{data[i, j]:.2f}", ha="center", va="center",
                    color="white" if data[i, j] > 4.4 else TEXT, fontsize=11)
    ax.set_xticks(range(3), cols)
    ax.set_yticks(range(5), idx)
    ax.tick_params(length=0)
    for s in ax.spines.values():
        s.set_visible(False)
    cb = fig.colorbar(im, ax=ax, fraction=0.04)
    cb.set_label("mean Likert (3 = neutral, 5 = strongly agree)")
    ax.set_title("Expert validation of the three challenges (n = 8)", loc="left")
    fig.text(0.01, -0.03, "Completeness (Q6, all challenges together): mean 3.38, three experts at 2–3.",
             fontsize=9, color=TEXT2)
    save(fig, "fig06_expert_scores.png")
    pd.DataFrame(data, index=idx, columns=[c.replace("\n", " ") for c in cols]).to_csv(RES / "expert_scores.csv")


# ----------------------------------------------------------------------------------------------
# 2. Experiment: the reliability problems, reproduced
# ----------------------------------------------------------------------------------------------
def make_clusters(seed=0):
    """Three Gaussian clusters in 50-D with very different spreads and gaps.

    A and B are close neighbours; C is far away. A is tight, B is medium, C is wide.
    A faithful 2-D map should show A small, C big, and C far from the A-B pair.
    """
    rng = np.random.default_rng(seed)
    d, n = 50, 200
    centers = np.zeros((3, d))
    centers[1, 0] = 6.0     # B: close to A
    centers[2, 0] = 40.0    # C: far away
    spreads = [0.5, 1.5, 4.0]
    X = np.vstack([centers[i] + rng.normal(0, spreads[i], size=(n, d)) / np.sqrt(d) * 3 for i in range(3)])
    y = np.repeat([0, 1, 2], n)
    return X, y


def embed(X, method, seed=0, **kw):
    if method == "PCA":
        return PCA(n_components=2, random_state=seed).fit_transform(X)
    if method == "t-SNE":
        return TSNE(n_components=2, random_state=seed, init="pca", perplexity=kw.get("perplexity", 30)).fit_transform(X)
    if method == "UMAP":
        return umap.UMAP(n_components=2, random_state=seed, n_neighbors=kw.get("n_neighbors", 15)).fit_transform(X)
    raise ValueError(method)


def scatter(ax, Y, y, title):
    for c, col, lab in zip(range(3), [BLUE, ORANGE, AQUA], ["A (tight)", "B (medium, near A)", "C (wide, far)"]):
        ax.scatter(Y[y == c, 0], Y[y == c, 1], s=9, color=col, alpha=0.8, label=lab, linewidths=0)
    ax.set_title(title, fontsize=11.5)
    ax.set_xticks([])
    ax.set_yticks([])
    for s in ax.spines.values():
        s.set_visible(False)


def fig_distortion():
    X, y = make_clusters()
    fig, axes = plt.subplots(1, 3, figsize=(13, 4.3))
    rows = []
    for ax, m in zip(axes, ["PCA", "t-SNE", "UMAP"]):
        Y = embed(X, m)
        scatter(ax, Y, y, m)
        rows.append({"method": m, "T@10": trustworthiness(X, Y, n_neighbors=10), "C@10": continuity(X, Y, 10),
                     "global_dist_spearman": global_corr(X, Y)})
        r = rows[-1]
        ax.text(0.02, -0.08, f"T={r['T@10']:.3f}  C={r['C@10']:.3f}  ρ_global={r['global_dist_spearman']:.2f}",
                transform=ax.transAxes, fontsize=9.5, color=TEXT2)
    h, l = axes[0].get_legend_handles_labels()
    fig.legend(h, l, loc="upper left", bbox_to_anchor=(0.01, 1.03), ncol=3, frameon=False, fontsize=10,
               markerscale=2)
    fig.suptitle("Same data, three stories: cluster sizes and gaps are not preserved", x=0.01, ha="left",
                 weight="bold", y=1.1)
    save(fig, "fig07_dr_distortion.png")
    pd.DataFrame(rows).round(3).to_csv(RES / "synthetic_metrics.csv", index=False)


def fig_tnc_curve():
    digits = load_digits()
    X = StandardScaler().fit_transform(digits.data)
    Ys = {m: embed(X, m) for m in ["PCA", "t-SNE", "UMAP"]}
    ks = [5, 10, 20, 50, 100, 200, 400]
    rows = []
    for m, Y in Ys.items():
        for k in ks:
            rows.append({"method": m, "k": k, "trustworthiness": trustworthiness(X, Y, n_neighbors=k),
                         "continuity": continuity(X, Y, k)})
        rows.append({"method": m, "k": "global", "trustworthiness": np.nan, "continuity": np.nan,
                     "global_dist_spearman": global_corr(X, Y)})
    df = pd.DataFrame(rows)
    df.round(4).to_csv(RES / "digits_tnc.csv", index=False)
    d = df[df.k != "global"].astype({"k": int})
    fig, axes = plt.subplots(1, 2, figsize=(12, 4.2), sharey=True)
    for ax, metric in zip(axes, ["trustworthiness", "continuity"]):
        for m, col in zip(["PCA", "t-SNE", "UMAP"], [BLUE, ORANGE, AQUA]):
            s = d[d.method == m]
            ax.plot(s.k, s[metric], color=col, lw=2, marker="o", ms=5, label=m)
            ax.text(s.k.iloc[-1] * 1.08, s[metric].iloc[-1], m, color=TEXT, va="center", fontsize=10)
        ax.set_xscale("log")
        ax.set_xticks(ks, [str(k) for k in ks])
        ax.set_xlabel("neighbourhood size k (a metric hyperparameter!)")
        ax.set_title(metric.capitalize())
        ax.grid(axis="y", color=GRID)
        ax.set_xlim(4, 800)
    axes[0].set_ylabel("score")
    axes[0].legend(frameon=False, loc="lower left")
    fig.suptitle("Digits (64-D → 2-D): which method 'wins' depends on k", x=0.01, ha="left", weight="bold", y=1.04)
    save(fig, "fig08_tnc_vs_k_digits.png")


def fig_hyperparams():
    X, y = make_clusters()
    fig, axes = plt.subplots(2, 3, figsize=(13, 8))
    for ax, p in zip(axes[0], [5, 30, 100]):
        Y = embed(X, "t-SNE", perplexity=p)
        scatter(ax, Y, y, f"t-SNE, perplexity = {p}")
    for ax, nn in zip(axes[1], [5, 15, 100]):
        Y = embed(X, "UMAP", n_neighbors=nn)
        scatter(ax, Y, y, f"UMAP, n_neighbors = {nn}")
    axes[0, 0].legend(loc="upper left", bbox_to_anchor=(0, 1.25), ncol=3, frameon=False)
    fig.suptitle("Suboptimal configuration: one hyperparameter reshapes the picture", x=0.01, ha="left",
                 weight="bold", y=1.0)
    save(fig, "fig09_hyperparameter_sweep.png")


def fig_seeds():
    digits = load_digits()
    X = StandardScaler().fit_transform(digits.data)
    y = digits.target
    seeds = [0, 1, 2]
    Ys = [embed(X, "UMAP", seed=s) for s in seeds]
    fig, axes = plt.subplots(1, 3, figsize=(13, 4.3))
    focus = {0: BLUE, 1: ORANGE, 7: AQUA}   # highlight three digits, rest in gray (<=3 hues on a scatter)
    rows = []
    for ax, s, Y in zip(axes, seeds, Ys):
        other = ~np.isin(y, list(focus))
        ax.scatter(Y[other, 0], Y[other, 1], s=5, color="#cfcfcf", linewidths=0, label="other digits")
        for dgt, col in focus.items():
            ax.scatter(Y[y == dgt, 0], Y[y == dgt, 1], s=7, color=col, linewidths=0, label=f"digit {dgt}")
        disp = procrustes(Ys[0], Y)[2]
        rows.append({"seed": s, "procrustes_disparity_vs_seed0": disp,
                     "T@10": trustworthiness(X, Y, n_neighbors=10)})
        ax.set_title(f"UMAP, random_state = {s}\nProcrustes disparity vs seed 0: {disp:.3f}", fontsize=11)
        ax.set_xticks([])
        ax.set_yticks([])
        for sp in ax.spines.values():
            sp.set_visible(False)
    h, l = axes[0].get_legend_handles_labels()
    fig.legend(h, l, loc="upper left", bbox_to_anchor=(0.01, 1.06), ncol=4, frameon=False, fontsize=10,
               markerscale=2.5)
    fig.suptitle("Instability: only the random seed changed", x=0.01, ha="left", weight="bold", y=1.13)
    save(fig, "fig10_seed_instability.png")
    pd.DataFrame(rows).round(4).to_csv(RES / "seed_instability.csv", index=False)


if __name__ == "__main__":
    fig_workflow()
    fig_taxonomy()
    fig_clusters()
    fig_corpus()
    fig_selection()
    fig_expert()
    fig_distortion()
    fig_tnc_curve()
    fig_hyperparams()
    fig_seeds()
