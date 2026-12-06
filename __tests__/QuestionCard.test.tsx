import { fireEvent, render, screen } from '@testing-library/react-native';

import { QuestionCard } from '@/components/QuestionCard';
import type { Question } from '@/lib/types';

jest.mock('expo-haptics', () => ({
  notificationAsync: jest.fn(() => Promise.resolve()),
  NotificationFeedbackType: { Success: 'success', Error: 'error' },
}));

const question: Question = {
  id: 'q1',
  track: 'finance',
  difficulty: 1,
  prompt: 'What is the P/E of a $50 stock with $2.50 EPS?',
  answer: 20,
  explanation: '50 / 2.5 = 20.',
};

describe('QuestionCard', () => {
  it('shows feedback and reports a correct answer', async () => {
    const onDone = jest.fn();
    await render(<QuestionCard question={question} onDone={onDone} />);

    await fireEvent.changeText(screen.getByTestId('answer-input'), '20');
    await fireEvent.press(screen.getByText('Submit'));

    expect(screen.getByText('Correct')).toBeTruthy();
    expect(screen.getByText('50 / 2.5 = 20.')).toBeTruthy();

    await fireEvent.press(screen.getByText('Next'));
    expect(onDone).toHaveBeenCalledWith(true, expect.any(Number));
  });

  it('reveals the answer when wrong', async () => {
    await render(<QuestionCard question={question} onDone={jest.fn()} />);
    await fireEvent.changeText(screen.getByTestId('answer-input'), '25');
    await fireEvent.press(screen.getByText('Submit'));
    expect(screen.getByText('Answer: 20')).toBeTruthy();
  });

  it('moves straight on in sprint mode', async () => {
    const onDone = jest.fn();
    await render(<QuestionCard question={question} instant onDone={onDone} />);
    await fireEvent.changeText(screen.getByTestId('answer-input'), '20');
    await fireEvent.press(screen.getByText('Submit'));
    expect(onDone).toHaveBeenCalledWith(true, expect.any(Number));
    expect(screen.queryByText('Next')).toBeNull();
  });
});
