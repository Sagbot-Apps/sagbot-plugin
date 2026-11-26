// Keeps the per-agent manifests in step: every file parses, one version everywhere, every MCP entry is the SagBot
// server by URL only, no token anywhere, required fields present, the skill's name matches its folder.
// Run: node scripts/check.mjs (CI runs it on every push and pull request).
import { readFileSync } from 'node:fs'

const MCP_URL = 'https://mcp.sagbot.app/mcp'
const errors = []
const fail = (file, msg) => errors.push(`${file}: ${msg}`)
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), 'utf8')
const json = (file) => {
  try {
    return JSON.parse(read(file))
  } catch (e) {
    fail(file, `not valid JSON (${e.message})`)
    return {}
  }
}

const files = {
  '.claude-plugin/plugin.json': ['name', 'version', 'description'],
  '.claude-plugin/marketplace.json': ['name', 'owner', 'plugins'],
  '.mcp.json': ['mcpServers'],
  'plugin.json': ['$schema', 'name', 'version', 'description'],
  'mcp.json': ['$schema', 'mcpServers'],
  '.agents/plugins/marketplace.json': ['name', 'plugins'],
  '.antigravity-plugin/plugin.json': ['name', 'displayName', 'description', 'version', 'logo', 'author'],
  'mcp_config.json': ['mcpServers'],
  'gemini-extension.json': ['name', 'version', 'description', 'mcpServers'],
  '.kimi-plugin/plugin.json': ['name', 'skills', 'mcpServers'],
}
// The key each format uses for the server address
const urlKey = { '.mcp.json': 'url', 'mcp.json': 'url', 'mcp_config.json': 'serverUrl', 'gemini-extension.json': 'httpUrl', '.kimi-plugin/plugin.json': 'url' }

const versions = new Map()
for (const [file, required] of Object.entries(files)) {
  const data = json(file)
  for (const key of required) if (data[key] === undefined) fail(file, `missing "${key}"`)
  if (data.name !== undefined && data.name !== 'sagbot') fail(file, `name is "${data.name}", not "sagbot"`)
  if (data.version !== undefined) versions.set(file, data.version)
  for (const p of data.plugins ?? []) if (p.version !== undefined) versions.set(`${file} (plugins)`, p.version)
  if (urlKey[file]) {
    const servers = Object.entries(data.mcpServers ?? {})
    if (servers.length !== 1 || servers[0][0] !== 'sagbot') fail(file, 'needs exactly one MCP server, named "sagbot"')
    for (const [, s] of servers) {
      if (s[urlKey[file]] !== MCP_URL) fail(file, `"${urlKey[file]}" must be ${MCP_URL}`)
      if (s.headers) fail(file, 'MCP entry must not carry headers: sign-in is OAuth')
    }
  }
}
const distinct = new Set(versions.values())
if (distinct.size > 1)
  fail('versions', [...versions].map(([f, v]) => `${f}=${v}`).join(', '))

// No token, no header, anywhere it could end up in a config
for (const file of [...Object.keys(files), 'skills/sagbot/SKILL.md', 'README.md'])
  if (/sgb_|Authorization|Bearer /.test(read(file))) fail(file, 'mentions a token or an Authorization header')

const skill = read('skills/sagbot/SKILL.md')
const name = /^---\n[\s\S]*?^name:\s*(\S+)/m.exec(skill)?.[1]
if (name !== 'sagbot') fail('skills/sagbot/SKILL.md', `frontmatter name is "${name}", must equal the folder name "sagbot"`)
if (!/^description:\s*\S/m.test(skill)) fail('skills/sagbot/SKILL.md', 'frontmatter needs a description')
for (const file of ['skills/sagbot/SKILL.md', 'README.md']) if (read(file).includes('—')) fail(file, 'contains an em dash')

if (errors.length) {
  console.error(errors.join('\n'))
  process.exit(1)
}
console.log(`ok: ${Object.keys(files).length} manifests, version ${[...distinct][0]}`)
