import { fireEvent, render, screen } from '@testing-library/react-native';
import { CarteRegions } from '@/components/carte-regions';

describe('<CarteRegions />', () => {
  it('dessine les 13 régions de métropole et invite à en choisir une', async () => {
    await render(<CarteRegions choisie={undefined} choisir={jest.fn()} />);
    expect(screen.getByLabelText('Bretagne')).toBeTruthy();
    expect(screen.getByLabelText('Corse')).toBeTruthy();
    expect(screen.getByText('Touche une région sur la carte')).toBeTruthy();
  });

  it('choisit la région touchée', async () => {
    const choisir = jest.fn();
    await render(<CarteRegions choisie={undefined} choisir={choisir} />);
    await fireEvent.press(screen.getByLabelText('Occitanie'));
    expect(choisir).toHaveBeenCalledWith('Occitanie');
  });

  it('propose l’outre-mer, absent de la carte', async () => {
    const choisir = jest.fn();
    await render(<CarteRegions choisie={undefined} choisir={choisir} />);
    await fireEvent.press(screen.getByText('Outre-mer'));
    expect(choisir).toHaveBeenCalledWith('Outre-mer');
  });

  it('affiche le nom de la région choisie', async () => {
    await render(<CarteRegions choisie="Bretagne" choisir={jest.fn()} />);
    expect(screen.getByText('Bretagne')).toBeTruthy();
  });
});
