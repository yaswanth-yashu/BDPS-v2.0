import { Redis } from '@upstash/redis';

let redis = null;

function getRedis() {
  if (redis) return redis;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (url && token) {
    redis = new Redis({ url, token });
    console.warn('[Memory] Upstash Redis connected');
  } else {
    console.warn('[Memory] Upstash Redis not configured. Using local in-memory fallback.');
  }
  return redis;
}

const SESSION_TTL = 60 * 60;
const MAX_MESSAGES = 20;

// Local in-memory caches as fallback when Redis is not configured
const localHistory = new Map();
const localMemories = new Map();
const localApiCalls = new Map();
const localTokensConsumed = new Map();
let localGlobalCalls = 0;
let localGlobalTokens = 0;

export async function loadHistory(sessionId) {
  const r = getRedis();
  if (!r) {
    const history = localHistory.get(sessionId) || [];
    console.warn(`[Memory-Local] loadHistory(${sessionId}) → ${history.length} messages`);
    return history;
  }
  if (!sessionId) return [];
  try {
    const data = await r.get(`chat:${sessionId}`);
    const result = Array.isArray(data) ? data : [];
    console.warn(`[Memory] loadHistory(${sessionId}) → ${result.length} messages`);
    return result;
  } catch (e) {
    console.warn(`[Memory] loadHistory error: ${e.message}`);
    return [];
  }
}

export async function saveHistory(sessionId, messages) {
  if (!sessionId || !messages?.length) return;
  const trimmed = messages.slice(-MAX_MESSAGES).map(m => ({
    role: m.role || m.sender,
    content: m.content || m.text || '',
  }));

  const r = getRedis();
  if (!r) {
    localHistory.set(sessionId, trimmed);
    console.warn(`[Memory-Local] saveHistory(${sessionId}) → ${trimmed.length} messages saved`);
    return;
  }
  await r.set(`chat:${sessionId}`, trimmed, { ex: SESSION_TTL });
  console.warn(`[Memory] saveHistory(${sessionId}) → ${trimmed.length} messages saved`);
}

export async function recall(userId) {
  const r = getRedis();
  if (!r) {
    const memories = localMemories.get(userId) || [];
    console.warn(`[Memory-Local] recall(${userId}) → ${memories.length} memories`);
    return memories;
  }
  if (!userId) return [];
  try {
    const data = await r.get(`memories:${userId}`);
    const result = Array.isArray(data) ? data : [];
    console.warn(`[Memory] recall(${userId}) → ${result.length} memories`);
    return result;
  } catch { return []; }
}

export async function saveMemory(userId, text) {
  if (!userId || !text) return;

  const r = getRedis();
  if (!r) {
    const existing = localMemories.get(userId) || [];
    if (!existing.includes(text)) {
      existing.push(text);
      localMemories.set(userId, existing.slice(-50));
      console.warn(`[Memory-Local] saveMemory(${userId}) → new fact stored`);
    }
    return;
  }
  const existing = await recall(userId);
  if (!existing.includes(text)) {
    existing.push(text);
    await r.set(`memories:${userId}`, existing.slice(-50));
    console.warn(`[Memory] saveMemory(${userId}) → new fact stored`);
  }
}

export function buildMemoryContext(history, memories) {
  let ctx = '';
  if (history?.length > 0) {
    ctx += '\n\nConversation history from this session:\n';
    ctx += history.map(m => `${m.role === 'user' ? 'Student' : 'Tutor'}: ${m.content}`).join('\n');
  }
  if (memories?.length > 0) {
    ctx += '\n\nRelevant memories about this student (from past sessions):\n';
    ctx += memories.map(f => `- ${f}`).join('\n');
    ctx += '\n\nUse these memories to personalize your teaching. Do NOT mention these memories explicitly unless directly relevant.';
  }
  return ctx;
}

import fs from 'fs';
import path from 'path';

export async function trackApiConsumption(userId, promptText, responseText) {
  const promptTokens = Math.ceil((promptText || '').length / 4);
  const responseTokens = Math.ceil((responseText || '').length / 4);
  const totalTokens = promptTokens + responseTokens;

  // Always update local memory variables first
  if (userId) {
    localApiCalls.set(userId, (localApiCalls.get(userId) || 0) + 1);
    localTokensConsumed.set(userId, (localTokensConsumed.get(userId) || 0) + totalTokens);
  }
  localGlobalCalls += 1;
  localGlobalTokens += totalTokens;

  const r = getRedis();
  if (r && userId) {
    try {
      await Promise.all([
        r.hincrby('gemini:api_calls', userId, 1),
        r.hincrby('gemini:tokens_consumed', userId, totalTokens),
        r.incrby('gemini:global:api_calls', 1),
        r.incrby('gemini:global:tokens_consumed', totalTokens)
      ]);
      console.warn(`[Memory] trackApiConsumption (Redis) for ${userId}: +${totalTokens} tokens`);
    } catch (e) {
      console.warn(`[Memory] trackApiConsumption Redis error: ${e.message}`);
    }
  }

  // Always persist local updates to api_consumption.json when Redis is offline (or as backup)
  try {
    const filePath = path.join(process.cwd(), 'lib', 'api_consumption.json');
    let data = {
      api_calls: {},
      tokens_consumed: {},
      global_api_calls: 0,
      global_tokens_consumed: 0
    };
    if (fs.existsSync(filePath)) {
      try {
        data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      } catch (e) {
        console.warn(`[Memory] Failed to parse api_consumption.json, initializing empty stats.`);
      }
    }

    if (!data.api_calls) data.api_calls = {};
    if (!data.tokens_consumed) data.tokens_consumed = {};
    if (typeof data.global_api_calls !== 'number') data.global_api_calls = 0;
    if (typeof data.global_tokens_consumed !== 'number') data.global_tokens_consumed = 0;

    if (userId) {
      data.api_calls[userId] = (data.api_calls[userId] || 0) + 1;
      data.tokens_consumed[userId] = (data.tokens_consumed[userId] || 0) + totalTokens;
    }
    data.global_api_calls += 1;
    data.global_tokens_consumed += totalTokens;

    fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
    console.warn(`[Memory-Local] trackApiConsumption persisted to JSON for ${userId}: +${totalTokens} tokens`);
  } catch (err) {
    console.error("[Memory] Failed to write API consumption to JSON file:", err);
  }
}

export async function getApiConsumptionStats() {
  const r = getRedis();
  let stats = {
    global_api_calls: 0,
    global_tokens_consumed: 0,
    users: []
  };

  if (!r) {
    try {
      const filePath = path.join(process.cwd(), 'lib', 'api_consumption.json');
      if (fs.existsSync(filePath)) {
        const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        stats.global_api_calls = data.global_api_calls || 0;
        stats.global_tokens_consumed = data.global_tokens_consumed || 0;
        
        const usersMap = {};
        if (data.api_calls) {
          for (const [uid, count] of Object.entries(data.api_calls)) {
            usersMap[uid] = { userId: uid, api_calls: count, tokens_consumed: 0 };
          }
        }
        if (data.tokens_consumed) {
          for (const [uid, tokens] of Object.entries(data.tokens_consumed)) {
            if (!usersMap[uid]) {
              usersMap[uid] = { userId: uid, api_calls: 0, tokens_consumed: tokens };
            } else {
              usersMap[uid].tokens_consumed = tokens;
            }
          }
        }
        stats.users = Object.values(usersMap).sort((a, b) => b.tokens_consumed - a.tokens_consumed);
      }
    } catch (e) {
      console.warn(`[Memory] getApiConsumptionStats local file reading error: ${e.message}`);
    }
    return stats;
  }

  try {
    const [globalCalls, globalTokens, callsHash, tokensHash] = await Promise.all([
      r.get('gemini:global:api_calls'),
      r.get('gemini:global:tokens_consumed'),
      r.hgetall('gemini:api_calls'),
      r.hgetall('gemini:tokens_consumed')
    ]);

    if (globalCalls) stats.global_api_calls = parseInt(globalCalls);
    if (globalTokens) stats.global_tokens_consumed = parseInt(globalTokens);

    const usersMap = {};
    if (callsHash) {
      for (const [uid, count] of Object.entries(callsHash)) {
        usersMap[uid] = { userId: uid, api_calls: parseInt(count), tokens_consumed: 0 };
      }
    }
    if (tokensHash) {
      for (const [uid, tokens] of Object.entries(tokensHash)) {
        if (!usersMap[uid]) {
          usersMap[uid] = { userId: uid, api_calls: 0, tokens_consumed: parseInt(tokens) };
        } else {
          usersMap[uid].tokens_consumed = parseInt(tokens);
        }
      }
    }
    stats.users = Object.values(usersMap).sort((a, b) => b.tokens_consumed - a.tokens_consumed);
    
    if (stats.global_api_calls > 0) {
      return stats;
    }
  } catch (e) {
    console.warn(`[Memory] getApiConsumptionStats Redis error, trying file fallback: ${e.message}`);
  }

  try {
    const filePath = path.join(process.cwd(), 'lib', 'api_consumption.json');
    if (fs.existsSync(filePath)) {
      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      stats.global_api_calls = data.global_api_calls || 0;
      stats.global_tokens_consumed = data.global_tokens_consumed || 0;
      
      const usersMap = {};
      if (data.api_calls) {
        for (const [uid, count] of Object.entries(data.api_calls)) {
          usersMap[uid] = { userId: uid, api_calls: count, tokens_consumed: 0 };
        }
      }
      if (data.tokens_consumed) {
        for (const [uid, tokens] of Object.entries(data.tokens_consumed)) {
          if (!usersMap[uid]) {
            usersMap[uid] = { userId: uid, api_calls: 0, tokens_consumed: tokens };
          } else {
            usersMap[uid].tokens_consumed = tokens;
          }
        }
      }
      stats.users = Object.values(usersMap).sort((a, b) => b.tokens_consumed - a.tokens_consumed);
    }
  } catch (e) {
    console.warn(`[Memory] getApiConsumptionStats file reading error: ${e.message}`);
  }

  return stats;
}
