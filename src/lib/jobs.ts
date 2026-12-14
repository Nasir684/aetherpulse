// src/lib/jobs.ts - Persistent Mode Job Queue on Redis
import { redis } from "./redis";
import { callAI } from "./ai";

export type Job = {
  id: string;
  student: string;
  type: "weekly-report" | "full-revision" | "weak-topics";
  status: "pending" | "working" | "done" | "failed";
  result?: string;
  createdAt: number;
  doneAt?: number;
  provider?: string;
};

export async function createJob(student: string, type: Job["type"]): Promise<Job> {
  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const job: Job = { id, student, type, status: "pending", createdAt: Date.now() };
  await redis.set(`aether:job:${id}`, JSON.stringify(job));
  // Add to queue list - Cron will pick it
  await redis.sadd("aether:jobs:pending", id);
  return job;
}

export async function getJob(id: string): Promise<Job | null> {
  const raw = await redis.get(`aether:job:${id}`);
  if (!raw) return null;
  return typeof raw === "string" ? JSON.parse(raw) : raw;
}

// This is the "Persistent Worker" - runs in background
export async function processOneJob(id: string) {
  const job = await getJob(id);
  if (!job || job.status !== "pending") return null;

  job.status = "working";
  await redis.set(`aether:job:${id}`, JSON.stringify(job));

  try {
    // Get student memory from Redis (what we already store)
    const memory = (await redis.get(`aether:memory:${job.student.toLowerCase().replace(/\s+/g, "_")}`)) || "No history yet";
    const weak = (await redis.get(`aether:weak:${job.student.toLowerCase().replace(/\s+/g, "_")}`)) || "None";

    let prompt = "";
    if (job.type === "weekly-report") {
      prompt = `You are Aether, Pakistani teacher. Make Weekly Report for student ${job.student} in Roman Urdu + English mix.
      Memory: ${JSON.stringify(memory).slice(0, 2000)}
      Weak Topics: ${JSON.stringify(weak).slice(0, 1000)}
      Format: 1. Kya Seekha (3 points) 2. Weak Topics (2 points + how to fix) 3. Next Week Plan 4. Parent Note (1 line, encouraging). Keep short, warm, no English jargon.`;
    } else if (job.type === "weak-topics") {
      prompt = `Make 5 practice questions for student ${job.student} on weak topics: ${JSON.stringify(weak).slice(0, 1500)}. Class 7 level. Roman Urdu. With answers at end.`;
    } else {
      prompt = `Make Full Revision Plan for student ${job.student} for next 7 days. Based on memory: ${JSON.stringify(memory).slice(0, 2000)}. Day-by-day, 20 min per day, Roman Urdu.`;
    }

    // Uses your fallback chain - Gemini -> Groq -> OpenRouter
    const { text, provider } = await callAI(prompt, 2000);

    job.status = "done";
    job.result = text;
    job.provider = provider;
    job.doneAt = Date.now();
    await redis.set(`aether:job:${id}`, JSON.stringify(job));
    await redis.srem("aether:jobs:pending", id);
    // Keep result 7 days
    await redis.expire(`aether:job:${id}`, 7 * 24 * 3600);
    return job;
  } catch (e: any) {
    job.status = "failed";
    job.result = e.message;
    await redis.set(`aether:job:${id}`, JSON.stringify(job));
    await redis.srem("aether:jobs:pending", id);
    return job;
  }
  }
