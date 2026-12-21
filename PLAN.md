# Math From Zero: course plan (v4, Rumi method, reviewed)

Status: plan only, nothing built. Written 2026-12-21.
"Math From Zero" is a placeholder name.
v4 folds in a four-reviewer attack on v3 (learning design, math order, front-end, red team). Their raw findings are not kept here; the plan is the record.

Method borrowed from three Rumi skills, not their machinery:

| Rumi skill | What this plan takes |
|---|---|
| `curriculum-baked-lesson-plans` | A stage spine with a gate after every stage. Content is made and checked before presentation. A ledger says what is done. |
| `agent-team` | Roles, one board, rounds with exit gates, rival concepts before code, a red team that never builds, a rule for what reaches Kamal. |
| `implementation-plans` | A plan a cold agent can execute, an assumptions table with "checked?", and a review before building. |

Not taken: the Konya drone fleet, merge trains, Notion card gate, Railway and Meta sections. Agents here are in-session subagents.

## 1. Why

Kamal wants to do model research and needs the math under it, from the ground up, by seeing and touching. The site is public, so it must match the four reference sites.

## 2. The big idea

Predict, drag, then solve without the picture. Every concept is one thing you can move, and you move on after you have solved problems with it.

## 3. Rules every task obeys

1. **Content before pixels.** A lesson's text, problems and answers pass their gates before its page is built.
2. **Computed, never authored.** Every number, answer and graph comes from code that runs.
3. **Claims are checked too.** The insight sentence and each "common wrong idea" link to a runnable check (a numeric test or a counterexample). A correct number beside a wrong explanation must not pass.
4. **No forward dependency.** Each lesson lists the terms it introduces and uses. A script reads the lesson text and fails any term used before a lesson that introduces it.
5. **A script writes the ledger, never an agent.** `gate.py <lesson> <stage>` runs the checks and, on pass, moves the file into place and adds the ledger line. `resume.py` lists the first unpassed stage per lesson, so a session that dies mid-round loses nothing.
6. **A model judge advises; it is never the gate of record.** Gates of record are scripts and real people.
7. **Three tiers of interactive.** Tier 1: a registered widget named in JSON (slider, number line, fraction bar, 2D plot). Tier 2: a reusable engine many lessons share (2D linear map, 3D surface, tiny network). Tier 3: one-off custom, capped at about 15 lessons, each signed off by the design owner.
8. **Allowed sources only.** A script refuses any source whose licence is not on the allow-list (CC BY, CC0, public domain). Other sources may inform a reviewer, never the lesson.
9. **One design owner** passes every screen before Kamal sees it.
10. **Budget is a gate.** Every ledger line records cost. A round that passes 1.5 times its estimate stops and reports.

## 4. What a lesson is

About 15 minutes. Fixed order:

1. **Review:** 3 questions from earlier lessons (1, 3 and 7 lessons back).
2. **Hook:** why this matters inside a model, in one line.
3. **Worked example.**
4. **Half-done problem** the learner finishes.
5. **Interactive, predict first:** "where will the point land?" Commit, then drag and see.
6. **Three problems alone, one of them without the picture.** Hints open only after a first try, in 3 levels.
7. **Mastery check:** 3 fresh generated problems; pass is 2 of 3 on a first try. A miss points back to a named earlier lesson. Skipping is allowed but marked.

After it: a "more practice" tail, and a mixed problem set at the end of each part where the method is not named.

Around the lessons:

- **A map, not a list.** The home page is the lesson graph. Pick a target (attention, diffusion) and the site lights up the lessons it needs. "Core" means "needed for your target", worked out from the graph.
- **Placement.** About 5 questions per part let you test out of it.
- **Payoff early.** The first thing on the site is a tiny working model you can poke, before any fractions.
- **Progress without accounts.** Saved in the browser, versioned per lesson, with export and import. A "due today" review queue.

## 5. The spine: how one lesson is made

| Stage | Output | Gate of record |
|---|---|---|
| **A. Source truth** | Concept card: plain definition, prerequisites, 3 worked examples, common wrong ideas, where it shows up in ML, `sources.json` | Licence script; worked examples run in code; math reviewer reads the claims |
| **B. Segmentation** | The lesson graph with `introduces` and `uses` per lesson | Script: no cycle, no term used early, every lesson reachable |
| **C. Enrichment** | Lesson JSON in the section 4 shape, with generated problem bank | Script runs every answer and every claim check; term-leak lint; sameness check on hooks across the part |
| **D0. Interactive spec** | Tier, what you predict, what you drag, what a wrong prediction shows you | Design owner: does a learner who predicted wrong learn something visible? |
| **D. Render** | The live page | Schema check, size budget, automated drag test by pointer and keyboard at 360, 412 and 800 px, design owner look |
| **F. Delivery** | Public deploy | Load test on a slowed phone profile, link check, Kamal's go |

A defect is fixed at the stage where it first went wrong.

## 6. The contracts (written in full in R3, then frozen)

- **Lesson schema:** id, version, prerequisites, introduces, uses, typed blocks (text, math, figure, widget, problem, check, insight), problem types (number with tolerance, multiple choice, drag to order) each with an answer generator, alt text and a long description per figure, a reduced-motion fallback.
- **Component API:** every draggable takes a value and reports changes; arrow keys move it; it announces its meaning to screen readers; handle at least 44 px; state can be saved and restored. Each interactive ships its own test.
- **Design tokens:** 4 px spacing scale, type scale, fixed palette with one meaning per math colour (always paired with a label or shape), motion timings, breakpoints.
- **Stack (R0 confirms):** a static site where text and formulas are plain HTML and only the interactive loads script. One 2D library behind a thin wrapper so it can be swapped. 3D and the tiny network load only on lessons that use them. Size budget per lesson, checked on every build.
- **A kit page** shows every component and token. A lint bans raw colours and spacing in lessons. A screenshot grid of one lesson per part is compared before each part is accepted.

## 7. The org (about 8 agents at once)

| Role | Who | Job |
|---|---|---|
| Operator | Kamal | Signs the bar, picks the look, sets the budget, says go to publish. Also the first real learner |
| Chief of staff | The main session | Runs rounds, reads the board, one batched message to Kamal per round |
| Lead | One agent | Owns the product, decides |
| Design owner | One agent | Owns tokens and the kit; passes or fails every screen |
| Contract owners | One each | Lesson schema · component API |
| Part manager | One per part in build | Runs 3 to 6 lesson workers |
| Red team | One agent, never builds | Attacks the graph, lessons and pages |
| Readers | Real people | Kamal plus 3 to 5 others with little math: timed first tries, logged |

The board is a folder, one file per post, typed (finding, question, answer, challenge, ready, pass, fail).

## 8. Rounds

| Round | What happens | Exit gate |
|---|---|---|
| **R0 Research** | Screenshot the four reference sites in a real browser at three widths. Write a scored checklist of what makes them work. Test the 2D library and the stack on one lesson. Build the source allow-list | Kamal has looked at the screenshots and signed `bar.md`. Every later "we matched it" cites that checklist |
| **R1 Lead design** | Product one-pager, lane list, budget table | Anyone can answer "what is a lesson" from it |
| **R2 Rival concepts** | Two studios each build the same two lessons (fractions, and a matrix moving space) as real pages, then critique each other | Kamal picks one |
| **R3 Contracts** | Section 6 written in full | A worker can build a lesson without asking |
| **R4 Build** | Stage B for the whole course, then lessons through A to D | The ledger |
| **R5 Prove it** | Real readers take the lessons. Red team breaks pages | Readers pass the mastery checks; a test 7 days later on new problems still holds up |
| **R6 Ship** | Deploy | Kamal's go |

## 9. Phases

- **Phase 1, the slice.** R0 to R3, then the tiny-model opener, 10 number lessons and the matrix lesson. Private link. Hard budget cap set in R1.
- **Phase 2, the core path.** About 72 lessons ending at the transformer, each part closing with a small model project.
- **Phase 3, deeper lessons** and the optional tracks.

## 10. Curriculum (reordered after review)

Core path lessons are marked by count; the rest are deeper. The final list is the output of stage B.

0. **Opener:** a tiny model you can poke. What a number, a function and a set are, in one short lesson each.
1. **Numbers** (10 core): number line, negatives, fractions, decimals, percentages, ratios, absolute value, powers and roots, fractional and negative powers (with scientific notation), order of operations. Deeper: primes, estimation.
2. **Algebra** (8 core): variables, equations, inequalities, graphs, lines and slope, quadratics, exponentials, logarithms. Also: sequences, sum (Σ) and product (Π) notation, expanding (a+b)ⁿ, 2×2 systems. Deeper: higher polynomials.
3. **Reading math:** logic, the symbols ∀ ∃ ∈, inverse and composed functions, what a proof is. Short, placed after algebra.
4. **Geometry and trig** (4 core): angles and Pythagoras, sine and cosine on the unit circle, radians and waves, complex numbers as rotation. Deeper: tangent, identities, Fourier.
5. **Counting** (3): permutations, combinations, binomial.
6. **Linear algebra A** (12 core): vectors, adding and scaling, dot product, norms (L1 and L2), cosine similarity, matrix as a move of space, matrix multiply, transpose, determinant, inverse, rank and basis, eigenvectors. **B:** independence, span, column and null space, orthogonality, projection, least squares as projection, change of basis, diagonalisation, SVD and low rank, pseudo-inverse, tensors, shapes and einsum, Cauchy-Schwarz.
7. **Calculus A** (12 core): limits, the number e, derivative as slope, rules, chain rule, max and min, sigmoid and its slope, partial derivatives, gradient, Jacobian, Taylor, integrals as area. **B:** series and geometric series, Euler's formula, fundamental theorem, Hessian and positive definite, directional derivative, matrix calculus, automatic differentiation, change of variables. Deeper: Lagrange multipliers, differential equations.
8. **Probability** (10 core): chance, conditional, Bayes, random variables, PMF PDF CDF, expectation, variance, the normal curve, joint and covariance, law of large numbers and central limit theorem. Also: multivariate normal, PCA (here, after covariance), Jensen's inequality, Monte Carlo. Deeper: Markov chains, exponential family.
9. **Statistics:** maximum likelihood and log-likelihood (core, 1), mean and spread, sampling, prior, posterior and MAP, confidence intervals, hypothesis tests, bootstrap, bias and variance.
10. **Optimization** (6 core): loss, gradient descent, learning rate, stochastic and mini-batch, momentum and Adam, regularisation (L1 and L2). Also: least squares as a gradient, convexity and smoothness, schedules, Newton's method, initialisation, vanishing gradients. Deeper: constraints and duality.
11. **Information theory** (4 core): entropy, cross-entropy, KL divergence, softmax and temperature. Also: mutual information, perplexity.
12. **Computing with numbers:** floating point, rounding and overflow, log-sum-exp, computation graphs. Deeper: big-O, trees.
13. **Inside the models** (6 core, as capstones): neuron, backpropagation, embeddings, attention, transformer block, normalisation. Also: linear and logistic regression, convolution, positional encoding, sampling. Optional tracks: variational autoencoder (with the reparameterisation trick), diffusion, reinforcement learning, kernels.

## 11. Assumptions, and whether each was checked

| Assumption | Checked? |
|---|---|
| The four reference sites can be screenshotted in a real browser | No. R0 does this first |
| Two reference sites share one template | Partly, from page text only |
| Enough allow-listed sources exist for every concept (OpenStax is CC BY; MIT OpenCourseWare is non-commercial; "Mathematics for Machine Learning" is free to read but not openly licensed) | Licences as the reviewer stated them; R0 verifies each |
| One 2D library covers most tier 1 and 2 interactives on a cheap phone | No. R0 tests it |
| Three tiers of interactive cover fractions through attention | No. R2 builds two very different lessons |
| In-session subagents can carry a part with no drone fleet | No. Phase 1 will show it |
| 3 to 5 real low-math readers are available | No. Kamal to name them |
| About 160 lessons, 72 core | Reviewer estimate; stage B decides |

## 12. Open before build

- Budget cap for Phase 1. Blocks R1.
- Who the real readers are. Blocks R5 only.
- Site name and domain. Blocks R6 only.
- A measure-theory track for ML theory. Blocks nothing.
