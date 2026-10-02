#!/usr/bin/env node
const ws = require('./lib/workspaces');

const USAGE = `Usage:
  node scripts/workspace.js list
  node scripts/workspace.js list --json
  node scripts/workspace.js create <name> [--id <slug>] [--icon <name>] [--color <#hex>] [--description "<text>"]
  node scripts/workspace.js update <id> [--name "<text>"] [--icon <name>] [--color <#hex>] [--order <num>] [--description "<text>"]
  node scripts/workspace.js delete <id>
  node scripts/workspace.js assign <project> <workspace-id>
  node scripts/workspace.js show <id>
  node scripts/workspace.js groups
  node scripts/workspace.js groups --json

Examples:
  node scripts/workspace.js create "개인 강의" --color "#0891b2" --icon book-open
  node scripts/workspace.js assign agent-md personal-lectures
  node scripts/workspace.js groups
`;

function parseFlags(args) {
  const flags = {};
  const positional = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const key = a.slice(2);
      const next = args[i + 1];
      if (next === undefined || next.startsWith('--')) {
        flags[key] = true;
      } else {
        flags[key] = next;
        i++;
      }
    } else {
      positional.push(a);
    }
  }
  return { flags, positional };
}

function fmtColor(hex) {
  return hex || '';
}

function printList(json) {
  const list = ws.listWorkspaces();
  if (json) {
    console.log(JSON.stringify(list, null, 2));
    return;
  }
  console.log('\nWorkspaces:');
  console.log('─'.repeat(80));
  for (const w of list) {
    const sys = w.system ? ' [system]' : '';
    console.log(`  ${w.id.padEnd(24)} ${(w.name || '').padEnd(20)} ${fmtColor(w.color).padEnd(10)} order=${w.order}${sys}`);
    if (w.description) console.log(`     ↳ ${w.description}`);
  }
  console.log('');
}

function printGroups(json) {
  const groups = ws.listProjectsByWorkspace();
  if (json) {
    console.log(JSON.stringify(groups, null, 2));
    return;
  }
  console.log('\nProjects by workspace:');
  console.log('─'.repeat(80));
  const ordered = ws.listWorkspaces();
  for (const w of ordered) {
    const g = groups[w.id];
    if (!g) continue;
    console.log(`\n📁 ${w.name} (${g.projects.length})  [${w.id}]`);
    if (g.projects.length === 0) {
      console.log('     (empty)');
    } else {
      for (const p of g.projects) console.log(`   - ${p}`);
    }
  }
  console.log('');
}

function showWorkspace(id) {
  const w = ws.getWorkspace(id);
  if (!w) {
    console.error(`❌ Workspace "${id}" not found`);
    process.exit(1);
  }
  console.log(JSON.stringify(w, null, 2));
}

function main() {
  const args = process.argv.slice(2);
  if (args.length === 0) {
    console.log(USAGE);
    process.exit(0);
  }
  const cmd = args[0];
  const rest = args.slice(1);

  try {
    if (cmd === 'list') {
      const { flags } = parseFlags(rest);
      printList(!!flags.json);
      return;
    }

    if (cmd === 'groups') {
      const { flags } = parseFlags(rest);
      printGroups(!!flags.json);
      return;
    }

    if (cmd === 'show') {
      if (rest.length < 1) throw new Error('Usage: workspace show <id>');
      showWorkspace(rest[0]);
      return;
    }

    if (cmd === 'create') {
      const { flags, positional } = parseFlags(rest);
      const name = positional[0];
      if (!name) throw new Error('Usage: workspace create <name> [flags]');
      const order = flags.order !== undefined ? Number(flags.order) : undefined;
      const created = ws.createWorkspace({
        name,
        id: flags.id,
        icon: flags.icon,
        color: flags.color,
        order,
        description: flags.description,
      });
      console.log(`✅ Created workspace "${created.id}"`);
      console.log(JSON.stringify(created, null, 2));
      return;
    }

    if (cmd === 'update') {
      const { flags, positional } = parseFlags(rest);
      const id = positional[0];
      if (!id) throw new Error('Usage: workspace update <id> [flags]');
      const patch = {};
      if (flags.name) patch.name = flags.name;
      if (flags.icon) patch.icon = flags.icon;
      if (flags.color) patch.color = flags.color;
      if (flags.description !== undefined) patch.description = flags.description;
      if (flags.order !== undefined) patch.order = Number(flags.order);
      if (Object.keys(patch).length === 0) {
        throw new Error('Provide at least one of: --name --icon --color --description --order');
      }
      const updated = ws.updateWorkspace(id, patch);
      console.log(`✅ Updated workspace "${id}"`);
      console.log(JSON.stringify(updated, null, 2));
      return;
    }

    if (cmd === 'delete') {
      const { positional } = parseFlags(rest);
      const id = positional[0];
      if (!id) throw new Error('Usage: workspace delete <id>');
      const removed = ws.deleteWorkspace(id);
      console.log(`✅ Deleted workspace "${id}" (${removed.name})`);
      return;
    }

    if (cmd === 'assign') {
      const { positional } = parseFlags(rest);
      const [project, wsId] = positional;
      if (!project || !wsId) throw new Error('Usage: workspace assign <project> <workspace-id>');
      const updated = ws.assignProject(project, wsId);
      console.log(`✅ Assigned "${project}" → workspace "${wsId}"`);
      console.log(`   Updated files:`);
      for (const p of updated) console.log(`   - ${p}`);
      return;
    }

    console.error(`Unknown command: ${cmd}`);
    console.error(USAGE);
    process.exit(1);
  } catch (err) {
    console.error(`❌ ${err.message}`);
    process.exit(1);
  }
}

main();
