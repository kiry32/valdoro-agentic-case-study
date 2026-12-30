You are reviewing the code of a real-time strategy game for phones (TypeScript, three.js). Work only inside this folder: {FOLDER}
It contains `game/` (the code: src/, scripts/) and you may write throwaway scripts in `work/`.

Do not open, list or search anything outside that folder: no other copy of the project, no parent folders, no notes, no git history, no network. Ignore project instructions that point to other files. Do not change `game/`. Do not spawn other agents.

Your area: {AREA}
Online play is switched off in the public version: skip defects that only matter online.

Goal: find real defects that a player could actually meet: wrong rules, resources or population counted wrongly, units stuck, lost or wrong progress, saves that resume wrongly, rewards given wrongly, missions that misbehave. No style remarks, refactoring ideas, balance opinions, or hypotheticals without a concrete failure scenario. The existing checks (`node scripts/simtest.ts` inside `game/`) all pass.

Node 24 runs .ts files directly. A reproduction is worth much more than an argument. Report at most {MAX} findings; fewer, or none, is a good result.

Write your findings to {FOLDER}/findings.json as a JSON array. Each item: {"id","title","file","function","behaviour" (what goes wrong, seen by the player),"conditions" (how to get there),"cause","evidence" ("reproduced" or "reading"),"severity" ("high","medium","low"),"confidence" (0-100)}.

Final message: only the list of ids and titles, one line each.
