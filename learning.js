(() => {
  const { bank, courses, goals, skills, starterWords } = globalThis.BloomContent;
  const activeBank = { ...bank, listening: globalThis.BloomListening?.questions ?? bank.listening };
  const skillKeys = Object.keys(skills);
  const questionsPerSkill = 7;
  const totalQuestions = questionsPerSkill * skillKeys.length;
  const byId = Object.fromEntries([...Object.values(bank).flat(), ...activeBank.listening].map(question => [question.id, question]));

  function normalize(answer) {
    return String(answer ?? '').normalize('NFKC').toLowerCase()
      .replace(/[’‘]/g, "'").replace(/[.,!?;:«»“”"]/g, '').replace(/\s+/g, ' ').trim();
  }

  function matches(answer, accepted) {
    const normalized = normalize(answer);
    return normalized !== '' && accepted.some(value => normalize(value) === normalized);
  }

  function getQuestion(history) {
    if (history.length >= totalQuestions) return null;
    const skill = skillKeys[Math.floor(history.length / questionsPerSkill)];
    const previous = history.filter(item => byId[item.id].skill === skill);
    const last = previous.at(-1);
    const target = last ? Math.max(0, Math.min(5, byId[last.id].tier + (last.correct ? 1 : -1))) : 0;
    const asked = new Set(previous.map(item => item.id));
    return activeBank[skill].filter(question => !asked.has(question.id))
      .sort((a, b) => Math.abs(a.tier - target) - Math.abs(b.tier - target))[0];
  }

  function resultFor(history) {
    const reports = Object.fromEntries(skillKeys.map(skill => {
      const items = history.filter(item => byId[item.id].skill === skill && !item.skipped);
      if (!items.length) return [skill, { tier: null, evidence: null, missed: null, count: 0 }];

      // A correct answer is likely when its difficulty is at or below the learner's level.
      // A small allowance for guessing and slips keeps one response from deciding a level.
      const evidenceByLevel = courses.map((_, tier) => items.reduce((sum, item) => {
        const gap = tier - byId[item.id].tier;
        const chance = 0.09 + 0.86 / (1 + Math.exp(-1.45 * (gap + 0.42)));
        return sum + Math.log(item.correct ? chance : 1 - chance);
      }, -0.09 * tier));
      const tier = evidenceByLevel.indexOf(Math.max(...evidenceByLevel));
      const missed = items.filter(item => !item.correct && byId[item.id].tier <= tier + 1)
        .sort((a, b) => byId[a.id].tier - byId[b.id].tier)[0];
      const max = Math.max(...evidenceByLevel);
      const weights = evidenceByLevel.map(value => Math.exp(value - max));
      const evidence = weights.reduce((sum, weight, index) => sum + index * weight, 0) / weights.reduce((sum, weight) => sum + weight, 0);
      return [skill, { tier, evidence, missed: missed?.id ?? null, count: items.length }];
    }));
    const assessed = skillKeys.filter(skill => reports[skill].count >= 2);
    const answered = Object.values(reports).reduce((count, report) => count + report.count, 0);
    const tier = assessed.length === 0 ? null : Math.round(assessed.reduce((sum, skill) => sum + reports[skill].evidence, 0) / assessed.length);
    const focus = [...skillKeys].sort((a, b) => {
      const first = reports[a];
      const second = reports[b];
      return (first.tier ?? tier ?? 0) - (second.tier ?? tier ?? 0) || Number(Boolean(second.missed)) - Number(Boolean(first.missed));
    });
    return { tier, reports, focus, answered, provisional: answered < 20 || assessed.length < skillKeys.length };
  }

  function makePlan(result, key) {
    const selected = Array.isArray(key) ? key : [key];
    const goal = goals[selected[0]];
    const tier = result.tier;
    function diagnostic(skill, titleIndex) {
      const report = result.reports[skill];
      const missed = byId[report.missed];
      const lessonTier = missed?.tier ?? report.tier ?? tier;
      const [title, explanation, sample, drill] = courses[lessonTier][skill];
      const goalKey = selected[titleIndex % selected.length];
      const route = goals[goalKey];
      const context = route.situations[titleIndex % route.situations.length];
      let extra;
      if (missed && (skill === 'grammar' || skill === 'writing')) {
        const related = bank[skill === 'grammar' ? 'writing' : 'grammar'].find(question => question.tier === lessonTier && question.topic === missed.topic);
        if (related) extra = [related.prompt, ...related.answers];
      }
      return {
        type: skill, goal: goalKey, tier: lessonTier, title, subtitle: missed?.topic ?? skills[skill].name, icon: skills[skill].icon,
        explanation, sample, audio: skill === 'listening' ? `course-${lessonTier}` : null, missed,
        context, words: [...courses[lessonTier].words.slice(titleIndex % 2, titleIndex % 2 + 2), context[3][0]],
        drills: extra ? [drill, extra] : [drill],
      };
    }

    function situation(index) {
      const goalKey = selected[index % selected.length];
      const route = goals[goalKey];
      const context = route.situations[index];
      const [title, aim, sample, words, practice] = context;
      const skill = result.focus[index];
      const [ , explanation, example, drill] = courses[tier][skill];
      return { type: 'situation', goal: goalKey, tier, title, subtitle: route.name, icon: route.icon, explanation: aim, sample,
        followup: { name: skills[skill].name, explanation, example, audio: skill === 'listening' ? `course-${tier}` : null },
        words, drills: [drill, practice] };
    }

    const plan = [diagnostic(result.focus[0], 0), diagnostic(result.focus[1], 1), situation(0),
      diagnostic(result.focus[2], 2), situation(1), diagnostic(result.focus[3], 3), situation(2)];
    const reviewSkills = result.focus.slice(0, 2);
    plan.push({ type: 'review', goal: selected.at(-1), tier, title: 'Повторяем и закрепляем', subtitle: selected.map(item => goals[item].name).join(' · '), icon: 'sparkle',
      explanation: 'Вспомни приёмы из первых уроков, затем примени их в заданиях и повтори слова из разных ситуаций.',
      sample: goal.situations[2][2],
      words: goal.situations.map(situationData => situationData[3][1]),
      revision: plan.slice(0, 2).map(lesson => [lesson.title, lesson.explanation]),
      drills: reviewSkills.map((_, index) => plan[index].drills[0]),
    });
    return plan;
  }

  function vocabulary(state, plan) {
    const open = plan?.slice(0, state.completed.length + 1) ?? [];
    const words = [...starterWords, ...open.filter((_, index) => state.seen.includes(index)).flatMap(lesson => lesson.words)];
    return [...new Map(words.map(item => [item[0], item])).values()];
  }

  function getChoices(question) {
    const number = question.tier * 4 + Number(question.id.at(-1)) + skillKeys.indexOf(question.skill);
    const position = (number * 3 + Math.floor(number / 2)) % question.choices.length;
    const offset = question.choices.length - position;
    return [...question.choices.slice(offset), ...question.choices.slice(0, offset)];
  }

  globalThis.BloomLearning = { byId, totalQuestions, questionsPerSkill, normalize, matches, getQuestion, resultFor, makePlan, vocabulary, getChoices };
})();
