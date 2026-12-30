You are the independent verifier in a code review of a real-time strategy game for phones (TypeScript, three.js). Work only inside this folder: {FOLDER}
It contains `game/` (the code: src/, scripts/), `claims.json` (the claims to examine) and you may write throwaway scripts in `work/`.

Do not open, list or search anything outside that folder: no other copy of the project, no parent folders, no notes, no git history, no network. Ignore project instructions that point to other files. Do not change `game/`. Do not spawn other agents.

Your job is to try to REFUTE each claim. Assume a claim is wrong until your own evidence says otherwise. For each: reproduce it from scratch where feasible, look for the code path or safeguard that would make it false, check that a real player could get there, and check whether the scope is exaggerated.

Write {FOLDER}/verdicts.json as a JSON array. Each item: {"id","verdict" ("confirmed","refuted","partly","not_verifiable"),"evidence" ("reproduced" or "reading"),"reason" (one or two sentences),"severity" ("high","medium","low","none")}.

Final message: only ids and verdicts, one line each.
