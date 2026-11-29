
export const CITIES = [
  { name: 'Vilnius', locative: 'vilniuje', domoplius: 'vilnius' },
  { name: 'Kaunas', locative: 'kaune', domoplius: 'kaunas' },
  { name: 'Klaipėda', locative: 'klaipedoje', domoplius: 'klaipeda' },
  { name: 'Šiauliai', locative: 'siauliuose', domoplius: 'siauliai' },
  { name: 'Panevėžys', locative: 'panevezyje', domoplius: 'panevezys' },
  { name: 'Alytus', locative: 'alytuje', domoplius: 'alytus' },
  { name: 'Marijampolė', locative: 'marijampoleje', domoplius: 'marijampole' }
];

export function findCity(name) {
  return CITIES.find((city) => city.name === name) || null;
}