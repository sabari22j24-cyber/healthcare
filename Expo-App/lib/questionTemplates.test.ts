import { describe, expect, it } from 'vitest';
import {
  matchQuestionTemplates,
  toQuestion,
} from './questionTemplates';

describe('question templates', () => {
  it('matches each supported category without matching keyword substrings', () => {
    const cases = [
      ['tablet', 'medicine'],
      ['nutrition', 'diet'],
      ['walking', 'activity'],
      ['blood test', 'tests'],
      ['stretching', 'exercises'],
      ['asana', 'yoga'],
    ] as const;

    for (const [note, category] of cases) {
      expect(matchQuestionTemplates(note).map((template) => template.category))
        .toContain(category);
    }

    expect(
      matchQuestionTemplates('The result was great.').map((item) => item.category),
    ).toContain('tests');
    expect(matchQuestionTemplates('A great day')).toEqual([]);
  });

  it('matches case-insensitively and creates a pending question with its assignment', () => {
    expect(matchQuestionTemplates('MEDICATION and YOGA').map((item) => item.category))
      .toEqual(['medicine', 'yoga']);

    const question = toQuestion('Ask about the report', 'tests', 'appointment-1', 'tests');
    expect(question).toMatchObject({
      text: 'Ask about the report',
      category: 'tests',
      appointmentId: 'appointment-1',
      templateKey: 'tests',
      priority: 'normal',
      asked: false,
    });
    expect(question.id).toBeTruthy();
    expect(question.createdAt).toBeTruthy();
  });
});
