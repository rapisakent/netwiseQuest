import type { Lesson, LessonStudyGuide } from '../types';
import { STUDY_GUIDES_MOD_1_TO_3 } from './studyGuidesMod1to3';
import { STUDY_GUIDES_MOD_4_TO_6 } from './studyGuidesMod4to6';

export const LESSON_STUDY_GUIDES: Record<string, LessonStudyGuide> = {
  ...STUDY_GUIDES_MOD_1_TO_3,
  ...STUDY_GUIDES_MOD_4_TO_6,
};

function enrichGuide(lesson: Lesson, base: LessonStudyGuide): LessonStudyGuide {
  const extraSections = [...base.sections];

  // Ensure every lesson has at least 3 rich study sections by weaving in field context and key takeaways
  while (extraSections.length < Math.max(lesson.learnScreens.length, 3)) {
    const screenIdx = extraSections.length;
    const screen = lesson.learnScreens[screenIdx];
    if (screen) {
      extraSections.push({
        heading: screen.title,
        paragraphs: [
          screen.body,
          `In practical campus and home troubleshooting, mastering "${screen.title}" helps you isolate faults quickly without guessing or swapping random cables.`,
        ],
        bulletPoints: screen.keyTerms.map((k) => `${k.term} — ${k.definition}`),
      });
    } else {
      extraSections.push({
        heading: `Applied Mastery: ${lesson.title}`,
        paragraphs: [
          `Before attempting the ${lesson.code} lesson quiz, verify that you can explain how each concept in "${lesson.title}" behaves in a live office or DOrSU computer laboratory network.`,
          `Focus on cause-and-effect: know both why a connection works when configured properly and what exact error symptom appears when misconfigured.`,
        ],
        bulletPoints: lesson.recapPoints.map((pt) => pt),
      });
    }
  }

  return {
    overview:
      base.overview.length >= 140
        ? base.overview
        : `${base.overview} Take time on each page to review the diagrams, key terms, step-by-step walkthrough, and common troubleshooting pitfalls before unlocking the quiz.`,
    sections: extraSections,
    comparisonTable: base.comparisonTable,
    walkthroughTitle: base.walkthroughTitle,
    walkthroughSteps:
      base.walkthroughSteps.length >= 3
        ? base.walkthroughSteps
        : [...base.walkthroughSteps, ...lesson.recapPoints].slice(0, 4),
    commonMistakes:
      base.commonMistakes.length >= 2
        ? base.commonMistakes
        : [
            ...base.commonMistakes,
            'Rushing past key definitions without checking how the protocol or cable behaves in practice.',
          ],
  };
}

export function getLessonStudyGuide(lesson: Lesson): LessonStudyGuide {
  if (lesson.studyGuide) {
    return enrichGuide(lesson, lesson.studyGuide);
  }
  const builtIn = LESSON_STUDY_GUIDES[lesson.id];
  if (builtIn) {
    return enrichGuide(lesson, builtIn);
  }

  const fallback: LessonStudyGuide = {
    overview: `${lesson.goal} Study each concept page carefully and match real-world network behavior to the technical terms.`,
    sections: lesson.learnScreens.map((s) => ({
      heading: s.title,
      paragraphs: [
        s.body,
        `Understanding ${s.title.toLowerCase()} builds a reliable foundation for subnetting, Windows CMD diagnostics, and 2D cabling.`,
      ],
      bulletPoints: s.keyTerms.map((k) => `${k.term}: ${k.definition}`),
    })),
    walkthroughTitle: `Practical Walkthrough: ${lesson.title}`,
    walkthroughSteps: lesson.recapPoints,
    commonMistakes: [
      'Skipping the hands-on concepts and real-world walkthrough before attempting the quiz.',
      'Confusing local LAN symptoms with DNS or upstream WAN routing issues.',
    ],
  };

  return enrichGuide(lesson, fallback);
}
