import fs from "fs";
import path from "path";

const AREAS = [
  "availability", "equipment", "events", "feedback", "info", "media",
  "messages", "money", "news", "notify", "polls", "settings",
  "squad", "tactics", "teams",
];

function walk(dir) {
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .flatMap((e) =>
      e.isDirectory() ? walk(path.join(dir, e.name)) : [path.join(dir, e.name)]
    );
}

let changed = 0;
for (const area of AREAS) {
  const dir = path.join("app", "admin", area);
  if (!fs.existsSync(dir)) continue;
  for (const file of walk(dir).filter((f) => f.endsWith(".js"))) {
    const src = fs.readFileSync(file, "utf8");
    const out = src.replaceAll("requireAdmin()", `requireAdmin("${area}")`);
    if (out !== src) {
      fs.writeFileSync(file, out);
      changed++;
      console.log("updated", file);
    }
  }
}
console.log(changed, "files updated");