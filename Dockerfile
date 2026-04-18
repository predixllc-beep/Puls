FROM node:18-alpine AS builder
WORKDIR /app
COPY package*.json ./
# Use npm install to handle peer dependencies safely
RUN npm i --legacy-peer-deps
COPY . .
ENV NEXT_TELEMETRY_DISABLED 1
RUN npm run build

FROM node:18-alpine AS runner
WORKDIR /app
ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1
COPY --from=builder /app/package*.json ./
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/.next ./.next
COPY --from=builder /app/public ./public
COPY --from=builder /app/next.config.ts ./
# Inject internal AI agent URLs per standard Docker networking
ENV ONYX_URL=http://onyx-core:5000
ENV OPENCLAW_URL=http://openclaw-runtime:3001/run
ENV OASIS_URL=http://oasis-sim:3002/simulate

EXPOSE 3000
CMD ["npm", "start"]
