# Unveiling the High-dimensional Backstage: Reliable Visual Analytics with Dimensionality Reduction

CMPE 255 (Data Mining) short story on the survey

> Hyeon Jeon, Hyunwook Lee, Yun-Hsin Kuo, Taehyun Yang, Daniel Archambault, Sungahn Ko, Takanori Fujiwara, Kwan-Liu Ma, Jinwook Seo.
> **"Unveiling High-dimensional Backstage: A Survey for Reliable Visual Analytics with Dimensionality Reduction."**
> *ACM CHI Conference on Human Factors in Computing Systems (CHI '25)*, Yokohama, 2025.
> [arXiv:2501.10168](https://arxiv.org/abs/2501.10168) · [DOI 10.1145/3706598.3713551](https://doi.org/10.1145/3706598.3713551) · [authors' interactive guide](https://dr-reliability.github.io/guide)

## Links

| Artifact | Link |
|---|---|
| Medium article | `[<Medium link>](https://medium.com/@meron.tesfandrias/your-scatterplot-is-lying-to-you-what-133-papers-say-about-trusting-t-sne-and-umap-90fdf9c84c4d?sharedUserId=meron.tesfandrias)` (source: [article/medium_article.md](article/medium_article.md)) |
| Slides on SlideShare | `<SlideShare link>` |
| Slides in this repo | [slides/dr_reliability_short_story.pdf](slides/dr_reliability_short_story.pdf) · [.pptx](slides/dr_reliability_short_story.pptx) |
| Video walkthrough (10–15 min) | `<video link>` |

## What the paper is about

Dimensionality reduction (PCA, t-SNE, UMAP, ...) is how most of us look at high-dimensional data, but every 2-D projection distorts something. This survey reviews **133 papers (1964–2024)** on what makes DR-based visual analytics unreliable and how the research community has tried to fix it.

Its contributions:

1. **A workflow model.** Four machine stages (Preprocessing → DR → Quantitative Evaluation → Visualization) plus two analyst stages (Sensemaking, Interaction) in a loop. It builds on van Wijk's model and the KDD process.
2. **A four-dimensional taxonomy.** Each paper is coded by *Stage* (where the problem originates), *Problem* (8 classes: inaccurate, suboptimal, incomplete, unstable, uninterpretable, unscalable, irreflective of domain knowledge, uninformed), *Aim* (reliability, awareness, approachability) and *Solution* (8 contribution types).
3. **A meta-analysis that clusters the literature.** Binary taxonomy vectors, Jaccard distance, and hierarchical/DBSCAN/HDBSCAN tuned with Bayesian optimization on silhouette. Hierarchical clustering won with silhouette 0.292, and its seven clusters were merged by hand into six roles: Pioneer (48), Instructor (22), Architect (22), Explainer (18), Judge (17), Explorer (6).
4. **Three open challenges, rated by 8 experts.** (1) too few human-centered evaluations, (2) too much reliance on 2-D scatterplots, (3) too few libraries.
5. **An imbalance in the field.** Many papers propose new DR techniques; few evaluate or explain them, and only 2 of the 133 come from HCI venues.

## Repository contents

```
├── README.md
├── requirements.txt
├── article/medium_article.md  # Medium article source
├── code/
│   └── make_figures.py        # regenerates every figure and results table
├── figures/                   # PNGs used in the article and slides
├── results/                   # CSV tables behind the figures
├── slides/
│   ├── dr_reliability_short_story.pptx
│   ├── dr_reliability_short_story.pdf
│   └── build/build_deck.js    # pptxgenjs script that builds the deck
└── video/                     # recorded walkthrough (MP4)
```

## Figures

| | |
|---|---|
| ![workflow](figures/fig01_workflow_model.png) Workflow model (redrawn from the paper) | ![taxonomy](figures/fig02_taxonomy.png) Four-dimensional taxonomy |
| ![clusters](figures/fig03_cluster_imbalance.png) Six paper clusters and the research imbalance | ![experts](figures/fig06_expert_scores.png) Expert ratings of the three challenges |

Figures 1–6 summarise numbers reported in the paper. Figures 7–10 come from a small experiment in this repo.

## Companion experiment: reproducing the problems

A survey has no ablations of its own, so `code/make_figures.py` reproduces three of the paper's problem classes with PCA, t-SNE and UMAP. Each run changes one thing at a time. Quality is measured with Trustworthiness & Continuity (T&C, Venna & Kaski 2006) and with a global measure, the Spearman correlation between all pairwise distances before and after projection.

**Inaccuracy: three Gaussian clusters in 50-D with different spreads and gaps** (`results/synthetic_metrics.csv`)

| Method | T@10 | C@10 | Global distance ρ |
|---|---|---|---|
| PCA | 0.867 | 0.887 | **0.945** |
| t-SNE | **0.918** | **0.926** | 0.612 |
| UMAP | 0.888 | 0.912 | 0.408 |

t-SNE and UMAP score higher on the local metrics, yet they make all three clusters look the same size and move the far cluster next to the others.

![distortion](figures/fig07_dr_distortion.png)

**The metric's own hyperparameter: scikit-learn digits (64-D)** (`results/digits_tnc.csv`)

| Method | T@10 | T@400 | Global distance ρ |
|---|---|---|---|
| PCA | 0.816 | **0.819** | **0.639** |
| t-SNE | **0.986** | 0.777 | 0.367 |
| UMAP | 0.975 | 0.749 | 0.271 |

The ranking flips as the neighbourhood size *k* grows.

![tnc](figures/fig08_tnc_vs_k_digits.png)

**Suboptimal configuration and instability.** Sweeping t-SNE perplexity and UMAP `n_neighbors` reshapes the layout (Fig. 9). Changing only UMAP's random seed moves the layout by a Procrustes disparity of up to 0.31, while T@10 stays between 0.975 and 0.978 (`results/seed_instability.csv`, Fig. 10).

## Related surveys used for context

- L. G. Nonato and M. Aupetit, "Multidimensional Projection for Visual Analytics: Linking Techniques with Distortions, Tasks, and Layout Enrichment," *IEEE TVCG*, 2019.
- M. Espadoto, R. M. Martins, A. Kerren, N. S. T. Hirata, A. C. Telea, "Toward a Quantitative Survey of Dimension Reduction Techniques," *IEEE TVCG*, 2021.
- D. Sacha et al., "Visual Interaction with Dimensionality Reduction: A Structured Literature Analysis," *IEEE TVCG*, 2017.
- D. Kobak and G. C. Linderman, "Initialization is critical for preserving global data structure in both t-SNE and UMAP," *Nature Biotechnology*, 2021.
- M. Wattenberg, F. Viégas, I. Johnson, "How to Use t-SNE Effectively," *Distill*, 2016.

## Reproducing

```bash
python -m venv .venv
.venv/Scripts/activate            # Windows  (source .venv/bin/activate on macOS/Linux)
pip install -r requirements.txt
python code/make_figures.py       # writes figures/ and results/, about 2 minutes on a laptop
```

To rebuild the slides: `cd slides/build && npm install pptxgenjs && node build_deck.js`. The deck's custom colors are applied by an optional theme helper (`PPTX_SKILL` environment variable). Without it the deck builds with Office's default colors, so treat the `.pptx` in this repo as the reference copy.

Figures 1–6 restate results from Jeon et al. (CHI '25, arXiv 2501.10168, CC BY-NC-ND 4.0). They are redrawn here for educational commentary, with credit to the authors.
