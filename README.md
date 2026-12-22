# Job Application Assistant

A job posting takes time to compare with your own profile and to answer. This
prototype scores a pasted posting from 0 to 100 against a stored candidate
profile. For `pass` and `caution` it drafts a tailored CV and an `Anschreiben`
(German cover letter). For `fail` it returns a gap analysis.

It is built from seven n8n workflows, PostgreSQL and Claude models.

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

Invented to show the shape of a result. It is not the output of a real run.

> Posting: "Working student, Python backend, 20 h per week, on site in Cologne."
>
> Score 71, `pass`. Strong: Python, SQL. Gap: no production experience with Docker.
> Returned: score report, rewritten CV, line diff to the original CV, cover letter.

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

- Prototype for a local n8n instance. The webhooks have no authentication; do
  not expose them to the internet.
- There are no automated tests and no CI.
- Scores and drafts come from language models. Check every claim before you send
  anything.
- Your CV and the posting are sent to the model provider.

## Docs

- [docs/reference.md](docs/reference.md): workflows, scoring thresholds, database, API
- [docs/setup-guide.md](docs/setup-guide.md)
- [docs/architecture.md](docs/architecture.md)
- [config/candidate_context_template.md](config/candidate_context_template.md)

## Use of AI

I use AI coding assistants to draft and revise code. I define the requirements
and limits, and check the changes.
