import type { Question } from '../type';

export type QuestionTemplate = {
  category:
    | 'medicine'
    | 'diet'
    | 'activity'
    | 'tests'
    | 'exercises'
    | 'yoga';
  keywords: string[];
  questions: string[];
};

export const questionTemplates: QuestionTemplate[] = [
  {
    category: 'medicine',
    keywords: ['medicine', 'medication', 'tablet', 'dose', 'prescription'],
    questions: [
      'What should I ask before starting or changing this medicine?',
      'What medication questions should I record for my clinician?',
    ],
  },
  {
    category: 'diet',
    keywords: ['diet', 'food', 'meal', 'nutrition', 'eat', 'drink'],
    questions: [
      'What dietary preferences or restrictions should I mention?',
      'Which meals or drinks have been affecting my health goals?',
    ],
  },
  {
    category: 'activity',
    keywords: ['activity', 'walk', 'walking', 'sleep', 'fatigue', 'work'],
    questions: [
      'What daily activity changes should I describe?',
      'Are there activity goals or limits I should discuss?',
    ],
  },
  {
    category: 'tests',
    keywords: ['test', 'tests', 'blood', 'lab', 'scan', 'report', 'result'],
    questions: [
      'What test report results should I ask to review?',
      'Should I prepare any questions about upcoming tests?',
    ],
  },
  {
    category: 'exercises',
    keywords: [
      'exercise',
      'exercises',
      'stretch',
      'stretching',
      'strength',
      'pain',
      'mobility',
    ],
    questions: [
      'Which exercises or movements feel comfortable or difficult?',
      'What exercise-related questions should I ask a clinician?',
    ],
  },
  {
    category: 'yoga',
    keywords: ['yoga', 'asana', 'asanas', 'yasana', 'yasanas', 'breathing'],
    questions: [
      'Which yoga asanas or breathing routines should I mention?',
      'Are there yoga practices I should avoid or discuss first?',
    ],
  },
];

export function matchQuestionTemplates(noteText: string): QuestionTemplate[] {
  const words = new Set(noteText.toLowerCase().match(/[a-z0-9]+/g) ?? []);
  return questionTemplates.filter((template) =>
    template.keywords.some((keyword) => words.has(keyword)),
  );
}

export function toQuestion(
  templateText: string,
  category: string,
  appointmentId?: string,
  templateKey?: string,
): Question {
  return {
    id: `question-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    text: templateText,
    category,
    createdAt: new Date().toISOString(),
    appointmentId,
    templateKey,
    priority: 'normal',
    asked: false,
  };
}
