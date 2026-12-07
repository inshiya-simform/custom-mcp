#!/usr/bin/env node
// Tiny CLI for the task tracker: node src/cli.js <list|add|done|rm> [...]
import { listTasks, addTask, completeTask, deleteTask } from './tasks.js';

const [cmd, ...args] = process.argv.slice(2);
const fmt = (t) => `${t.done ? '[x]' : '[ ]'} #${t.id} ${t.title} (${t.priority})`;

try {
  switch (cmd) {
    case 'add':
      console.log('Added', fmt(await addTask(args[0], args[1])));
      break;
    case 'done':
      console.log('Completed', fmt(await completeTask(Number(args[0]))));
      break;
    case 'rm':
      console.log('Deleted', fmt(await deleteTask(Number(args[0]))));
      break;
    case 'list':
    case undefined: {
      const tasks = await listTasks({ status: args[0] });
      console.log(tasks.length ? tasks.map(fmt).join('\n') : 'No tasks.');
      break;
    }
    default:
      console.log('Usage: node src/cli.js [list [open|done]] | add "<title>" [low|medium|high] | done <id> | rm <id>');
  }
} catch (err) {
  console.error(err.message);
  process.exit(1);
}
