'use strict';

globalThis.academyNetworkQuiz = {
  lesson(id, slot, lessons, commute) {
    const lesson = lessons.find(([lessonId]) => lessonId === id);
    if (!lesson) return null;

    const [ , , schedule, baseTitle, , , , , baseQuestions] = lesson;
    const weekday = commute?.sessions[id];
    if (weekday ? !['am', 'pm'].includes(slot) : slot !== '') return null;
    const content = weekday?.[slot];

    const questions = content ? [
      baseQuestions[slot === 'am' ? 0 : 1],
      ...content.quiz.map(([skill, prompt, options, expected, explanation], index) => [
        id.toUpperCase() + '-' + slot.toUpperCase() + '-Q' + (index + 2),
        skill, prompt, options.split('|'), expected, explanation,
      ]),
    ] : baseQuestions;

    return {
      title: content?.title ?? baseTitle,
      session: content ? { am: '출근', pm: '퇴근' }[slot] : schedule.split(' · ')[0],
      plannedMinutes: content ? 40 : Number(schedule.match(/(\d+)분$/)?.[1]),
      questions,
    };
  },

  grade(questions, selections) {
    if (!Array.isArray(selections) || selections.length !== questions.length) return null;
    const rows = questions.map(([questionId, skill, , options, expected, explanation], index) => {
      const selected = selections[index];
      if (!Number.isInteger(selected) || selected < 0 || selected >= options.length) return null;
      return { questionId, skill, correct: selected === expected, answer: options[selected], explanation };
    });
    if (rows.includes(null)) return null;

    const correctCount = rows.filter((row) => row.correct).length;
    return {
      rows,
      correctCount,
      score: Math.round(correctCount * 100 / rows.length),
      weak: [...new Set(rows.filter((row) => !row.correct).map((row) => row.skill))],
    };
  },
};
