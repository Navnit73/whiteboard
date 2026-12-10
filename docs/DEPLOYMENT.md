# Deployment

> This guide grows phase by phase. It currently covers what Phase 1 needs: the Next.js app, MongoDB and email.

## Requirements

| Service | Why | Notes |
|---|---|---|
| Node.js 24 | Runtime | Use the same major version as CI |
| MongoDB 7+ **replica set** | Users, sessions, rate limits | MongoDB Atlas (any tier) is a replica set. A standalone `mongod` will not work, because auth uses transactions. |
| Resend | Verification and password-reset emails | Verify your sending domain in Resend and set `EMAIL_FROM` to an address on it |
| Google OAuth client (optional) | "Continue with Google" | The button only appears when both credentials are set |

## Environment variables

See [`.env.example`](../.env.example) for the full list with comments. The app validates them at startup and refuses to start if a required value is missing or invalid.

| Variable | Production |
|---|---|
| `MONGODB_URI` | Required. Atlas connection string including the database name |
| `BETTER_AUTH_SECRET` | Required. `openssl rand -base64 32`. Changing it signs everyone out |
| `BETTER_AUTH_URL` | Required. Public origin, e.g. `https://app.example.com` |
| `RESEND_API_KEY`, `EMAIL_FROM` | Required |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Optional. Register `{BETTER_AUTH_URL}/api/auth/callback/google` as the redirect URI |
| `TRUSTED_PROXIES` | See below |
| `EMAIL_OUTBOX_DIR` | **Never set in production.** It is for development and tests only |

## ⚠️ Client IP and rate limiting

Login, sign-up and password-reset requests are rate-limited per client IP. The IP is read from the `X-Forwarded-For` header, so:

- **Never expose `next start` directly to the internet.** Next.js keeps any `X-Forwarded-For` the client sends, so an attacker could fake their IP and bypass the rate limits.
- **If your proxy or load balancer overwrites the header** with the real client IP (Vercel, Cloudflare, most managed load balancers), you need nothing else. Leave `TRUSTED_PROXIES` unset.
- **If your proxy appends to the header** (for example nginx with `$proxy_add_x_forwarded_for`), set `TRUSTED_PROXIES` to your proxies' IPs or CIDRs, comma-separated. Otherwise the header holds several values, no client IP can be resolved, and rate limiting has no effect.

## Build and run

```bash
npm ci
npm run build      # needs the production env vars at build time
npm run start      # listens on $PORT (default 3000)
```

## Database

There are no migrations to run yet. Better Auth creates its collections (`user`, `account`, `session`, `verification`, `rateLimit`) on first use.

**Making an admin:** roles can only be raised in the database, never through the app:

```js
// mongosh "<MONGODB_URI>"
db.user.updateOne({ email: "you@example.com" }, { $set: { role: "admin" } })
```

## Checklist before going live

- [ ] Env vars set, and the app starts without validation errors
- [ ] `BETTER_AUTH_URL` matches the public URL exactly (scheme and host)
- [ ] Resend domain verified. Send yourself a verification email and a reset email
- [ ] App is behind a proxy that sets `X-Forwarded-For` (see above)
- [ ] Google OAuth redirect URI registered (if used)
- [ ] MongoDB Atlas network access restricted to your hosting provider
