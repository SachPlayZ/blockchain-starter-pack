// Runs automatically after `npm install` in the repo root.
// Installs both sub-projects and creates .env files from the examples.
import { execSync } from "node:child_process";
import fs from "node:fs";

for (const dir of ["hardhat", "frontend"]) {
  console.log(`\n📦 Installing ${dir} dependencies...`);
  execSync("npm install", { cwd: dir, stdio: "inherit" });
}

for (const [example, target] of [
  ["hardhat/.env.example", "hardhat/.env"],
  ["frontend/.env.example", "frontend/.env.local"],
]) {
  if (!fs.existsSync(target)) {
    fs.copyFileSync(example, target);
    console.log(`📝 Created ${target}`);
  }
}

console.log("\n✅ Setup complete! Next: put your private key in hardhat/.env, then run `npm run deploy`.\n");
