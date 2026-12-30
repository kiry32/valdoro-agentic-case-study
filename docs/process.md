# Process

## Who does what

| Me | The agent |
|---|---|
| Decide goals and priorities | Proposes a plan and says what could go wrong |
| Collect feedback from players | Turns it into causes, code and tests |
| Play and judge whether it is fun | Runs tests, simulates games, tries the phone |
| Approve every publication and expense | Prepares it and carries it out after a yes |
| Sign in, enter passwords and codes | Never handles them |

## The loop

1. **Goal, not instructions.** "Soldiers don't defend buildings", not "change this function".
2. **Plan.** Anything large is agreed first, with a way to tell whether it worked.
3. **Code and test together.** A fixed defect leaves a test behind whenever possible.
4. **Three levels of checking.** Automatic checks, whole games between computer players, then a real phone.
5. **Stop.** Nothing public happens without explicit approval.

## More than one agent

Most work is done by a single agent. For a review of the published game I used three workers and a coordinator: [how it was set up and what it found](multi-agent.md).

## Memory

An agent does not remember earlier sessions by itself. Two files make up for it:

- a **project diary**: decisions, state of the work, open problems, things already tried;
- a **rules file**, read at the start of every session.

The diary has existed throughout. The rules file came later, on 30 December 2026, after version 1.1.0: it collects what earlier work had taught us, so those releases cannot be credited to it.

## Extracts from the rules file

Translated from Italian.

> - Say clearly what was tried, where, and what was not.
> - If a request can mean two things, check the facts, then ask.
> - Always get an explicit yes before publishing, spending, or deleting for good.
> - In texts written in the user's name, never invent facts, memories or opinions.
> - Published numbers must be true and verified.
> - Players must never lose saves or profile because of an update.
> - Every fixed defect brings a check with it, when possible.

The fourth rule has a story. Drafting a post, the agent had made up a detail about my childhood. It was removed before publishing, and the rule was written.
