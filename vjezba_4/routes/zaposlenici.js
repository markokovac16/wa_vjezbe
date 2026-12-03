import express from 'express';
import fs from 'fs/promises';
const router = express.Router();

router.get('/', async (req, res) => {
  const sortiraj_po_godinama = req.query.sortiraj_po_godinama;
  const pozicija = req.query.pozicija;
  const godine_staža_min = req.query.godine_staža_min;
  const godine_staža_max = req.query.godine_staža_max;

  if (godine_staža_min && isNaN(godine_staža_min)) {
    return res.status(400).json({ message: 'godine_staža_min mora biti broj.' });
  }

  if (godine_staža_max && isNaN(godine_staža_max)) {
    return res.status(400).json({ message: 'godine_staža_max mora biti broj.' });
  }

  if (sortiraj_po_godinama && sortiraj_po_godinama !== 'uzlazno' && sortiraj_po_godinama !== 'silazno') {
    return res.status(400).json({ message: 'sortiraj_po_godinama mora biti uzlazno ili silazno.' });
  }

  try {
    const data = await fs.readFile('data/zaposlenici.json', 'utf8');
    let zaposlenici = JSON.parse(data);

    if (pozicija) {
      zaposlenici = zaposlenici.filter((zaposlenik) => zaposlenik.pozicija === pozicija);
    }

    if (godine_staža_min) {
      zaposlenici = zaposlenici.filter((zaposlenik) => zaposlenik.godine_staža >= Number(godine_staža_min));
    }

    if (godine_staža_max) {
      zaposlenici = zaposlenici.filter((zaposlenik) => zaposlenik.godine_staža <= Number(godine_staža_max));
    }

    if (sortiraj_po_godinama === 'uzlazno') {
      zaposlenici.sort((a, b) => a.godine_staža - b.godine_staža);
    } else if (sortiraj_po_godinama === 'silazno') {
      zaposlenici.sort((a, b) => b.godine_staža - a.godine_staža);
    }

    if (zaposlenici.length === 0) {
      return res.status(404).json({ message: 'Nisu pronađeni zaposlenici.' });
    }

    res.status(200).json(zaposlenici);
  } catch (error) {
    console.error('Greška prilikom čitanja datoteke:', error);
    res.status(500).json({ message: 'Greška prilikom čitanja datoteke.' });
  }
});

router.get('/:id', async (req, res) => {
  const id_zaposlenika = req.params.id;

  if (isNaN(id_zaposlenika)) {
    return res.status(400).json({ message: 'ID zaposlenika mora biti broj.' });
  }

  try {
    const data = await fs.readFile('data/zaposlenici.json', 'utf8');
    const zaposlenici = JSON.parse(data);
    const zaposlenik = zaposlenici.find((zaposlenik) => zaposlenik.id == id_zaposlenika);

    if (!zaposlenik) {
      return res.status(404).json({ message: 'Zaposlenik nije pronađen.' });
    }

    res.status(200).json(zaposlenik);
  } catch (error) {
    console.error('Greška prilikom čitanja datoteke:', error);
    res.status(500).json({ message: 'Greška prilikom čitanja datoteke.' });
  }
});

router.post('/', async (req, res) => {
  const novi_zaposlenik = req.body;

  if (!novi_zaposlenik || Object.keys(novi_zaposlenik).length === 0) {
    return res.status(400).json({ message: 'Niste poslali podatke.' });
  }

  const { ime, prezime, godine_staža, pozicija } = novi_zaposlenik;

  if (ime === undefined || prezime === undefined || godine_staža === undefined || pozicija === undefined) {
    return res.status(400).json({ message: 'Niste poslali sve potrebne podatke.' });
  }

  if (typeof ime !== 'string' || typeof prezime !== 'string' || typeof pozicija !== 'string') {
    return res.status(400).json({ message: 'Ime, prezime i pozicija moraju biti stringovi.' });
  }

  if (typeof godine_staža !== 'number' || godine_staža < 0) {
    return res.status(400).json({ message: 'Godine staža moraju biti pozitivan broj.' });
  }

  try {
    const data = await fs.readFile('data/zaposlenici.json', 'utf8');
    const zaposlenici = JSON.parse(data);

    let novi_id = 1;
    if (zaposlenici.length > 0) {
      novi_id = zaposlenici[zaposlenici.length - 1].id + 1;
    }

    const zaposlenik = { id: novi_id, ime, prezime, godine_staža, pozicija };
    zaposlenici.push(zaposlenik);

    await fs.writeFile('data/zaposlenici.json', JSON.stringify(zaposlenici, null, 2));
    res.status(201).json(zaposlenik);
  } catch (error) {
    console.error('Greška prilikom pohrane u datoteku:', error);
    res.status(500).json({ message: 'Greška prilikom pohrane u datoteku.' });
  }
});

export default router;
