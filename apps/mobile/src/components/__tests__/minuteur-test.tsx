import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { useState } from 'react';
import { Vibration } from 'react-native';
import { Minuteur } from '@/components/minuteur';
import type { EtatMinuteur } from '@/lib/partie';

function MinuteurDeTest() {
  const [etat, setEtat] = useState<EtatMinuteur>({ restant: 120, finLe: null });
  return <Minuteur etat={etat} changer={setEtat} dureeFiche={45} />;
}

const avancer = (ms: number) =>
  act(async () => {
    jest.advanceTimersByTime(ms);
  });

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

describe('<Minuteur />', () => {
  it('décompte, se met en pause et reprend là où il en était', async () => {
    await render(<MinuteurDeTest />);
    await fireEvent.press(screen.getByText('Démarrer'));
    await avancer(30_000);
    expect(screen.getByText('1:30')).toBeTruthy();

    await fireEvent.press(screen.getByText('Pause'));
    await avancer(60_000);
    expect(screen.getByText('1:30')).toBeTruthy();

    await fireEvent.press(screen.getByText('Démarrer'));
    await avancer(10_000);
    expect(screen.getByText('1:20')).toBeTruthy();
  });

  it('prévient et vibre une seule fois à la fin', async () => {
    const vibrer = jest.spyOn(Vibration, 'vibrate').mockImplementation(() => {});
    await render(<MinuteurDeTest />);
    await fireEvent.press(screen.getByText('Démarrer'));
    await avancer(121_000);
    await avancer(5_000);
    expect(screen.getByText('C’est fini !')).toBeTruthy();
    expect(vibrer).toHaveBeenCalledTimes(1);
  });
});
