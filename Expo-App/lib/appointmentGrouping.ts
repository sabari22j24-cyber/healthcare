import type { Appointment, Question } from '../type';

export function sortAppointmentsSoonestFirst(
  appointments: Appointment[],
): Appointment[] {
  return [...appointments].sort((first, second) =>
    `${first.date}T${first.time}`.localeCompare(
      `${second.date}T${second.time}`,
    ),
  );
}

export function getNextAppointment(
  appointments: Appointment[],
  now: number,
): Appointment | undefined {
  return sortAppointmentsSoonestFirst(appointments).find((appointment) => {
    if (
      appointment.status !== 'scheduled' &&
      appointment.status !== 'rescheduled'
    ) {
      return false;
    }

    const timestamp = new Date(
      `${appointment.date}T${appointment.time}`,
    ).getTime();
    return Number.isFinite(timestamp) && timestamp >= now;
  });
}

export function getQuestionsForAppointment(
  questions: Question[],
  appointmentId: string,
): Question[] {
  return questions.filter((question) => question.appointmentId === appointmentId);
}

export function reassignQuestion(
  question: Question,
  appointmentId: string,
): Question {
  return { ...question, appointmentId };
}
