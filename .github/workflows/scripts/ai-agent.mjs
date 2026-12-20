// scripts/ai-agent.mjs - Runs inside GitHub Actions (Zero npm dependencies, Node 20+)
import fs from "node:fs";

const apiKey = process.env.GEMINI_API_KEY;
const requirement = process.env.REQUIREMENT;
if (!apiKey || !requirement) throw new Error("Missing GEMINI_API_KEY or REQUIREMENT");

const sourceHtml = fs.readFileSync("index.html", "utf8");
const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-pro:generateContent?key=${apiKey}`;

const payload = {
  systemInstruction: {
    parts: [{ text: "You are a senior frontend GitOps engineer. Modify the provided single-file index.html strictly according to the user requirement. Preserve all existing data structures and functions. Return ONLY the complete updated HTML code without markdown fences." }]
  },
  contents: [{ parts: [{ text: `Requirement: ${requirement}\n\nCurrent index.html:\n${sourceHtml}` }] }]
};

const res = await fetch(apiUrl, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(payload)
});
const data = await res.json();
let updated = data?.candidates?.[0]?.content?.parts?.[0]?.text || "";
updated = updated.replace(/^```html\s*/i, "").replace(/```\s*$/i, "").trim();
if (!updated.includes("<!DOCTYPE html>")) throw new Error("AI output validation failed");
fs.writeFileSync("index.html", updated, "utf8");
console.log("Successfully updated index.html for PR!");
