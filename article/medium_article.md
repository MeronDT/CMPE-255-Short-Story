# Your Scatterplot Is Lying to You: What 133 Papers Say About Trusting t-SNE and UMAP

*A tour of the CHI 2025 survey "Unveiling High-dimensional Backstage," plus a few experiments of my own*

---

![Same data, three stories](../figures/fig07_dr_distortion.png)
*Three clusters in 50 dimensions, projected three ways. Which picture is true? (Figure by the author.)*

Look at the three plots above. They show the same 600 points, which form three clusters in 50-dimensional space. I built the data so that I know the ground truth. Cluster A is tight and compact. Cluster B is a bit looser and sits right next to A. Cluster C is wide and very far from the other two.

PCA, on the left, gets this right. A is small, B is next to it, and C is big and far away. t-SNE and UMAP tell a different story. All three clusters look about the same size, and the far-away cluster C ends up sitting next to the others as if it were a neighbour.

Here is the uncomfortable part. On standard quality metrics, t-SNE and UMAP score *higher* than PCA (trustworthiness 0.918 and 0.888 vs. 0.867). By the usual checks, the more misleading pictures look like the better ones.

Anyone who has taken a data mining course has made a plot like this and drawn conclusions from it. Clusters look separate, so we call them separate. Two groups look far apart, so we call them different. A recent survey from CHI 2025 asks how much of that we can actually trust.

## The paper

**"Unveiling High-dimensional Backstage: A Survey for Reliable Visual Analytics with Dimensionality Reduction"** is by Hyeon Jeon, Hyunwook Lee, Yun-Hsin Kuo, Taehyun Yang, Daniel Archambault, Sungahn Ko, Takanori Fujiwara, Kwan-Liu Ma and Jinwook Seo. The authors are from Seoul National University, UNIST, UC Davis, Newcastle University and Linköping University. It appeared at the ACM CHI Conference on Human Factors in Computing Systems in 2025 ([arXiv:2501.10168](https://arxiv.org/abs/2501.10168)).

The title's metaphor is a good one. A 2-D projection is the stage: it's what the audience sees. The real high-dimensional data, and every choice made to produce the picture, sits backstage, and that's where things go wrong. The authors say this is the first survey focused specifically on the *reliability* of visual analytics built on dimensionality reduction (DR). They don't ask which DR technique is best. They ask when, why and how the whole pipeline misleads the person looking at it.

The survey covers **133 papers published between 1964 and 2024** and makes five contributions:

1. A workflow model of how analysts actually use DR
2. A four-part taxonomy for classifying reliability problems and solutions
3. A meta-analysis that clusters the 133 papers into six research roles
4. Three open challenges, checked with eight outside experts
5. Evidence that the field's research effort is badly imbalanced

## How the survey was built

![Paper selection pipeline](../figures/fig05_selection_pipeline.png)

The authors searched the main visualization and HCI venues (IEEE VIS, TVCG, EuroVis, PacificVis, Computer Graphics Forum and the ACM CHI family) in May 2024. They combined DR terms ("dimensionality reduction", "multidimensional projection", "multidimensional scaling") with reliability terms ("trustworthy", "distortion", "uncertainty", "quality"). That gave 85 papers, which two authors narrowed to 39 seed papers. Reading those papers' related work added 180 more candidates (219 in total). Screening cut this to 141, and a final pass, in which three authors all had to agree, removed 8 more to reach 133.

Three authors coded each paper through iterative thematic analysis. Their first agreement score (Cohen's kappa) was 0.63, which they improved over two rounds of revision. That's a standard, careful protocol for a systematic review.

The search started in visualization venues, and it shows in the corpus. 95 papers are from visualization and visual analytics, 22 from machine learning, 7 from data mining and statistics, and only 2 from HCI.

![Corpus by field](../figures/fig04_corpus_fields.png)

## The architecture: a workflow with six stages

![Workflow model](../figures/fig01_workflow_model.png)
*Redrawn from Jeon et al., Fig. 3.*

The paper's core structure is a workflow model with two kinds of stages. If you've seen the KDD process, it will look familiar, and the authors cite Fayyad et al. (1996) as one of their inspirations.

**Machine stages**, where unreliability can originate:

- **Preprocessing:** cleaning, scaling and normalizing the data
- **Dimensionality Reduction:** choosing a technique, its hyperparameters, its initialization, its objective function and its distance function
- **Quantitative Evaluation:** scoring the projection with metrics, each of which has its own hyperparameters
- **Visualization:** turning the 2-D coordinates into a picture, usually a scatterplot

**Analyst stages:**

- **Sensemaking:** reading patterns off the picture
- **Interaction:** going back and changing something in any earlier stage

The point of the model is that every stage involves a choice, and every choice can distort what the analyst ends up believing. The loop can make things worse, too: an analyst who likes a picture can keep tuning until the picture says what they hoped.

## The taxonomy: eight ways a projection can mislead

![Taxonomy](../figures/fig02_taxonomy.png)

Each of the 133 papers is tagged along four dimensions:

- **Stage:** where the problem originates (the four machine stages)
- **Problem:** what kind of unreliability it is
- **Aim:** what the paper wants to improve (reliability itself, analysts' awareness of it, or how approachable the tools are)
- **Solution:** what the paper contributes (a better DR technique, a better metric, a visualization fix, a framework, a full system, a review, or a human or computational experiment)

The Problem dimension is the most useful part for practitioners. Here are its eight classes in plain terms:

- **Inaccurate:** the projection distorts true neighbours, distances or clusters.
- **Suboptimal:** the technique or its settings are a poor fit for the task.
- **Incomplete:** no single 2-D view can show every structure, so local detail and global layout trade off.
- **Unstable:** the result changes with the random seed, the initialization or small edits to the data.
- **Uninterpretable:** the axes and positions have no clear meaning.
- **Unscalable:** as dimensionality grows, there are too many subspaces to explore.
- **Irreflective:** the projection ignores what a domain expert already knows.
- **Uninformed:** the analyst doesn't know the pitfalls, or the alternatives.

The first four are problems with the algorithm's output. The last four are about the people using it, which is the paper's real argument. Reliability isn't only a property of an algorithm; it also depends on the person reading the plot.

## Data mining the survey itself

![Six clusters](../figures/fig03_cluster_imbalance.png)

This is my favourite section, because the authors apply data mining to their own literature. Each paper becomes a binary vector with one bit per taxonomy category. They compared hierarchical clustering, DBSCAN and HDBSCAN using Jaccard distance, and tuned each one's hyperparameters with 100 iterations of Bayesian optimization, using the silhouette coefficient as the target.

Hierarchical clustering won, with seven clusters and a silhouette of 0.292. Two authors then reviewed the clusters by hand and merged two that had similar purposes. The result is six research roles:

- **Pioneer (48 papers):** new or improved DR techniques, both static ones and ones that update from user interaction
- **Instructor (22):** guidance on choosing configurations, through reviews and experiments
- **Architect (22):** full visual analytics systems that help people understand DR or their data
- **Explainer (18):** overlays on the scatterplot that show where and how much it is distorted
- **Judge (17):** new evaluation metrics and strategies
- **Explorer (6):** tools for exploring the many subspaces of high-dimensional data

## The headline finding: we keep building, but rarely check

Over a third of the field (36%) is building new projection techniques. Far fewer papers check whether those techniques help people reason correctly. Only 5 of the 22 Instructor papers include a human-centered experiment, and none of them examine preprocessing, even though something as simple as normalization can change which patterns appear.

The authors also observe (though they say this is not yet validated) that t-SNE, UMAP and PCA dominate real-world practice, even for tasks they're known to handle poorly, such as judging cluster density or comparing global distances. Their verdict: low-level accuracy is well studied, while interpretability and domain knowledge are neglected.

## My experiments: one knob at a time

A survey has no ablation study of its own, so I ran a few small ones to see the paper's problem classes for myself. The code is in my GitHub repo. To score each projection I used **Trustworthiness and Continuity** (Venna & Kaski, 2006), which are among the metrics the survey covers most often:

- **Trustworthiness** asks: are the points that look close in 2-D actually close in the original space?
- **Continuity** asks the reverse: did the points that were close originally stay close in 2-D?

Both depend on a neighbourhood size *k*, and that turns out to matter a great deal.

### The metric has a hyperparameter too

![T&C vs k](../figures/fig08_tnc_vs_k_digits.png)

On scikit-learn's handwritten digits (64 dimensions), t-SNE looks clearly better than PCA at k = 10, with a trustworthiness of 0.986 vs. 0.816. At k = 400 the ranking flips: PCA scores 0.819, t-SNE 0.777 and UMAP 0.749. A global measure, the correlation between all pairwise distances before and after projection, favours PCA by a wide margin (0.64 vs. 0.37 for t-SNE and 0.27 for UMAP).

So a sentence like "t-SNE has higher trustworthiness" is incomplete unless it says at what *k*. This is exactly the paper's point that the Quantitative Evaluation stage has configurations of its own.

### One hyperparameter reshapes the picture

![Hyperparameter sweep](../figures/fig09_hyperparameter_sweep.png)

On the same synthetic clusters as the opening figure, I varied t-SNE's perplexity (5, 30, 100) and UMAP's `n_neighbors` (5, 15, 100) and kept everything else fixed. The clusters' shapes, their sizes and the gaps between them all change. None of these settings is wrong in general; each one is suited to a different question. This is the paper's *suboptimal* problem.

### Only the random seed changed

![Seed instability](../figures/fig10_seed_instability.png)

Finally, I ran UMAP on the digits three times and changed nothing but the random seed. Digit 0 always lands off on its own, but digits 1 and 7 move around relative to the other digits. The difference between layouts, measured by Procrustes disparity, reaches 0.31. Meanwhile trustworthiness barely moves, staying between 0.975 and 0.978. The metric says the three runs are equally good, even though they'd lead a reader to different conclusions about which digits resemble each other. This is the paper's *unstable* problem, and it shows why a single quality score isn't enough.

## Three open challenges

![Expert scores](../figures/fig06_expert_scores.png)

After their analysis, the authors propose three challenges for the field:

1. **We lack human-centered evaluations.** We need user studies that cover modern techniques like t-SNE and UMAP, the preprocessing stage, and the question of whether metric scores match what humans actually perceive. The authors also call for replication studies and for computational models of human perception.
2. **We need visual representations beyond 2-D scatterplots.** Options include 3-D and immersive views, non-Euclidean layouts such as a torus or sphere (which have helped with graph data), and other idioms such as parallel coordinates.
3. **We lack libraries.** Only one of the 133 papers contributes a library, and it covers evaluation metrics only. Nothing supports the visualization stage, and most of the newer techniques can't be installed in a straightforward way.

To check these challenges, the authors interviewed eight experts from academia and industry, with an average h-index of 15.5. All three challenges averaged above 4 out of 5 on significance. The libraries challenge scored highest on practical impact (4.88). The challenge about going beyond scatterplots scored lowest on urgency (3.75), because even the experts found it hard to imagine what should replace them.

Two quotes stood out to me. One expert said, "The way we perceive clusters or patterns is not the way the machine computes such clusters and patterns." Another said, "It will be good if we have a library in which everyone can build on top of it, just like D3."

The experts were less sure the list was complete, rating completeness at only 3.38. Several argued that scalability and speed matter as well: a faster pipeline lets you try more configurations, and that makes the analysis more reliable indirectly.

## Where this survey fits among related work

This isn't the first survey on DR for visualization, and reading it next to a few others helps show what's new:

- **Nonato & Aupetit (IEEE TVCG, 2019)** catalogued projection techniques by the distortions they produce, the tasks they support and how layouts can be enriched. It is the closest earlier survey, and it focuses on the projection rather than the whole workflow.
- **Espadoto et al. (IEEE TVCG, 2021)** benchmarked 44 DR techniques on 18 datasets using quality metrics. It's a computational *Instructor*-type paper in the new survey's terms, and it shows exactly the limit the CHI paper points out: metrics, not people.
- **Sacha et al. (IEEE TVCG, 2017)** surveyed how users *interact* with DR, which grounds the analyst loop in the workflow model.
- **Kobak & Linderman (Nature Biotechnology, 2021)** showed that much of the global structure t-SNE and UMAP preserve comes from the initialization rather than the algorithm itself. It's a good example of the *unstable* and *suboptimal* problems.
- **Wattenberg, Viégas & Johnson ("How to Use t-SNE Effectively," Distill, 2016)** is the well-known interactive warning that cluster sizes and distances in t-SNE can mean nothing. My first figure reproduces their lesson in miniature.

What the CHI 2025 survey adds is the view across the whole workflow. It treats preprocessing, metrics, visualization and the human reader as equally able to introduce error, and it uses its own taxonomy to measure where the research community has, and hasn't, been looking.

## My two cents

**What I liked.** The workflow model is the most useful thing in the paper. It made me realize that I usually treat "run UMAP" as a single step, when in fact it involves at least five decisions, plus another two when I score the result. The meta-analysis is also a neat touch: using clustering to organize a clustering-heavy field is satisfying, and it turns "we think the field is imbalanced" into a number.

**What I'd question.** A few details made me read more carefully. The abstract mentions five experts, while the body describes eight. The counts of papers by field add up to 135, not 133. The best clustering had a silhouette of only 0.292, which indicates weak structure, and the six clusters needed manual merging. None of this undermines the main message, but the six-role breakdown is better read as a helpful lens than as a natural split in the data. The expert validation is also small: eight people, each paid about $20, answering five questions per challenge. That supports the challenges, but it doesn't prove them.

I also noticed that the paper explicitly excludes clustering methods from its scope, even though so much of data mining practice is "project with UMAP, then cluster on the projection." That combination is where I'd expect the worst reliability problems, so it seems like an obvious next survey.

**What I'll do differently.** After running the experiments, my personal checklist is:

- Scale the data deliberately, and note how I did it.
- Choose the method based on the question. t-SNE and UMAP are for local clusters. PCA or MDS are better when global distances or density matter.
- Try several perplexities or neighbour counts and several seeds, and trust only the structure that persists.
- Report trustworthiness and continuity across a range of *k*, together with a global measure, rather than a single number.
- Treat any gap between clusters as a hypothesis to check in the original space, not as a finding.

A projection is a hypothesis, not a photograph. This survey is a good map of the work behind the picture, and a reminder that the most important part of the workflow is the person reading the plot.

---

**Links**

- Paper: [arXiv:2501.10168](https://arxiv.org/abs/2501.10168) (CHI '25, DOI [10.1145/3706598.3713551](https://doi.org/10.1145/3706598.3713551))
- The authors' interactive reading guide: [dr-reliability.github.io/guide](https://dr-reliability.github.io/guide)
- Code, figures and slides for this article: [github.com/MeronDT/CMPE-255-Exploratory-data-analysis](https://github.com/MeronDT/CMPE-255-Exploratory-data-analysis)
- Slides: `<SlideShare link>`

*Figures of the workflow model, taxonomy, clusters, corpus, selection pipeline and expert scores are redrawn from Jeon et al. (2025) for commentary. All experiment figures are my own.*
