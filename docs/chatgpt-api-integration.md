# ChatGPT API Integration Plan

This plan assumes current architecture:

- Frontend: static site on Cloudflare Pages
- Domain: `daniel-wang-own.cloud`
- Future AI module location: `#ai` section on homepage

## Target Architecture

1. Browser sends prompt to your own backend endpoint
2. Backend endpoint runs on Cloudflare Workers
3. Worker calls OpenAI Responses API with server-side API key
4. Worker returns cleaned response to frontend

Never call OpenAI directly from browser with a secret key.

## Step 1: Create Worker API

Create a Worker route, for example:

- `POST /api/chat`

In Worker environment variables/secrets:

- `OPENAI_API_KEY` (secret)

## Step 2: Minimal Worker Request Flow

1. Validate incoming JSON body
2. Apply basic abuse controls:
- input length limit
- IP-based rate limit strategy
3. Call OpenAI Responses API
4. Return only required text payload

Reference:

- OpenAI quickstart (Responses API):
  https://platform.openai.com/docs/quickstart?api-mode=responses&lang=python

## Step 3: Frontend Integration

In your `AI` module:

1. Add input field + submit button
2. `fetch('/api/chat', { method: 'POST' ... })`
3. Show loading state and response card
4. Handle timeout/error states in UI

## Step 4: Security Checklist

1. Keep OpenAI key only in Worker secrets
2. Do not expose key in static JS bundle
3. Add request timeout and retry rules
4. Add content length limits to reduce abuse costs
5. Add basic prompt logging without sensitive personal data

## Step 5: Deployment Strategy

1. Deploy Worker to production
2. Configure route:
- `daniel-wang-own.cloud/api/*`
3. Deploy frontend update on Pages
4. Smoke test:
- valid prompt
- empty prompt
- timeout path

## Optional Next Iteration

1. Add streaming response to improve perceived speed
2. Add simple chat history in session storage
3. Add moderation/guardrails based on your usage goals
