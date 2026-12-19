// The tests run in Node; this is the only Node API they use (no need for all of @types/node).
declare module 'node:fs' {
  export function readFileSync(path: string, encoding: 'utf8'): string
}
