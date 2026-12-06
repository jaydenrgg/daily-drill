import { fireEvent, render, screen } from '@testing-library/react-native';

import OnboardingScreen from '@/app/onboarding';

const mockReplace = jest.fn();
const mockSaveProfile = jest.fn();

jest.mock('expo-router', () => ({ useRouter: () => ({ replace: mockReplace }) }));
jest.mock('@/lib/supabase', () => ({ accountsEnabled: false }));
jest.mock('@/state/AppDataContext', () => ({
  useAppData: () => ({ saveProfile: mockSaveProfile }),
}));
jest.mock('react-native-safe-area-context', () => {
  const { View } = jest.requireActual('react-native');
  return { SafeAreaView: View };
});

beforeEach(() => jest.clearAllMocks());

describe('Onboarding', () => {
  it('saves the profile and goes to Today when accounts are off', async () => {
    await render(<OnboardingScreen />);
    await fireEvent.changeText(screen.getByTestId('name-input'), '  Jayden ');
    await fireEvent.press(screen.getByTestId('choice-quant'));
    await fireEvent.press(screen.getByTestId('choice-advanced'));
    await fireEvent.press(screen.getByTestId('onboarding-continue'));

    expect(mockSaveProfile).toHaveBeenCalledWith({
      name: 'Jayden',
      goal: 'quant',
      level: 'advanced',
    });
    expect(mockReplace).toHaveBeenCalledWith('/');
  });

  it('asks for the missing answers instead of continuing', async () => {
    await render(<OnboardingScreen />);
    await fireEvent.press(screen.getByTestId('onboarding-continue'));
    expect(screen.getByText('Enter your name.')).toBeTruthy();
    expect(mockSaveProfile).not.toHaveBeenCalled();
  });
});
