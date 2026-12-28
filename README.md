# Portfolio: Maanav Shah

Next.js (App Router), React, TypeScript, plain CSS modules and Tailwind tokens.

## Run it

Needs Node 24 and pnpm.

```bash
pnpm install
cp .env.example .env.local
pnpm dev
```

## Check it

```bash
pnpm content:check   # lists facts still marked TODO(content)
pnpm typecheck && pnpm lint && pnpm test
pnpm build
pnpm test:e2e
```

## Where things are

| Path                                 | What                                                        |
| ------------------------------------ | ----------------------------------------------------------- |
| `content/`                           | All text shown on the site                                  |
| `src/components/`                    | One folder per section                                      |
| `src/components/SiteNav/navItems.ts` | `PAGES_LIVE` switches the gallery, research and drive pages |

## Deploy

Set `NEXT_PUBLIC_SITE_URL` to the live address. Search engines stay blocked until `SITE_INDEXABLE=true`.
