# Drift — OpenAPI Contract Diff

Offline-first OpenAPI 3.x contract diff tool: semantic breaking-change detection,
impact scoring, migration hints, and semver policy checks. Zero runtime dependencies.

## Run

```bash
node src/cli.js serve --port 8060
# open http://127.0.0.1:8060
```

## Tests
```bash
npm test
```

## World-first capability
Offline semantic diff that classifies every change (breaking / non-breaking / info),
scores API impact, emits client migration hints, and enforces semver version-bump
policy — no network, no cloud.
EOF
cat > /f/projects/drift/Dockerfile <<'EOF'
FROM node:22-alpine
WORKDIR /app
COPY . .
EXPOSE 8060
CMD ["node", "src/cli.js", "serve", "--port", "8060"]
EOF
echo done
