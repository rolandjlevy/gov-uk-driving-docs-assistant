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
| AI answering from memory | 51% |
| AI with one search | 84% |
| AI that can search several times and read pages | 90% |

**Treat these figures with care.** They come from 46 questions, 40 of which have expected facts. AI drafted those facts and checked them against GOV.UK. I hand-checked only a sample. A second marking run scored the last approach at 94%, so small differences are not proof.

A high score also does not mean every answer is right: these figures do not count extra wrong statements.

[See the results in detail](https://gov-uk-driving-docs-assistant.vercel.app/evals)

## Your privacy

Your question is sent to two AI companies, Anthropic and Voyage AI, so it can be answered. This app does not save it. Please don't include personal details.

## For developers

Built with TypeScript, Next.js, Claude, Voyage AI and Postgres (Neon). See the [developer notes](docs/DEVELOPERS.md).

## Licence

Page text is from GOV.UK under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). The code is under the [MIT licence](LICENSE).
