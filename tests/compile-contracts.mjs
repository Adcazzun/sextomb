import fs from "node:fs";
import path from "node:path";
import solc from "solc";

const base = process.cwd();
const sources = {};
for (const folderName of ["core", "testnet"]) {
  const folder = path.join(base, "contracts", folderName);
  if (!fs.existsSync(folder)) continue;
  for (const file of fs.readdirSync(folder).filter((f) => f.endsWith(".sol"))) {
    sources[`contracts/${folderName}/${file}`] = { content: fs.readFileSync(path.join(folder, file), "utf8") };
  }
}
const input = {
  language: "Solidity",
  sources,
  settings: { optimizer: { enabled: true, runs: 200 }, outputSelection: { "*": { "*": ["abi"] } } },
};
function findImports(importPath) {
  const p = importPath.startsWith("@openzeppelin/")
    ? path.join(base, "node_modules", importPath)
    : path.join(base, "contracts/core", importPath);
  return fs.existsSync(p) ? { contents: fs.readFileSync(p, "utf8") } : { error: `Not found: ${importPath}` };
}
const output = JSON.parse(solc.compile(JSON.stringify(input), { import: findImports }));
for (const error of output.errors ?? []) console.log(`${error.severity}: ${error.formattedMessage}`);
const fatal = (output.errors ?? []).filter((e) => e.severity === "error");
if (fatal.length) process.exit(1);
console.log(`Solidity compilation successful: ${Object.keys(sources).length} core files.`);
