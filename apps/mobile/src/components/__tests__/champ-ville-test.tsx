import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { ChampVille } from '@/components/champ-ville';
import { chercherCommunes } from '@/lib/communes';

// L'API Géo de l'État est remplacée par une réponse fixe : le test ne dépend pas du réseau.
jest.mock('@/lib/communes', () => ({ chercherCommunes: jest.fn() }));
const chercher = jest.mocked(chercherCommunes);

beforeEach(() => {
  jest.useFakeTimers();
  chercher.mockReset();
  chercher.mockResolvedValue([
    { nom: 'Montpellier', codePostal: '34000' },
    { nom: 'Monze', codePostal: '11800' },
  ]);
});
afterEach(() => jest.useRealTimers());

describe('<ChampVille />', () => {
  it('cherche les communes de la région 250 ms après la frappe, pas avant', async () => {
    // Le champ démarre vide, puis on tape « Mon » (la valeur est gardée par le formulaire parent).
    const changer = jest.fn();
    const { rerender } = await render(
      <ChampVille valeur="" changer={changer} region="Occitanie" />,
    );
    await rerender(<ChampVille valeur="Mon" changer={changer} region="Occitanie" />);

    expect(chercher).not.toHaveBeenCalled();
    await act(async () => {
      jest.advanceTimersByTime(250);
    });
    expect(chercher).toHaveBeenCalledWith('Mon', 'Occitanie', expect.any(AbortSignal));
    expect(screen.getByText('Montpellier')).toBeTruthy();
    expect(screen.getByText('34000')).toBeTruthy();
  });

  it('ne cherche rien avant 2 lettres', async () => {
    await render(<ChampVille valeur="M" changer={jest.fn()} region="Occitanie" />);
    await act(async () => {
      jest.advanceTimersByTime(500);
    });
    expect(chercher).not.toHaveBeenCalled();
  });

  it('ne cherche pas la ville déjà enregistrée d’une offre qu’on modifie', async () => {
    await render(<ChampVille valeur="Annecy" changer={jest.fn()} region="Auvergne-Rhône-Alpes" />);
    await act(async () => {
      jest.advanceTimersByTime(500);
    });
    expect(chercher).not.toHaveBeenCalled();
  });

  it('remplit le champ avec la commune choisie', async () => {
    const changer = jest.fn();
    const { rerender } = await render(
      <ChampVille valeur="" changer={changer} region="Occitanie" />,
    );
    await rerender(<ChampVille valeur="Mon" changer={changer} region="Occitanie" />);
    await act(async () => {
      jest.advanceTimersByTime(250);
    });

    await fireEvent.press(screen.getByLabelText('Montpellier, 34000'));
    expect(changer).toHaveBeenCalledWith('Montpellier');
  });

  it('indique la région choisie dans le texte d’exemple', async () => {
    await render(<ChampVille valeur="" changer={jest.fn()} region="Occitanie" />);
    expect(screen.getByPlaceholderText('Une ville en Occitanie')).toBeTruthy();
  });
});
