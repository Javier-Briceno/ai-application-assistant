# Job Application Assistant

Compares a job posting with your stored profile and scores the match from 0 to
100. If the result is `pass` or `caution`, it drafts a tailored CV and a German
cover letter. If it is `fail`, it explains what is missing.

This is a local prototype built with seven n8n workflows, PostgreSQL and Claude
models.

```mermaid
flowchart LR
  UI[Browser UI] --> W[n8n webhook]
  W --> G[Prompt-injection check]
  G --> C[Profile, company research, CV translation]
  C --> S[Scoring: model analysis, scores computed in code]
  S -->|pass or caution| A[CV and cover letter]
  S -->|fail| F[Gap analysis]
  C <--> DB[(PostgreSQL)]
```

## Example

The model estimates skill matches and classifies gaps. JavaScript computes
five dimension scores, adds them up and applies weights and minimum scores
to decide whether the posting gets `fail`, `caution` or `pass`.

These fields come from running both scoring nodes in Node.js with
[fictional model output and role settings](test/example.json).

```json
{"score":68,"score_weighted":0.67,"threshold":"pass"}
```

## User interface

`job-application-ui/` is a small JavaScript page without a build step. You pick or
create a profile, paste the posting and start the analysis. It shows the score
with five dimensions (technical, requirements, role fit, location, strategic)
and the report, and lets you copy text or download the CV and cover letter as
`.docx`. It calls n8n on `localhost:5678`.

```sh
cd job-application-ui
npm start
```

## Setup

You need a self-hosted n8n, PostgreSQL, an Anthropic API key and a SerpAPI key.
Import the workflows from `workflows/`, assign your own credentials and follow
[docs/setup-guide.md](docs/setup-guide.md). Set your own Google Sheet in the
evaluation trigger and in the `Set Outputs` node (`YOUR_SHEET_ID`) of
`main-workflow.json` if you want to run evaluations.

## Limits

- This version was never run from start to finish. The seven files import into
  n8n 2.4.7 and the tests run the scoring code. The model calls, the company
  search and the database steps were not run.
- Prototype for a local n8n instance. The webhooks have no authentication; do
  not expose them to the internet.
- The model can misjudge a match or invent details. Check every claim before you send
  anything.
- Your CV and the posting are sent to the model provider.

## Docs

- [docs/reference.md](docs/reference.md): workflows, scoring thresholds, database, API
- [docs/setup-guide.md](docs/setup-guide.md)
- [docs/architecture.md](docs/architecture.md)
- [config/candidate_context_template.md](config/candidate_context_template.md)

## Use of AI

I use AI coding assistants to write and revise the code.

## Tests

Run `node --test` from the repository root with Node.js 22. No dependencies are required.

## License

[MIT](LICENSE)
