// Major architecture awards and their recipients. `winners` rows are [year, recipient, project or note].
// Names matching an architect or building in the hub are linked automatically on /awards.

export const awards = [
  {
    id: 'pritzker', col: 'Country', name: 'Pritzker Architecture Prize', since: 1979, by: 'The Hyatt Foundation', url: 'https://www.pritzkerprize.com/',
    about: 'The profession’s best-known honour, often called its Nobel. Given each year to a living architect or architects for a body of built work. The laureate receives US$100,000 and a bronze medallion.',
    winners: [
      [2026, 'Smiljan Radić Clarke', 'Chile'], [2025, 'Liu Jiakun', 'China'], [2024, 'Riken Yamamoto', 'Japan'], [2023, 'David Chipperfield', 'United Kingdom'],
      [2022, 'Diébédo Francis Kéré', 'Burkina Faso and Germany'], [2021, 'Anne Lacaton and Jean-Philippe Vassal', 'France'], [2020, 'Yvonne Farrell and Shelley McNamara', 'Ireland'],
      [2019, 'Arata Isozaki', 'Japan'], [2018, 'Balkrishna Doshi', 'India'], [2017, 'Rafael Aranda, Carme Pigem and Ramon Vilalta (RCR Arquitectes)', 'Spain'],
      [2016, 'Alejandro Aravena', 'Chile'], [2015, 'Frei Otto', 'Germany'], [2014, 'Shigeru Ban', 'Japan'], [2013, 'Toyo Ito', 'Japan'], [2012, 'Wang Shu', 'China'],
      [2011, 'Eduardo Souto de Moura', 'Portugal'], [2010, 'Kazuyo Sejima and Ryue Nishizawa (SANAA)', 'Japan'], [2009, 'Peter Zumthor', 'Switzerland'],
      [2008, 'Jean Nouvel', 'France'], [2007, 'Richard Rogers', 'United Kingdom'], [2006, 'Paulo Mendes da Rocha', 'Brazil'], [2005, 'Thom Mayne', 'United States'],
      [2004, 'Zaha Hadid', 'United Kingdom'], [2003, 'Jørn Utzon', 'Denmark'], [2002, 'Glenn Murcutt', 'Australia'], [2001, 'Jacques Herzog and Pierre de Meuron (Herzog & de Meuron)', 'Switzerland'],
      [2000, 'Rem Koolhaas', 'Netherlands'], [1999, 'Norman Foster', 'United Kingdom'], [1998, 'Renzo Piano', 'Italy'], [1997, 'Sverre Fehn', 'Norway'],
      [1996, 'Rafael Moneo', 'Spain'], [1995, 'Tadao Ando', 'Japan'], [1994, 'Christian de Portzamparc', 'France'], [1993, 'Fumihiko Maki', 'Japan'],
      [1992, 'Álvaro Siza', 'Portugal'], [1991, 'Robert Venturi', 'United States'], [1990, 'Aldo Rossi', 'Italy'], [1989, 'Frank Gehry', 'United States'],
      [1988, 'Gordon Bunshaft and Oscar Niemeyer', 'United States; Brazil'], [1987, 'Kenzo Tange', 'Japan'], [1986, 'Gottfried Böhm', 'Germany'], [1985, 'Hans Hollein', 'Austria'],
      [1984, 'Richard Meier', 'United States'], [1983, 'I. M. Pei', 'United States'], [1982, 'Kevin Roche', 'United States'], [1981, 'James Stirling', 'United Kingdom'],
      [1980, 'Luis Barragán', 'Mexico'], [1979, 'Philip Johnson', 'United States'],
    ],
  },
  {
    id: 'praemium-imperiale', name: 'Praemium Imperiale (Architecture)', since: 1989, by: 'Japan Art Association', url: 'https://www.praemiumimperiale.org/en/',
    about: 'A lifetime-achievement prize awarded by the Japanese imperial family in five arts that the Nobel Prizes do not cover. Architecture is one of the five categories.',
    winners: [
      [2025, 'Eduardo Souto de Moura'], [2024, 'Shigeru Ban'], [2023, 'Diébédo Francis Kéré'], [2022, 'Kazuyo Sejima and Ryue Nishizawa (SANAA)'], [2021, 'Glenn Murcutt'], [2020, 'Not awarded'],
      [2019, 'Tod Williams and Billie Tsien'], [2018, 'Christian de Portzamparc'], [2017, 'Rafael Moneo'], [2016, 'Paulo Mendes da Rocha'], [2015, 'Dominique Perrault'],
      [2014, 'Steven Holl'], [2013, 'David Chipperfield'], [2012, 'Henning Larsen'], [2011, 'Ricardo Legorreta'], [2010, 'Toyo Ito'], [2009, 'Zaha Hadid'],
      [2008, 'Peter Zumthor'], [2007, 'Jacques Herzog and Pierre de Meuron (Herzog & de Meuron)'], [2006, 'Frei Otto'], [2005, 'Yoshio Taniguchi'], [2004, 'Oscar Niemeyer'],
      [2003, 'Rem Koolhaas'], [2002, 'Norman Foster'], [2001, 'Jean Nouvel'], [2000, 'Richard Rogers'], [1999, 'Fumihiko Maki'], [1998, 'Álvaro Siza'],
      [1997, 'Richard Meier'], [1996, 'Tadao Ando'], [1995, 'Renzo Piano'], [1994, 'Charles Correa'], [1993, 'Kenzo Tange'], [1992, 'Frank Gehry'],
      [1991, 'Gae Aulenti'], [1990, 'James Stirling'], [1989, 'I. M. Pei'],
    ],
  },
  {
    id: 'riba-gold', name: 'RIBA Royal Gold Medal', since: 1848, by: 'Royal Institute of British Architects', url: 'https://www.riba.org/',
    about: 'One of the oldest honours in architecture, approved personally by the British monarch and given for a lifetime’s work to a person or group. Recipients since 2000 are listed.',
    winners: [
      [2026, 'Níall McLaughlin'], [2025, 'Kazuyo Sejima and Ryue Nishizawa (SANAA)'], [2024, 'Lesley Lokko'], [2023, 'Yasmeen Lari'], [2022, 'Balkrishna Doshi'], [2021, 'David Adjaye'],
      [2020, 'Yvonne Farrell and Shelley McNamara (Grafton Architects)'], [2019, 'Nicholas Grimshaw'], [2018, 'Neave Brown'], [2017, 'Paulo Mendes da Rocha'], [2016, 'Zaha Hadid'],
      [2015, 'Sheila O’Donnell and John Tuomey'], [2014, 'Joseph Rykwert'], [2013, 'Peter Zumthor'], [2012, 'Herman Hertzberger'], [2011, 'David Chipperfield'],
      [2010, 'I. M. Pei'], [2009, 'Álvaro Siza'], [2008, 'Edward Cullinan'], [2007, 'Jacques Herzog and Pierre de Meuron (Herzog & de Meuron)'], [2006, 'Toyo Ito'],
      [2005, 'Frei Otto'], [2004, 'Rem Koolhaas'], [2003, 'Rafael Moneo'], [2002, 'Archigram'], [2001, 'Jean Nouvel'], [2000, 'Frank Gehry'],
    ],
  },
  {
    id: 'aia-gold', name: 'AIA Gold Medal', since: 1907, by: 'American Institute of Architects', url: 'https://www.aia.org/',
    about: 'The highest honour of the American profession, for work of lasting influence on the theory and practice of architecture. Recipients from 2000 to 2025 are listed.',
    winners: [
      [2025, 'Deborah Berke'], [2024, 'David Lake and Ted Flato'], [2023, 'Carol Ross Barney'], [2022, 'Angela Brooks and Lawrence Scarpa'], [2021, 'Edward Mazria'], [2020, 'Marlon Blackwell'],
      [2019, 'Richard Rogers'], [2018, 'James Stewart Polshek'], [2017, 'Paul Revere Williams', 'posthumous'], [2016, 'Denise Scott Brown and Robert Venturi'], [2015, 'Moshe Safdie'],
      [2014, 'Julia Morgan', 'posthumous'], [2013, 'Thom Mayne'], [2012, 'Steven Holl'], [2011, 'Fumihiko Maki'], [2010, 'Peter Bohlin'], [2009, 'Glenn Murcutt'],
      [2008, 'Renzo Piano'], [2007, 'Edward Larrabee Barnes', 'posthumous'], [2006, 'Antoine Predock'], [2005, 'Santiago Calatrava'], [2004, 'Samuel Mockbee', 'posthumous'],
      [2003, 'Not awarded'], [2002, 'Tadao Ando'], [2001, 'Michael Graves'], [2000, 'Ricardo Legorreta'],
    ],
  },
  {
    id: 'stirling', col: 'Building', name: 'RIBA Stirling Prize', since: 1996, by: 'Royal Institute of British Architects', url: 'https://www.riba.org/explore/awards/uk-awards/stirling-prize/',
    about: 'Given each year to the building judged to have made the greatest contribution to British architecture. Unlike the medals, it goes to a single building.',
    winners: [
      [2026, 'Mary Duggan Architects with RUFF Architects', 'Lion Green Road, London'], [2025, 'Witherford Watson Mann', 'Appleby Blue Almshouse, London'],
      [2024, 'Grimshaw, Maynard, Equation and AtkinsRéalis', 'The Elizabeth line, London'], [2023, 'Mæ', 'John Morden Centre, London'],
      [2022, 'Níall McLaughlin Architects', 'New Library, Magdalene College, Cambridge'], [2021, 'Grafton Architects', 'Town House, Kingston University'], [2020, 'Not awarded'],
      [2019, 'Mikhail Riches with Cathy Hawley', 'Goldsmith Street, Norwich'], [2018, 'Foster + Partners', 'Bloomberg, London'], [2017, 'dRMM', 'Hastings Pier'],
      [2016, 'Caruso St John', 'Newport Street Gallery, London'], [2015, 'Allford Hall Monaghan Morris', 'Burntwood School, London'], [2014, 'Haworth Tompkins', 'Everyman Theatre, Liverpool'],
      [2013, 'Witherford Watson Mann', 'Astley Castle, Warwickshire'], [2012, 'Stanton Williams', 'Sainsbury Laboratory, Cambridge'], [2011, 'Zaha Hadid Architects', 'Evelyn Grace Academy, London'],
      [2010, 'Zaha Hadid Architects', 'MAXXI, Rome'], [2009, 'Rogers Stirk Harbour + Partners', 'Maggie’s Centre, London'],
      [2008, 'Feilden Clegg Bradley Studios, Alison Brooks Architects and Maccreanor Lavington', 'Accordia housing, Cambridge'], [2007, 'David Chipperfield Architects', 'Museum of Modern Literature, Marbach'],
      [2006, 'Richard Rogers Partnership', 'Barajas Airport Terminal 4, Madrid'], [2005, 'EMBT and RMJM', 'Scottish Parliament, Edinburgh'], [2004, 'Foster + Partners', '30 St Mary Axe, London'],
      [2003, 'Herzog & de Meuron', 'Laban dance centre, London'], [2002, 'Wilkinson Eyre', 'Gateshead Millennium Bridge'], [2001, 'Wilkinson Eyre', 'Magna Science Adventure Centre, Rotherham'],
      [2000, 'Alsop & Störmer', 'Peckham Library, London'], [1999, 'Future Systems', 'Lord’s Media Centre, London'], [1998, 'Foster + Partners', 'American Air Museum, Duxford'],
      [1997, 'Michael Wilford and Partners', 'Music School, Stuttgart'], [1996, 'Hodder Associates', 'Centenary Building, University of Salford'],
    ],
  },
  {
    id: 'eu-mies', col: 'Building', name: 'EU Prize for Contemporary Architecture – Mies van der Rohe Award', since: 1988, by: 'European Commission and Fundació Mies van der Rohe', url: 'https://eumiesawards.com/',
    about: 'Europe’s main building prize, awarded every two years to a recently completed work in Europe. It is administered from the reconstructed Barcelona Pavilion. Winners to 2024 are listed.',
    winners: [
      [2024, 'Gustav Düsing and Max Hacke', 'Study Pavilion, TU Braunschweig'], [2022, 'Grafton Architects', 'Town House, Kingston University'],
      [2019, 'Lacaton & Vassal, Frédéric Druot and Christophe Hutin', 'Transformation of 530 dwellings, Grand Parc, Bordeaux'], [2017, 'NL Architects and XVW architectuur', 'DeFlat Kleiburg, Amsterdam'],
      [2015, 'Barozzi Veiga', 'Philharmonic Hall, Szczecin'], [2013, 'Henning Larsen Architects, Batteríið and Olafur Eliasson', 'Harpa, Reykjavik'], [2011, 'David Chipperfield Architects', 'Neues Museum, Berlin'],
      [2009, 'Snøhetta', 'Oslo Opera House'], [2007, 'Mansilla + Tuñón', 'MUSAC, León'], [2005, 'OMA (Rem Koolhaas)', 'Netherlands Embassy, Berlin'],
      [2003, 'Zaha Hadid Architects', 'Hoenheim-Nord car park and terminus, Strasbourg'], [2001, 'Rafael Moneo', 'Kursaal, San Sebastián'], [1998, 'Peter Zumthor', 'Kunsthaus Bregenz'],
      [1996, 'Dominique Perrault', 'Bibliothèque nationale de France, Paris'], [1994, 'Nicholas Grimshaw & Partners', 'Waterloo International, London'],
      [1992, 'Esteve Bonell and Francesc Rius', 'Olympic basketball arena, Badalona'], [1990, 'Foster Associates', 'Stansted Airport, London'], [1988, 'Álvaro Siza', 'Banco Borges e Irmão, Vila do Conde'],
    ],
  },
];

export const otherAwards = [
  { name: 'Aga Khan Award for Architecture', url: 'https://the.akdn/en/how-we-work/our-agencies/aga-khan-trust-culture/akaa', about: 'Every three years since 1980, for projects that serve societies in which Muslims have a significant presence. Several projects share each cycle. Francis Kéré’s Gando Primary School and Louis Kahn’s National Assembly in Dhaka are past winners.' },
  { name: 'Venice Biennale Golden Lions', url: 'https://www.labiennale.org/en/architecture', about: 'Given at each Architecture Biennale for the best national pavilion, the best participant and for lifetime achievement.' },
  { name: 'UIA Gold Medal', url: 'https://www.uia-architectes.org/', about: 'Awarded every three years by the International Union of Architects for lifetime achievement.' },
  { name: 'World Architecture Festival – World Building of the Year', url: 'https://www.worldarchitecturefestival.com/', about: 'An annual festival where shortlisted architects present live to juries; one project is named World Building of the Year.' },
  { name: 'Driehaus Prize', url: 'https://architecture.nd.edu/', about: 'Awarded annually by the University of Notre Dame for new classical and traditional architecture.' },
];
