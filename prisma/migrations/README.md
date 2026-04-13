# Prisma migrations

Prisma keeps one database-wide migration history in `_prisma_migrations`, so
this project stores all migrations in this single directory.

Use module-prefixed migration names to keep ownership clear:

```bash
bun run prisma:migrate:module blog init-posts
```

The command above creates a migration named `blog_init-posts`.
