# AI-Based Traffic Violation Detection & E-Challan System

## Overview

A full-stack web application for AI-based traffic violation detection and electronic challan management. Features glassmorphic dark theme UI, YOLO-based video processing simulation, QR code payment system, and messaging.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Frontend**: React + Vite + Tailwind CSS
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Charts**: Recharts
- **QR Codes**: qrcode.react

## Features

- **Dashboard** — Overview with stats, charts, and recent violations
- **Violations** — List, filter, and create traffic violations (no helmet, triple riding, red light)
- **E-Challans** — Generate electronic challans with QR codes for payment
- **Payment** — Pay challans online via UPI/Card/Net Banking with QR code scanning
- **Messages** — Messaging interface to communicate with vehicle owners
- **Video Processing** — YOLO-based detection simulation with bounding box visualization

## Database Tables

- `violations` — Traffic violations with vehicle/owner details
- `challans` — E-challans linked to violations with QR payment data
- `messages` — Communication threads between officers and vehicle owners

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally

## API Routes

- `GET/POST /api/violations` — List/create violations
- `GET /api/violations/:id` — Get violation details
- `GET/POST /api/challans` — List/create challans
- `GET /api/challans/:id` — Get challan details
- `POST /api/challans/:id/pay` — Process payment
- `GET/POST /api/messages` — List/send messages
- `GET /api/messages/:violationId` — Get message thread
- `GET /api/dashboard/summary` — Dashboard statistics
- `GET /api/dashboard/recent-violations` — Recent violations
- `GET /api/dashboard/violation-stats` — Violation type stats
- `POST /api/process-video` — Process video for violations

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
