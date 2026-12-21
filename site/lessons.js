// Index. Lessons are data in lessons/*.js; an id listed in `parts` with no lesson shows as "soon".
import core from './lessons/core.js';
import a from './lessons/a.js'; import b from './lessons/b.js'; import c from './lessons/c.js'; import d from './lessons/d.js';
import e from './lessons/e.js'; import f from './lessons/f.js'; import g from './lessons/g.js'; import h from './lessons/h.js';

export const parts = [
  [1, 'Numbers', [['number-line', 'The Number Line'], ['below-zero', 'Below Zero'], ['fractions', 'Fractions'], ['decimals', 'Decimals'], ['percentages', 'Percentages'], ['ratios', 'Ratios'], ['powers-roots', 'Powers and Roots'], ['order-of-operations', 'Order of Operations']]],
  [2, 'Algebra', [['variables', 'Variables'], ['equations', 'Equations as a Balance'], ['graphs', 'Graphs'], ['lines-slope', 'Lines and Slope'], ['quadratics', 'Quadratics'], ['exponentials', 'Exponentials'], ['logarithms', 'Logarithms'], ['sum-notation', 'Sum Notation']]],
  [3, 'Reading math', [['logic', 'Logic'], ['symbols', 'The Symbols'], ['functions', 'Functions'], ['proof', 'What a Proof Is']]],
  [4, 'Geometry and trig', [['pythagoras', 'Angles and Pythagoras'], ['sine-cosine', 'Sine and Cosine'], ['radians-waves', 'Radians and Waves'], ['complex-numbers', 'Complex Numbers']]],
  [5, 'Counting', [['permutations', 'Permutations'], ['combinations', 'Combinations'], ['binomial', 'Binomial']]],
  [6, 'Linear algebra', [['vectors', 'Vectors'], ['dot-product', 'Dot Product'], ['norms', 'Norms'], ['matrix-moves-space', 'A Matrix Moves Space'], ['matrix-multiply', 'Matrix Multiply'], ['determinant', 'Determinant'], ['inverse', 'Inverse'], ['rank-basis', 'Rank and Basis'], ['eigenvectors', 'Eigenvectors'], ['svd', 'SVD']]],
  [7, 'Calculus', [['limits', 'Limits'], ['number-e', 'The Number e'], ['derivative', 'Derivative as Slope'], ['chain-rule', 'Chain Rule'], ['max-min', 'Max and Min'], ['gradient', 'Gradient'], ['jacobian', 'Jacobian'], ['taylor', 'Taylor'], ['integrals', 'Integrals']]],
  [8, 'Probability', [['chance', 'Chance'], ['conditional', 'Conditional Probability'], ['bayes', 'Bayes'], ['random-variables', 'Random Variables'], ['expectation', 'Expectation'], ['variance', 'Variance'], ['normal-curve', 'The Normal Curve'], ['central-limit', 'Central Limit Theorem']]],
  [9, 'Statistics', [['maximum-likelihood', 'Maximum Likelihood'], ['sampling', 'Sampling'], ['confidence-intervals', 'Confidence Intervals'], ['bias-variance', 'Bias and Variance']]],
  [10, 'Optimization', [['loss', 'Loss'], ['gradient-descent', 'Gradient Descent'], ['learning-rate', 'Learning Rate'], ['mini-batches', 'Mini-batches'], ['adam', 'Momentum and Adam'], ['regularisation', 'Regularisation']]],
  [11, 'Information', [['entropy', 'Entropy'], ['cross-entropy', 'Cross-entropy'], ['kl-divergence', 'KL Divergence'], ['softmax', 'Softmax']]],
  [12, 'Computing with numbers', [['floating-point', 'Floating Point'], ['log-sum-exp', 'Log-sum-exp'], ['computation-graphs', 'Computation Graphs']]],
  [13, 'Inside the models', [['neuron', 'A Neuron'], ['backpropagation', 'Backpropagation'], ['embeddings', 'Embeddings'], ['attention', 'Attention'], ['transformer-block', 'Transformer Block'], ['normalisation', 'Normalisation']]],
];
const all = [core, a, b, c, d, e, f, g, h].flat();
// course order, not file order
export const lessons = parts.flatMap(p => p[2].map(([id]) => all.find(l => l.id === id)).filter(Boolean));
