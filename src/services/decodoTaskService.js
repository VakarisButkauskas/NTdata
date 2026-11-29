import axios from 'axios';

const DECODO_TASK_URL = 'https://data.decodo.com/v1/task';
const POLL_INTERVAL_MS = 2000;
const MAX_WAIT_MS = 180000;

export const MAX_CONCURRENT_TASKS = 10;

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
  const response = await axios.post(DECODO_TASK_URL, payload, {
    headers: buildHeaders(apiKey)
  });

  return response.data.id;
}

async function waitForTask(apiKey, taskId) {
  const startedAt = Date.now();

  while (Date.now() - startedAt < MAX_WAIT_MS) {
    const response = await axios.get(`${DECODO_TASK_URL}/${taskId}`, {
      headers: buildHeaders(apiKey)
    });

    if (response.data.status !== 'pending') {
      return response.data.status;
    }

    await wait(POLL_INTERVAL_MS);
  }

  throw new Error('Decodo užduotis per nustatytą laiką neįvykdyta.');
}

export async function scrapeWithTask(apiKey, payload) {
  const taskId = await submitTask(apiKey, payload);
  const status = await waitForTask(apiKey, taskId);

  if (status === 'faulted') {
    throw new Error('Decodo užduotis nepavyko.');
  }

  const response = await axios.get(`${DECODO_TASK_URL}/${taskId}/results`, {
    headers: buildHeaders(apiKey)
  });

  return response.data;
}