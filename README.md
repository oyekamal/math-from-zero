# Math From Zero

**Live site: https://math-from-zero-one.vercel.app/**

An interactive course that takes you from counting to the math inside AI models. You learn each idea by dragging a drawing, predicting, then solving.

77 lessons in 13 parts. Static site, no build step.

```
python3 serve.py        # preview at http://localhost:8765
cd site && node check.mjs   # check every lesson
```

- `site/` the site. Lessons are data in `site/lessons/`; drawings come from `site/engines.js`.
- `BRIEF.md` the rules for writing a lesson.

## Contributing

Fixes and new lessons are welcome.

- Found a wrong explanation, a broken step or a typo? Open an issue with the lesson name and step number, or send a pull request.
- To add or change a lesson, read `BRIEF.md` first. A lesson is plain data: steps of type IDEA, TRY IT, PREDICT and a final CHECK with computed answers.
- Before you open a pull request, run `cd site && node check.mjs`. It must end with `OK`.
- Write in plain English with short sentences. Many readers do not have English as a first language.

Licence: MIT.

Layout inspired by the interactive courses of [@DilumSanjaya](https://x.com/DilumSanjaya).
