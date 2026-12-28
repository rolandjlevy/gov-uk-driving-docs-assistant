# GOV.UK driving docs assistant

Ask a question about UK driving and get an answer taken from GOV.UK, with links to the pages it used.

**[Try it here](https://gov-uk-driving-docs-assistant.vercel.app)**

This is an unofficial personal project. It is not run by GOV.UK or the DVLA, it is not legal advice, and it can get things wrong. Check the linked page before you rely on an answer.

## How it works

1. You type a question.
2. An AI searches a copy of 70 GOV.UK pages about driving and vehicles.
3. It reads what it finds and writes an answer with links.
4. If those pages don't answer the question, it is meant to tell you so.

## Why I built it

To show that I can build an AI tool and also measure how well it works.

These tests are called **evals** (short for "evaluations"). Think of an exam with a marking scheme: each question lists the facts a good answer should contain, and a second AI marks each answer against them. I compare three approaches:

| Approach | Expected facts included |
| --- | --- |
| AI answering from memory | 53% |
| AI with one search | 82% |
| AI that can search several times and read pages | 97% |

**Treat these figures as early results.** They come from one run on 40 questions, and the expected answers were drafted by AI and only partly checked by me. A mistake has since been found in one of them. The test now has 46 harder questions, which have not all been run yet.

A high score also does not mean every answer is right: these figures do not count extra wrong statements.

[See the results in detail](https://gov-uk-driving-docs-assistant.vercel.app/evals)

## Your privacy

Your question is sent to two AI companies, Anthropic and Voyage AI, so it can be answered. This app does not save it. Please don't include personal details.

## For developers

Built with TypeScript, Next.js, Claude, Voyage AI and Postgres (Neon). See the [developer notes](docs/DEVELOPERS.md).

## Licence

Page text is from GOV.UK under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). The code is under the [MIT licence](LICENSE).
