// Prepares learner JavaScript before it runs in the sandbox.
import { parse } from "acorn"
import { simple } from "acorn-walk"

/**
 * Returns { code, names, plain } or { error }.
 * code:  source with a guard in every loop, so an endless loop can't freeze the tab
 * names: top-level variables, shown in the Variables panel
 * plain: source without comments, so checks don't match commented-out code
 */
export function prepareJs(source) {
  const comments = []
  let ast
  try {
    ast = parse(source, { ecmaVersion: "latest", sourceType: "script", locations: true, onComment: comments })
  } catch (e) {
    const message = e.message.replace(/ \(\d+:\d+\)$/, "")
    return { error: { message, line: e.loc?.line ?? null } }
  }
  const names = []
  for (const node of ast.body) {
    if (node.type !== "VariableDeclaration") continue
    for (const d of node.declarations) if (d.id.type === "Identifier") names.push(d.id.name)
  }
  const inserts = []
  const guard = ({ body, loc }) => {
    const tick = `__tick(${loc.start.line});`
    if (body.type === "BlockStatement") inserts.push([body.start + 1, tick])
    else inserts.push([body.start, `{${tick}`], [body.end, "}"])
  }
  simple(ast, {
    ForStatement: guard, ForInStatement: guard, ForOfStatement: guard, WhileStatement: guard, DoWhileStatement: guard,
  })
  let code = source
  for (const [at, text] of inserts.sort((a, b) => b[0] - a[0])) code = code.slice(0, at) + text + code.slice(at)
  let plain = source
  for (const c of comments) plain = plain.slice(0, c.start) + " ".repeat(c.end - c.start) + plain.slice(c.end)
  return { code, names: [...new Set(names)], plain }
}
