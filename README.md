# Math From Zero

An interactive course that takes you from counting to the math inside AI models. You learn each idea by dragging a drawing, predicting, then solving.

77 lessons in 13 parts. Static site, no build step.

```
python3 serve.py        # preview at http://localhost:8765
cd site && node check.mjs   # check every lesson
```

- `site/` the site. Lessons are data in `site/lessons/`; drawings come from `site/engines.js`.
- `PLAN.md` the course plan. `BRIEF.md` the rules for writing a lesson.

Layout inspired by the interactive courses of [@DilumSanjaya](https://x.com/DilumSanjaya).
