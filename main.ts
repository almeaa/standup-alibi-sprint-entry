import { mkdir, writeFile } from "node:fs/promises";
import { entry } from "./line.ts";

await mkdir("/output", { recursive: true });
await writeFile("/output/entry.txt", entry, "utf8");
