# ADR 0039: A backend would hold shared builds only

- Status: Proposed (2026-12-23), nothing of it is built
- Date: 2026-12-23
- Would amend: [ADR 0001](0001-the-build-lives-in-the-page-address-and-nowhere-else.md)

## Context

The planner is a static page on a free plan. The owner asked on 2026-12-23 whether it should get a
backend, and which one still fits into free plans.

The game data does not need one: it changes only with a release, and
[ADR 0038](0038-a-service-worker-keeps-the-sites-files-through-a-release.md) covers its size. A backend
pays off for what the visitors make and the page cannot hold: a short link in place of a long one, and
later a public list of builds.

The free plans, read on 2026-12-23:

| Service            | Free plan                                                                |
| ------------------ | ------------------------------------------------------------------------ |
| GitHub Pages       | a site of 1 GB, a soft limit of 100 GB of traffic a month                |
| Cloudflare Workers | 100,000 requests a day, 10 ms of processor time a request                |
| Cloudflare D1      | 5 million rows read and 100,000 written a day, 5 GB in all, 10 databases |
| Cloudflare KV      | 100,000 reads and 1,000 writes a day, 1 GB                               |

Past a free limit a request fails, and no charge is named.

## Proposal

- **The site stays on GitHub Pages.** One Cloudflare Worker with one D1 database answers beside it.
- **The link stays the build.** A long link never needs the backend. When the Worker is down or its day's
  limit is used up, Share gives the long link as it does today.
- **Two calls to begin with:**

  | Call               | What it does                                                               |
  | ------------------ | -------------------------------------------------------------------------- |
  | `POST /builds`     | Takes `{ "code": "..." }` and answers with the build's id, 201 or 200      |
  | `GET /builds/{id}` | Answers with the code, kept by browsers and the edge for good, 404 if none |

- **The id is made from the code**, the first ten characters of its SHA-256 in base 62. The same build
  has the same id, so a repeated or retried call stores nothing twice, and a stored build never changes.
- **One table**, `builds`: `id` as the primary key, `code`, `created_on`, `opened_on`. A row is a few
  hundred bytes, so 5 GB is room for millions. `opened_on` is written once a month at most, and a build
  nobody opened for two years is deleted by a scheduled run.
- **The Worker checks the shape alone**: the characters of a build code and its longest length. The
  planner's own reader refuses what is no build when it opens. Building the catalog in the Worker would
  not fit into 10 ms.
- **No accounts, no cookies, no addresses stored.** A build name is the visitor's own text and travels
  inside the code.
- **Against abuse**: a request of 1 KB at most, a limit per address and minute, and answers for the
  planner's own page alone.

A public list is a second step. It needs a report button and someone who looks at the reports, because
the names are free text, and that is work and not a limit of a plan.

## Considered

- **KV in place of D1.** 1,000 writes a day is the first limit a shared link would meet, and a list needs
  a query.
- **Moving the site to Cloudflare as well.** Its headers can be set there, which would do the work of the
  service worker, but every link shared so far points to `github.io`.
- **Accounts.** Passwords or a sign-in provider, mails and deletion requests, for a planner whose build
  fits into a link.
- **Supabase, Firebase and the like.** Not compared by their limits.

## Consequences

None until it is accepted. It would be a second thing to deploy and watch, and the first place where
the project keeps something of a visitor's.

Not verified: how the free plan's rate limiting is set up, and how long the longest build code is with
every slot filled.

## Sources

- [Workers limits](https://developers.cloudflare.com/workers/platform/limits/),
  [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/),
  [KV pricing](https://developers.cloudflare.com/kv/platform/pricing/) and
  [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/), read on 2026-12-23
- [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits),
  read on 2026-12-23
