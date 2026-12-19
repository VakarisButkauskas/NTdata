import axios from 'axios';

const DECODO_TASK_URL = 'https://data.decodo.com/v1/task';
const POLL_INTERVAL_MS = 2000;
const MAX_WAIT_MS = 180000;
const HTTP_TIMEOUT_MS = 60000;
const MAX_ATTEMPTS = 5;
const RETRY_BASE_DELAY_MS = 2000;

export const MAX_CONCURRENT_TASKS = 50;
const MAX_REQUESTS_PER_SECOND = 25;
const REQUEST_INTERVAL_MS = 1000 / MAX_REQUESTS_PER_SECOND;
let nextRequestAt = 0;

function buildHeaders(apiKey) {
  return {
    Accept: 'application/json',
    Authorization: `Bearer ${apiKey}`,
    'Content-Type': 'application/json'
  };
}

function wait(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForRequestSlot() {
  const now = Date.now();
  const slotAt = Math.max(now, nextRequestAt);

  nextRequestAt = slotAt + REQUEST_INTERVAL_MS;

  if (slotAt > now) {
    await wait(slotAt - now);
  }
}

function isRetryableHttpError(error) {
  const status = error.response?.status;

  if (status) {
    return status === 429 || status >= 500;
  }

  return Boolean(error.request);
}

function getRetryDelayMs(error, attempt) {
  const retryAfterSeconds = Number(error.response?.headers?.['retry-after']);

  if (retryAfterSeconds > 0) {
    return retryAfterSeconds * 1000;
  }

  return RETRY_BASE_DELAY_MS * 2 ** (attempt - 1);
}

async function withRetry(operation, shouldRetry) {
  for (let attempt = 1; ; attempt += 1) {
    try {
      await waitForRequestSlot();

      return await operation();
    } catch (error) {
      if (attempt >= MAX_ATTEMPTS || !shouldRetry(error)) {
        throw error;
      }

      await wait(getRetryDelayMs(error, attempt));
    }
  }
}

export async function mapWithConcurrency(items, limit, mapper) {
  const results = new Array(items.length);
  let nextIndex = 0;

  const runWorker = async () => {
    while (nextIndex < items.length) {
      const index = nextIndex;
      nextIndex += 1;

      results[index] = await mapper(items[index]);
    }
  };

  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, runWorker)
  );

  return results;
}

async function submitTask(apiKey, payload) {
  const response = await withRetry(
    () => axios.post(DECODO_TASK_URL, payload, { headers: buildHeaders(apiKey), timeout: HTTP_TIMEOUT_MS }),
    isRetryableHttpError
  );

  return response.data.id;
}

async function waitForTask(apiKey, taskId) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < MAX_WAIT_MS) {
    const response = await withRetry(
      () => axios.get(`${DECODO_TASK_URL}/${taskId}`, { headers: buildHeaders(apiKey), timeout: HTTP_TIMEOUT_MS }),
      isRetryableHttpError
    );

    if (response.data.status !== 'pending') {
      return response.data.status;
    }

    await wait(POLL_INTERVAL_MS);
  }

  throw new Error('Decodo užduotis per nustatytą laiką neįvykdyta.');
}

async function runScrapeTask(apiKey, payload) {
  const taskId = await submitTask(apiKey, payload);
  const status = await waitForTask(apiKey, taskId);

  if (status === 'faulted') {
    const error = new Error('Decodo užduotis nepavyko.');
    error.retryable = true;
    throw error;
  }

  const response = await withRetry(
    () => axios.get(`${DECODO_TASK_URL}/${taskId}/results`, { headers: buildHeaders(apiKey), timeout: HTTP_TIMEOUT_MS }),
    isRetryableHttpError
  );

  return response.data;
}

export async function scrapeWithTask(apiKey, payload) {
  return withRetry(() => runScrapeTask(apiKey, payload), (error) => error.retryable === true);
}
