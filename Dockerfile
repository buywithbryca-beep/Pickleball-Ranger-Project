FROM node:22-alpine AS build
WORKDIR /app
RUN corepack enable && corepack prepare pnpm@11.25.0 --activate
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ARG VITE_PUBLIC_SITE_URL
ARG VITE_PUBLIC_CONTACT_URL
ARG VITE_KDABRA_URL
ARG VITE_INSTAGRAM_URL
ARG VITE_YOUTUBE_URL
ARG VITE_FACEBOOK_URL
ARG VITE_API_BASE_URL
ARG VITE_ENABLE_API=false
RUN pnpm build

FROM node:22-alpine
WORKDIR /app
ENV NODE_ENV=production
ENV PORT=3000
COPY --from=build /app/dist ./dist
COPY scripts/serve.mjs ./scripts/serve.mjs
USER node
EXPOSE 3000
CMD ["node", "scripts/serve.mjs"]
