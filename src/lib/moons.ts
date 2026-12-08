// lib/moons.ts — 30 Moons per Star, 3 Types: Facts, Ideas, Actions
// Pattern: 10 Facts + 10 Ideas + 10 Actions = 30 Moons
// Works offline, no AI cost, cached in Redis for 7 days

export type Moon = {
  id: string;
  type: "fact" | "idea" | "action";
  title: string;
  detail: string;
  emoji: string;
};

export function generateMoons(starName: string, galaxyName: string): Moon[] {
  const s = starName.trim();
  const g = galaxyName.trim();

  const facts: Omit<Moon, "id">[] = [
    { type: "fact", emoji: "📖", title: `What is ${s}?`, detail: `${s} is a key idea inside ${g}. It explains the core concept in simple words, so a student in Pakistan can understand it in 2 minutes.` },
    { type: "fact", emoji: "🧠", title: `Why ${s} Matters`, detail: `If you understand ${s}, you understand 80% of ${g}. It connects to daily life, exams, business, and decisions.` },
    { type: "fact", emoji: "📜", title: `History of ${s}`, detail: `How ${s} started, who first explained it, and how it changed over time.` },
    { type: "fact", emoji: "🔬", title: `How ${s} Works`, detail: `Step-by-step: What happens first, what happens next, and why the result appears.` },
    { type: "fact", emoji: "🇵🇰", title: `${s} in Pakistan`, detail: `Example from Dera Ismail Khan / Pakistan: How ${s} appears in our bazaar, school, home, or farm.` },
    { type: "fact", emoji: "🌍", title: `${s} Around The World`, detail: `How other countries use ${s} differently, and what we can learn from them.` },
    { type: "fact", emoji: "❌", title: `Common Mistake in ${s}`, detail: `Most people think ${s} means X, but actually it means Y. Avoid this mistake.` },
    { type: "fact", emoji: "💡", title: `Simple Example of ${s}`, detail: `Imagine you are in your home. ${s} is like... [daily example]. Now you will never forget it.` },
    { type: "fact", emoji: "📊", title: `Numbers / Facts About ${s}`, detail: `Key numbers, percentages, and comparisons that make ${s} easy to remember.` },
    { type: "fact", emoji: "🔗", title: `${s} Connects To`, detail: `${s} connects to 3 other stars in ${g}. Tap them to see the full universe.` },
  ];

  const ideas: Omit<Moon, "id">[] = [
    { type: "idea", emoji: "🚀", title: `Business Idea from ${s}`, detail: `How to turn ${s} into a small business in Dera Ismail Khan with Rs 5000 or less.` },
    { type: "idea", emoji: "🏫", title: `School Project on ${s}`, detail: `A 1-week school project: Title, steps, materials, and what to present.` },
    { type: "idea", emoji: "📱", title: `Content Idea: ${s}`, detail: `3 TikTok / YouTube Shorts ideas about ${s} that people will watch.` },
    { type: "idea", emoji: "✍️", title: `Write About ${s}`, detail: `Essay / Blog outline: Introduction, 3 points, conclusion. Ready to copy.` },
    { type: "idea", emoji: "🎨", title: `Poster / Design for ${s}`, detail: `How to design a poster for ${s}: Colors, headline, 3 points.` },
    { type: "idea", emoji: "🤔", title: `Debate Question on ${s}`, detail: `Is ${s} good or bad? Two sides, 3 arguments each.` },
    { type: "idea", emoji: "🧩", title: `Quiz on ${s}`, detail: `5 quiz questions about ${s} with answers. Use in class.` },
    { type: "idea", emoji: "💬", title: `Explain ${s} to a Child`, detail: `Explain ${s} in 3 sentences to a 10-year-old. If they understand, you understand.` },
    { type: "idea", emoji: "🌱", title: `${s} for Village / Home`, detail: `How ${s} can improve your home, street, or village today.` },
    { type: "idea", emoji: "🔮", title: `Future of ${s}`, detail: `What will ${s} look like in 2030? 3 predictions.` },
  ];

  const actions: Omit<Moon, "id">[] = [
    { type: "action", emoji: "✅", title: `Do This Today: ${s}`, detail: `One small action in 10 minutes to practice ${s}.` },
    { type: "action", emoji: "📅", title: `7-Day Plan for ${s}`, detail: `Day 1: Learn. Day 2: Practice. Day 3: Teach. Day 4-7: Build. Full plan.` },
    { type: "action", emoji: "📖", title: `Read More About ${s}`, detail: `3 free sources to read about ${s}: Book, YouTube, Website.` },
    { type: "action", emoji: "👥", title: `Teach ${s} to Someone`, detail: `Teach ${s} to one friend today. Teaching = 90% retention.` },
    { type: "action", emoji: "📝", title: `Write 5 Lines on ${s}`, detail: `Write 5 lines in your notebook: What, Why, Example, Mistake, Action.` },
    { type: "action", emoji: "📸", title: `Photo Challenge: ${s}`, detail: `Take a photo that shows ${s} in real life. Post it.` },
    { type: "action", emoji: "💰", title: `Save / Earn with ${s}`, detail: `How ${s} can save you money or earn you money this month.` },
    { type: "action", emoji: "🕌", title: `${s} + Islam / Values`, detail: `What does Islam / good character say about ${s}? One lesson.` },
    { type: "action", emoji: "🏆", title: `Challenge: Master ${s}`, detail: `30-day challenge: 1 small task per day to master ${s}.` },
    { type: "action", emoji: "➕", title: `Publish Your Idea on ${s}`, detail: `You have an idea about ${s}? Publish it. It becomes Moon #31.` },
  ];

  const all = [...facts, ...ideas, ...actions];
  return all.map((m, i) => ({ ...m, id: `moon-${i + 1}` }));
}
