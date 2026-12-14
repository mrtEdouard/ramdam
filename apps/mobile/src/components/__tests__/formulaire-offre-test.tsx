import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { FormulaireOffre } from '@/components/formulaire-offre';

// Le formulaire lit la session (pour envoyer les photos) : une session de test suffit.
jest.mock('@/session/session-context', () => ({
  useSession: () => ({ session: { jeton: 'jeton-test' } }),
}));
// Pas d'appel réseau pendant les tests : aucune commune proposée.
jest.mock('@/lib/communes', () => ({ chercherCommunes: jest.fn().mockResolvedValue([]) }));

async function remplir() {
  await fireEvent.changeText(
    screen.getByPlaceholderText('Animateur·rice séjour montagne'),
    'Animateur séjour lac',
  );
  await fireEvent.changeText(
    screen.getByPlaceholderText('Centre de vacances Les Chamois'),
    'Les Mouettes',
  );
  await fireEvent.press(screen.getByText('Séjour'));
  await fireEvent.press(screen.getByLabelText('Bretagne'));
  await fireEvent.changeText(screen.getByPlaceholderText('Une ville en Bretagne'), 'Saint-Malo');
  await fireEvent.changeText(screen.getByPlaceholderText('05/07/2027'), '5/7/2099');
  await fireEvent.changeText(screen.getByPlaceholderText('26/07/2027'), '26/07/2099');
  await fireEvent.changeText(
    screen.getByPlaceholderText('Public, missions, rythme, hébergement, rémunération…'),
    'Séjour de trois semaines au bord de la mer avec des 8-12 ans.',
  );
  await fireEvent.changeText(
    screen.getByPlaceholderText('recrutement@structure.fr ou https://…'),
    'contact@mouettes.fr',
  );
}

describe('<FormulaireOffre />', () => {
  it('refuse un formulaire vide et dit quoi corriger, sans rien envoyer', async () => {
    const enregistrer = jest.fn();
    await render(<FormulaireOffre enregistrer={enregistrer} termine={jest.fn()} />);

    await fireEvent.press(screen.getByText('Publier l’offre'));

    expect(await screen.findByText('Certains champs sont à corriger.')).toBeTruthy();
    expect(screen.getByText('Donne un intitulé au poste')).toBeTruthy();
    expect(screen.getByText('Choisis une région')).toBeTruthy();
    expect(screen.getByText('Indique la ville')).toBeTruthy();
    expect(enregistrer).not.toHaveBeenCalled();
  });

  it('refuse une fin avant le début (RG-16)', async () => {
    await render(<FormulaireOffre enregistrer={jest.fn()} termine={jest.fn()} />);
    await remplir();
    await fireEvent.changeText(screen.getByPlaceholderText('26/07/2027'), '01/07/2099');

    await fireEvent.press(screen.getByText('Publier l’offre'));

    expect(await screen.findByText('La fin doit être après le début')).toBeTruthy();
  });

  it('envoie une offre complète, dates converties au format de l’API', async () => {
    const enregistrer = jest.fn().mockResolvedValue('id-offre');
    const termine = jest.fn();
    await render(<FormulaireOffre enregistrer={enregistrer} termine={termine} />);
    await remplir();

    await fireEvent.press(screen.getByText('Publier l’offre'));

    await waitFor(() => expect(termine).toHaveBeenCalledWith('id-offre'));
    expect(enregistrer).toHaveBeenCalledWith(
      expect.objectContaining({
        intitule: 'Animateur séjour lac',
        typeStructure: 'SEJOUR',
        region: 'Bretagne',
        ville: 'Saint-Malo',
        dateDebut: '2099-07-05',
        dateFin: '2099-07-26',
        diplomeRequis: null,
        contactExterne: 'contact@mouettes.fr',
      }),
    );
  });
});
