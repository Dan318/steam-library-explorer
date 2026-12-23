import {execFileSync} from "node:child_process"
import {writeFileSync} from "node:fs"
import {join,isAbsolute} from "node:path"
const codex=execFileSync(join(process.env.SystemRoot,"System32","where.exe"),["codex.exe"],{encoding:"utf8"}).split(/\r?\n/)[0].trim()
if(!isAbsolute(codex)||!codex.toLowerCase().endsWith("\\codex.exe"))throw Error("Codex CLI required")
writeFileSync("resources/runtime.json",JSON.stringify({node:process.execPath,codex}))
