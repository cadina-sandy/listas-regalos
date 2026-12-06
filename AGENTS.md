<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Flujo de trabajo acordado con Sandy

Los cambios nuevos se prueban internamente antes de pasar a producción. Trabajar en una rama local de pruebas (actualmente `pruebas/amigo-secreto`). No publicar, promover despliegues ni hacer push a `main` sin una petición explícita de Sandy para esa publicación. La autorización de publicaciones anteriores no se extiende a nuevos cambios. Un push a `main` despliega automáticamente en Vercel y GitHub Pages. Conservar los avances de amigo secreto en local hasta que Sandy los apruebe para producción.
