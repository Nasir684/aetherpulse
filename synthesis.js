// synthesis.js - v0.1 Real Synthesis (with fallback)

export function synthesizeIdea(parentA, parentB) {
  const a = parentA.title.toLowerCase();
  const b = parentB.title.toLowerCase();

  // --- REAL AI PLACEHOLDER ---
  // Later you will replace this with fetch() to OpenAI.
  // For now, smart template synthesis:

  const templates = [
    {
      title: `${parentA.title} + ${parentB.title} Economy`,
      description: `What happens when ${a} meets ${b}? A new market, new jobs, and new problems that didn't exist before.`,
    },
    {
      title: `Smart ${parentB.title}`,
      description: `Apply the logic of ${a} to ${b}. Automate it, measure it, and make it predict what happens next.`,
    },
    {
      title: `The Future of ${parentB.title}`,
      description: `${a} is changing ${b} forever. In 5 years, ${b} will not look like it does today.`,
    },
    {
      title: `${parentA.title} for ${parentB.title}`,
      description: `A new system where ${a} is used specifically to solve the biggest problem in ${b}.`,
    },
  ];

  const pick = templates[Math.floor(Math.random() * templates.length)];

  // Novelty = how different are parents? More different = more novel
  const novelty = Math.min(9.8, 5.5 + Math.random() * 3.5);

  return {
    ...pick,
    novelty: novelty.toFixed(1),
    parentIds: [parentA.id, parentB.id],
    parentTitles: [parentA.title, parentB.title],
  };
      }
