# Lovable Platform

## Project Overview

This repository implements a multi-service web platform for authenticated users to launch and manage sandboxed project environments. It includes:

- `frontend/` - React + Vite user interface
- `auth/` - authentication service with Firebase token verification and JWT session management
- `notification/` - notification service listening to RabbitMQ messages and sending emails
- `ai-orchestration/` - AI orchestration service (agent control and orchestration logic)
- `sandbox/` - sandbox environment infrastructure, including Kubernetes pod management, router/proxy, agent runtime, and sync agent
- `k8s/` - Kubernetes manifests for deployment, networking, and service configuration

This architecture is designed to support isolated project sandboxes for each user session while integrating auth, notifications, and proxy routing.

---

## High-Level Architecture

The system is composed of these main layers:

1. **User Interface** (`frontend/`)
   - Web application served locally with Vite
   - Uses auth APIs to sign in and manage sessions
   - Requests sandbox creation and connects to sandbox preview URLs

2. **Authentication Service** (`auth/`)
   - Verifies Firebase tokens or mock login tokens
   - Creates local JWT cookies for frontend sessions
   - Sends login event messages to notification service via RabbitMQ

3. **Notification Service** (`notification/`)
   - Subscribes to `auth_notification_queue`
   - Sends email alerts for login activity

4. **Sandbox Control Service** (`sandbox/server/`)
   - Creates and deletes per-project Kubernetes sandboxes
   - Stores sandbox state and ownership metadata in Redis
   - Exposes sandbox management APIs

5. **Router Service** (`sandbox/router/`)
   - Proxies HTTP and WebSocket traffic to sandbox instances
   - Routes subdomain traffic like `sandboxId.preview.localhost` and `sandboxId.agent.localhost`
   - Refreshes Redis TTL for active sandboxes

6. **Sandbox Compute** (`sandbox/agent/`, `sandbox/sync-agent/`, `sandbox/template/`)
   - Runs the actual sandbox runtime and supporting agents inside Kubernetes pods
   - Exposes preview and agent endpoints for each sandbox

7. **Kubernetes and Infrastructure** (`k8s/`)
   - Deploys services, ingress, Redis, RabbitMQ, and RBAC resources
   - Provides service discovery for sandbox pods

---

## System Design and Data Flow

### Core flow

1. User signs in via the frontend.
2. Frontend calls `auth/` with a Firebase ID token.
3. `auth/` verifies the token, creates/updates the user, and issues a JWT cookie.
4. `auth/` publishes a message to RabbitMQ so `notification/` can send an email.
5. User requests a sandbox start via `sandbox/server/`.
6. `sandbox/server/` creates Kubernetes resources and writes sandbox metadata into Redis.
7. The frontend receives a `previewUrl` such as `http://<sandboxId>.preview.localhost`.
8. Browser traffic to that URL is routed through `sandbox/router/` to the sandbox pod.

### Component interaction diagram

```mermaid
flowchart LR
  UI[Frontend UI]
  Auth[Auth Service]
  MQ[RabbitMQ]
  Notify[Notification Service]
  SandboxAPI[Sandbox Service]
  Redis[Redis]
  Router[Router Service]
  K8s[Kubernetes Sandbox Pod]
  AI[AI Orchestration]

  UI -->|Firebase login| Auth
  Auth -->|JWT cookie| UI
  Auth -->|auth_notification_queue| MQ
  MQ --> Notify
  UI -->|Create sandbox| SandboxAPI
  SandboxAPI -->|Create pod/service| K8s
  SandboxAPI --> Redis
  UI -->|Preview url| Router
  Router -->|Proxy preview| K8s
  Router -->|Proxy agent ws| K8s
  AI -->|Backend orchestration| K8s
```

### Sandbox routing model

- `http://<sandboxId>.preview.localhost` → preview service inside sandbox pod
- `http://<sandboxId>.agent.localhost` → agent service inside sandbox pod

These hostnames are intercepted by the router and translated to Kubernetes service endpoints.

---

## Service Responsibilities

### `frontend/`
- React + Vite interface
- Authentication flow
- Project / sandbox lifecycle UI
- Loads sandbox preview pages and live agent connections

### `auth/`
- Express service exposing `/api/auth`
- Firebase token verification via `verifyFirebaseToken`
- JWT generation and secure cookie handling
- Publishes auth notifications to RabbitMQ

### `notification/`
- Express service and RabbitMQ consumer
- Listens on `auth_notification_queue`
- Sends login notification emails via `sendEmail`

### `sandbox/server/`
- Express service exposing `/api/sandbox`
- Creates and deletes sandbox pods & services
- Uses Kubernetes client and Redis to manage lifecycle
- Validates user ownership of sandboxes

### `sandbox/router/`
- Reverse proxy for sandbox subdomains
- Handles HTTP and WebSocket upgrades
- Routes preview and agent traffic to per-sandbox services
- Maintains TTL state in Redis for active sandboxes

---

## Local Development Notes

### Recommended startup order

1. Start infrastructure dependencies: Redis, RabbitMQ, MongoDB
2. Start `auth/`, `notification/`, `sandbox/server/`, and `sandbox/router/`
3. Run `frontend/` locally at `http://localhost:5173`
4. Use the frontend to log in and create sandboxes

### Typical commands

Use each service package directory to run commands, for example:

```bash
cd auth
npm install
npm run dev
```

```bash
cd notification
npm install
npm run dev
```

```bash
cd sandbox/server
npm install
npm run dev
```

```bash
cd sandbox/router
npm install
npm run dev
```

```bash
cd frontend
npm install
npm run dev
```

### Kubernetes deployment

The repository contains `skaffold.yml` and `k8s/` manifests for deployment.

- `skaffold.yml` builds Docker images for each service
- `k8s/` contains deployments, services, ingress, RabbitMQ, and Redis manifests

---

## What makes this project special

- Multi-service architecture with auth, notification, and sandbox orchestration
- Kubernetes-based dynamic sandbox creation per project
- Subdomain-based preview and agent routing
- Event-driven notification delivery via RabbitMQ
- Redis-backed sandbox lifecycle tracking

---

## Quick glossary

- **Sandbox**: an isolated project runtime environment created on demand
- **Router**: a proxy service that maps sandbox subdomains to pod services
- **Redis**: stores sandbox ownership and TTL metadata
- **RabbitMQ**: delivers auth events to notification consumers
- **Kubernetes**: orchestrates sandbox pods and services

If you want, I can also add a second diagram showing the detailed sandbox lifecycle with request/response events.
