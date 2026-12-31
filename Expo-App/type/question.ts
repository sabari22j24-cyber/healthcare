export type QuestionPriority = 'low' | 'normal' | 'high';

export type Question = {
  id: string;
  text: string;
  answer?: string;
  category?: string;
  createdAt: string;
  appointmentId?: string;
  templateKey?: string;
  priority?: QuestionPriority;
  asked?: boolean;
};
