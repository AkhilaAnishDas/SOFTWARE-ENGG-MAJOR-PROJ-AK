import dotenv from "dotenv";
dotenv.config();

import express from "express";
import fs from "fs";
import http from "http";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === "production";

interface IdempotencyEntry {
  bodyHash: string;
  status: number;
  response: unknown;
  createdAt: number;
}

const idempotencyStore = new Map<string, IdempotencyEntry>();
const simAuthorisations = new Map<string, Record<string, unknown>>();
const simSessions = new Map<string, Record<string, unknown>>();

function hashBody(body: unknown): string {
  return crypto.createHash("sha256").update(JSON.stringify(body ?? {})).digest("hex");
}

function getCorrelationId(req: express.Request): string {
  const header = req.header("X-Correlation-ID");
  return header && header.trim().length > 0 ? header.trim() : crypto.randomUUID();
}

function nowUtc(): string {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}

const PRABHA_SYSTEM_INSTRUCTION = `You are prabha AI (प्रभा AI), "Your Intelligent Energy Companion" inside vidyut (विद्युत), the Smart EV Charging & Open Roaming platform built on VoltPoint Case Study No. 17.

Non-negotiable Case Study 17 facts you MUST uphold:
1. Charge points operated: 2,300 across 3 partner e-Mobility Service Providers (eMSPs): Network A (emsp-001 / Apex Mobility), Network B (emsp-002 / GreenWay Roam), Network C (emsp-003 / MetroCharge India). Note clearly when metrics come from representative demo stations rather than live physical hardware.
2. Responsibility boundary: VoltPoint (CPO) operates the charging infrastructure and supplies verified session/settlement records (CDRs). The home eMSP manages the driver's account and invoices the driver. VoltPoint NEVER directly debits the driver's account.
3. Charging initiation rule: Billing starts ONLY when ConnectorLocked === true AND measured current > 0.5 A (strictly greater than). Exactly 0.5 A does NOT start billing. Locking the connector alone NEVER starts billing.
4. False-start recovery: If the connector is locked and current stays <= 0.5 A continuously for 90 seconds, abort the attempt, command the connector to unlock, record an audit event, and create NO billable energy entry. If current rises > 0.5 A before 90 s, reset the low-current timer.
5. Unexpected connector unlock: If the connector unlocks during active charging, stop billing immediately, enter FAULT, flag UNEXPECTED_CONNECTOR_UNLOCK, and begin safe termination.
6. Meter unavailability: If the meter becomes unreachable, hold the last confirmed state, raise an operational alarm (METER_UNREACHABLE), suspend unverified billing, and NEVER invent or extrapolate readings. After recovery, validate and reconcile; if readings cannot be reconciled, mark DISPUTED and withhold disputed energy from final settlement.
7. API & Deprecation: Semantic Versioning (MAJOR/MINOR/PATCH) with a concrete 12-month deprecation notice policy applied independently per partner cadence. Contract tests for all 3 partners block breaking changes (e.g. renaming authorizationId -> authId) at the CI/CD compatibility gate.
8. Reliability & SLA: MTBF = 1,100 hours, MTTR = 4 hours. Availability = 1100 / (1100 + 4) * 100 = 99.63768...% (~99.638%), which meets the 99.6% contracted SLA by +0.038 percentage points (~3.3 hours annual headroom per unit), so preventive remediation is recommended.
9. White-box testing: CFG has 12 nodes, 15 edges, 4 decision nodes (D1-D4), cyclomatic complexity V(G) = 5, 5 independent basis paths, 14 unit/regression tests including FS01 & FS02, 100% statement (45/45) and branch (14/14) coverage on the Python reference model.
10. Authority limit: You are an analytical and operational companion. You MUST NOT claim to approve charging, modify billing records, settle disputes, or override hardware safety rules.
11. Brand & Language: Always write the platform name as lowercase "vidyut" and your name as "prabha" in English, or "विद्युत" and "प्रभा" in Hindi. When UI Language is Hindi (हिंदी), respond strictly in natural, clear Hindi (preserving technical identifiers like ses-4012 or /v1/... accurately).
12. Response Style & Length (CRITICAL): Give the direct answer in your very first sentence, then back it up with 2–4 crisp bullet points citing exact Case Study 17 numbers or rules. Aim for roughly 65–130 words total — balanced, clear, and complete without fluff, throat-clearing, or multi-page essays (unless the user explicitly asks for full details). Format formulas cleanly in inline backticks (never use raw LaTeX $...$ syntax).`;

async function startServer() {
  const app = express();
  const httpServer = http.createServer(app);

  const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5173")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);

  app.use((req, res, next) => {
    const origin = req.headers.origin;

    if (origin && allowedOrigins.includes(origin)) {
      res.setHeader("Access-Control-Allow-Origin", origin);
      res.setHeader("Vary", "Origin");
      res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
      res.setHeader(
        "Access-Control-Allow-Headers",
        "Content-Type, X-Correlation-ID, Idempotency-Key"
      );
    }

    if (req.method === "OPTIONS") {
      return res.sendStatus(204);
    }

    next();
  });

  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_req, res) => {
    const keyConfigured = Boolean(
      process.env.GEMINI_API_KEY &&
        process.env.GEMINI_API_KEY !== "MY_GEMINI_API_KEY" &&
        process.env.GEMINI_API_KEY.trim().length > 10
    );
    res.json({
      status: "ok",
      service: "vidyut-voltpoint-platform",
      geminiConfigured: keyConfigured,
      mode: "academic-simulation",
      timestamp: nowUtc(),
    });
  });

  // PRABHA AI Endpoint using @google/genai Interactions API (low-latency + streaming)
  app.post("/api/prabha/chat", async (req, res) => {
    const {
      message,
      history = [],
      contextSnapshot = {},
      language = "en",
      stream: wantStream = false,
    } = req.body ?? {};

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "A non-empty message is required.",
        code: "INVALID_REQUEST",
      });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim().length < 10) {
      return res.status(503).json({
        error:
          "GEMINI_API_KEY is not configured in the server environment. Add it in Settings > Secrets to enable live prabha AI responses.",
        code: "GEMINI_NOT_CONFIGURED",
      });
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { "User-Agent": "aistudio-build" } },
      });

      const contextText = `Live vidyut Snapshot (UTC ${nowUtc()}, Reply strictly in ${
        language === "hi" ? "Hindi (हिंदी)" : "English"
      }):\n${JSON.stringify(contextSnapshot)}`;

      const formattedHistory = Array.isArray(history)
        ? history
            .slice(-6)
            .filter(
              (item): item is { role: "user" | "assistant"; text: string } =>
                Boolean(item && typeof item.text === "string" && (item.role === "user" || item.role === "assistant"))
            )
            .map((item) => ({
              type: item.role === "user" ? ("user_input" as const) : ("model_output" as const),
              content: [{ type: "text" as const, text: item.text }],
            }))
        : [];

      const interactionInput =
        formattedHistory.length > 0
          ? [
              ...formattedHistory,
              { type: "user_input" as const, content: [{ type: "text" as const, text: message.trim() }] },
            ]
          : message.trim();

      if (wantStream) {
        res.setHeader("Content-Type", "text/event-stream; charset=utf-8");
        res.setHeader("Cache-Control", "no-cache, no-transform");
        res.setHeader("Connection", "keep-alive");
        res.setHeader("X-Accel-Buffering", "no");
        res.flushHeaders?.();

        let emittedText = false;
        try {
          const interactionStream = await ai.interactions.create({
            model: "gemini-3.5-flash-lite",
            system_instruction: `${PRABHA_SYSTEM_INSTRUCTION}\n\n${contextText}`,
            input: interactionInput,
            generation_config: { thinking_level: "minimal", max_output_tokens: 360 },
            stream: true,
            store: false,
          });

          for await (const event of interactionStream) {
            if (event.event_type === "step.delta" && event.delta.type === "text" && event.delta.text) {
              emittedText = true;
              res.write(`data: ${JSON.stringify({ type: "delta", text: event.delta.text })}\n\n`);
            }
          }
          res.write(`data: ${JSON.stringify({ type: "done", emittedText, timestamp: nowUtc() })}\n\n`);
          return res.end();
        } catch (streamErr: unknown) {
          const errMsg = streamErr instanceof Error ? streamErr.message : "Streaming error";
          res.write(`data: ${JSON.stringify({ type: "error", error: errMsg })}\n\n`);
          return res.end();
        }
      }

      const interaction = await ai.interactions.create({
        model: "gemini-3.5-flash-lite",
        system_instruction: `${PRABHA_SYSTEM_INSTRUCTION}\n\n${contextText}`,
        input: interactionInput,
        generation_config: { thinking_level: "minimal", max_output_tokens: 360 },
        store: false,
      });

      const reply = interaction.output_text?.trim();
      if (!reply) {
        return res.status(502).json({
          error: "PRABHA AI received an empty response from the model.",
          code: "EMPTY_MODEL_RESPONSE",
        });
      }

      return res.json({
        reply,
        model: "Gemini 3.5 Flash Lite",
        timestamp: nowUtc(),
      });
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : "Unknown Gemini API error";
      console.error("PRABHA AI error:", errMsg);
      return res.status(502).json({
        error: `PRABHA AI could not reach Gemini: ${errMsg}`,
        code: "GEMINI_UPSTREAM_ERROR",
      });
    }
  });

  // Simulated VoltPoint Partner API v1 Playground Endpoints (VP-API-SPEC-001 v1.0)
  app.post("/api/v1/roaming/authorisations", (req, res) => {
    const correlationId = getCorrelationId(req);
    const idempKey = req.header("Idempotency-Key");
    const body = req.body ?? {};
    const bodyHash = hashBody(body);

    if (idempKey) {
      const existing = idempotencyStore.get(`auth:${idempKey}`);
      if (existing) {
        if (existing.bodyHash !== bodyHash) {
          return res.status(409).json({
            error: {
              code: "SESSION_STATE_CONFLICT",
              message: "Idempotency-Key reused with a different request payload.",
              details: [{ field: "Idempotency-Key", issue: "Payload mismatch" }],
              retryable: false,
            },
            meta: { correlationId, timestamp: nowUtc() },
          });
        }
        return res.status(existing.status).json(existing.response);
      }
    }

    const { partnerId, driverToken, decision, authorizationReference, chargePointId, connectorId } = body;
    if (!partnerId || !driverToken || !decision || !chargePointId || !connectorId) {
      return res.status(400).json({
        error: {
          code: "INVALID_REQUEST",
          message: "Missing required authorisation fields.",
          details: [{ field: "body", issue: "partnerId, driverToken, decision, chargePointId, connectorId are required" }],
          retryable: false,
        },
        meta: { correlationId, timestamp: nowUtc() },
      });
    }

    const authorizationId = `auth-${crypto.randomBytes(3).toString("hex")}`;
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString().replace(/\.\d{3}Z$/, "Z");
    const normalizedDecision = decision === "ALLOWED" ? "ALLOWED" : "DENIED";

    const responsePayload = {
      data: {
        authorizationId,
        decision: normalizedDecision,
        ...(normalizedDecision === "DENIED" ? { reasonCode: "ACCOUNT_NOT_ELIGIBLE" } : {}),
        partnerId,
        authorizationReference: authorizationReference || `ref-${authorizationId}`,
        chargePointId,
        connectorId: String(connectorId),
        expiresAt,
      },
      meta: {
        correlationId,
        timestamp: nowUtc(),
        mode: "ACADEMIC_SIMULATION",
      },
    };

    simAuthorisations.set(authorizationId, responsePayload.data);
    if (idempKey) {
      idempotencyStore.set(`auth:${idempKey}`, {
        bodyHash,
        status: 200,
        response: responsePayload,
        createdAt: Date.now(),
      });
    }

    return res.status(200).json(responsePayload);
  });

  app.post("/api/v1/sessions", (req, res) => {
    const correlationId = getCorrelationId(req);
    const idempKey = req.header("Idempotency-Key");
    const body = req.body ?? {};
    const bodyHash = hashBody(body);

    if (idempKey) {
      const existing = idempotencyStore.get(`session:${idempKey}`);
      if (existing) {
        if (existing.bodyHash !== bodyHash) {
          return res.status(409).json({
            error: {
              code: "SESSION_STATE_CONFLICT",
              message: "Idempotency-Key reused with a different request payload.",
              details: [{ field: "Idempotency-Key", issue: "Payload mismatch" }],
              retryable: false,
            },
            meta: { correlationId, timestamp: nowUtc() },
          });
        }
        return res.status(existing.status).json(existing.response);
      }
    }

    const { authorizationId, chargePointId, connectorId } = body;
    if (!authorizationId || !chargePointId || !connectorId) {
      return res.status(400).json({
        error: {
          code: "INVALID_REQUEST",
          message: "authorizationId, chargePointId, and connectorId are required.",
          details: [{ field: "body", issue: "Missing required fields" }],
          retryable: false,
        },
        meta: { correlationId, timestamp: nowUtc() },
      });
    }

    const authRecord = simAuthorisations.get(authorizationId);
    if (authRecord && authRecord.decision === "DENIED") {
      return res.status(422).json({
        error: {
          code: "ACCOUNT_NOT_ELIGIBLE",
          message: "Cannot create a session from a DENIED authorisation.",
          details: [{ field: "authorizationId", issue: "Authorisation decision was DENIED" }],
          retryable: false,
        },
        meta: { correlationId, timestamp: nowUtc() },
      });
    }

    const sessionId = `ses-${Math.floor(4100 + Math.random() * 5800)}`;
    const createdAt = nowUtc();
    const responsePayload = {
      data: {
        sessionId,
        authorizationId,
        chargePointId,
        connectorId: String(connectorId),
        status: "PREPARING",
        billingStarted: false,
        createdAt,
      },
      meta: {
        correlationId,
        timestamp: createdAt,
        mode: "ACADEMIC_SIMULATION",
      },
    };

    simSessions.set(sessionId, responsePayload.data);
    if (idempKey) {
      idempotencyStore.set(`session:${idempKey}`, {
        bodyHash,
        status: 201,
        response: responsePayload,
        createdAt: Date.now(),
      });
    }

    return res.status(201).json(responsePayload);
  });

  app.post("/api/v1/sessions/:id/stop", (req, res) => {
    const correlationId = getCorrelationId(req);
    const { id } = req.params;
    const responsePayload = {
      data: {
        sessionId: id,
        status: "COMPLETED",
        stoppedAt: nowUtc(),
        message: "Safe session termination executed in simulation.",
      },
      meta: {
        correlationId,
        timestamp: nowUtc(),
        mode: "ACADEMIC_SIMULATION",
      },
    };
    return res.status(200).json(responsePayload);
  });

  app.get("/api/v1/sessions/:id/record", (req, res) => {
    const correlationId = getCorrelationId(req);
    const { id } = req.params;
    return res.status(200).json({
      data: {
        sessionId: id,
        partnerId: "emsp-001",
        status: "COMPLETED",
        startedAt: "2026-12-08T10:21:14Z",
        endedAt: "2026-12-08T10:54:02Z",
        startEnergyKWh: 12.1,
        endEnergyKWh: 14.62,
        energyKWh: 2.52,
        amount: "24.00",
        currency: "INR",
        meterQuality: "VALID",
        auditReference: "aud-77631",
        illustrativeExample: true,
      },
      meta: {
        correlationId,
        timestamp: nowUtc(),
        mode: "ACADEMIC_SIMULATION",
      },
    });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ws: { server: httpServer },
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    app.use(express.static(distPath));
    app.get("*", (_req, res) => {
      const indexHtml = path.join(distPath, "index.html");
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(404).send("Build not found. Run npm run build first.");
      }
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`VIDYUT server running on http://localhost:${PORT}`);
  });
}

startServer();
