#!/usr/bin/env node
// Custom MCP server exposing the task tracker to Claude (or any MCP client) over stdio.
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { listTasks, addTask, completeTask, deleteTask } from './tasks.js';

const server = new McpServer({ name: 'task-tracker', version: '1.0.0' });

const json = (data) => ({ content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] });
const fail = (err) => ({ content: [{ type: 'text', text: err.message }], isError: true });

// ---- Tools: actions the model can take ----
server.registerTool(
  'list_tasks',
  {
    title: 'List tasks',
    description: 'List tasks in the tracker, optionally filtered by status.',
    inputSchema: { status: z.enum(['all', 'open', 'done']).default('all') },
  },
  async ({ status }) => json(await listTasks({ status })),
);

server.registerTool(
  'add_task',
  {
    title: 'Add task',
    description: 'Create a new task.',
    inputSchema: {
      title: z.string().min(1).describe('What needs to be done'),
      priority: z.enum(['low', 'medium', 'high']).default('medium'),
    },
  },
  async ({ title, priority }) => json(await addTask(title, priority)),
);

server.registerTool(
  'complete_task',
  {
    title: 'Complete task',
    description: 'Mark a task as done by its id.',
    inputSchema: { id: z.number().int().positive() },
  },
  async ({ id }) => completeTask(id).then(json, fail),
);

server.registerTool(
  'delete_task',
  {
    title: 'Delete task',
    description: 'Permanently delete a task by its id.',
    inputSchema: { id: z.number().int().positive() },
    annotations: { destructiveHint: true },
  },
  async ({ id }) => deleteTask(id).then(json, fail),
);

// ---- Resource: read-only data the client can attach as context ----
server.registerResource(
  'all-tasks',
  'tasks://all',
  { title: 'All tasks', description: 'Every task as JSON', mimeType: 'application/json' },
  async (uri) => ({
    contents: [{ uri: uri.href, mimeType: 'application/json', text: JSON.stringify(await listTasks(), null, 2) }],
  }),
);

// ---- Prompt: a reusable prompt template ----
server.registerPrompt(
  'plan_my_day',
  {
    title: 'Plan my day',
    description: 'Ask the model to prioritise open tasks into a plan.',
    argsSchema: { hours: z.string().optional().describe('Hours available today') },
  },
  async ({ hours }) => {
    const open = await listTasks({ status: 'open' });
    return {
      messages: [{
        role: 'user',
        content: {
          type: 'text',
          text: `Here are my open tasks:\n${JSON.stringify(open, null, 2)}\n\n` +
            `I have ${hours ?? 'a normal working day'} available. Order them into a realistic plan, high priority first.`,
        },
      }],
    };
  },
);

await server.connect(new StdioServerTransport());
// Note: never console.log in a stdio server — stdout carries the protocol. Use stderr.
console.error('task-tracker MCP server running on stdio');
