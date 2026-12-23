// The scripts need Node 22+ (global WebSocket, fetch, util.parseArgs tokens).
export const MIN_NODE = 22;

// The version string when it is too old, else null.
export function nodeTooOld(version = process.versions.node) {
  const major = parseInt(String(version).split(".")[0], 10);
  return Number.isFinite(major) && major < MIN_NODE ? version : null;
}

export function nodeMessage(name, version) {
  return `${name} needs Node ${MIN_NODE} or newer; this is Node ${version}. Install a current Node from https://nodejs.org and run it again.`;
}

// For command-line use: print a clear message and exit 2 on an old Node.
export function requireNode(name) {
  const v = nodeTooOld();
  if (!v) return;
  console.error(nodeMessage(name, v));
  process.exit(2);
}
