// Core logic of the tiny task tracker. Tasks live in data/tasks.json.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const DATA_FILE = process.env.TASKS_FILE
  ?? join(dirname(fileURLToPath(import.meta.url)), '..', 'data', 'tasks.json');

async function load() {
  try {
    return JSON.parse(await readFile(DATA_FILE, 'utf8'));
  } catch (err) {
    if (err.code === 'ENOENT') return [];
    throw err;
  }
}

async function save(tasks) {
  await mkdir(dirname(DATA_FILE), { recursive: true });
  await writeFile(DATA_FILE, JSON.stringify(tasks, null, 2) + '\n');
}

export async function listTasks({ status = 'all' } = {}) {
  const tasks = await load();
  if (status === 'open') return tasks.filter((t) => !t.done);
  if (status === 'done') return tasks.filter((t) => t.done);
  return tasks;
}

export async function addTask(title, priority = 'medium') {
  const tasks = await load();
  const id = tasks.reduce((max, t) => Math.max(max, t.id), 0) + 1;
  const task = { id, title, priority, done: false, createdAt: new Date().toISOString() };
  tasks.push(task);
  await save(tasks);
  return task;
}

export async function completeTask(id) {
  const tasks = await load();
  const task = tasks.find((t) => t.id === id);
  if (!task) throw new Error(`Task ${id} not found`);
  task.done = true;
  task.completedAt = new Date().toISOString();
  await save(tasks);
  return task;
}

export async function deleteTask(id) {
  const tasks = await load();
  const index = tasks.findIndex((t) => t.id === id);
  if (index === -1) throw new Error(`Task ${id} not found`);
  const [removed] = tasks.splice(index, 1);
  await save(tasks);
  return removed;
}
