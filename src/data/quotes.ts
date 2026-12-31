export interface Artwork {
  id: string;
  src: string;
  title: string;
  artist: string;
  year: string;
}

export const ARTWORKS: Record<string, Artwork> = {
  athens: {
    id: 'athens',
    src: './art/school-of-athens.jpg',
    title: 'The School of Athens',
    artist: 'Raphael',
    year: '1511',
  },
  vitruvian: {
    id: 'vitruvian',
    src: './art/vitruvian-man.jpg',
    title: 'Vitruvian Man',
    artist: 'Leonardo da Vinci',
    year: '1490',
  },
  monalisa: {
    id: 'monalisa',
    src: './art/mona-lisa.jpg',
    title: 'Mona Lisa',
    artist: 'Leonardo da Vinci',
    year: '1503',
  },
  adam: {
    id: 'adam',
    src: './art/creation-of-adam.jpg',
    title: 'The Creation of Adam',
    artist: 'Michelangelo',
    year: '1512',
  },
  starry: {
    id: 'starry',
    src: './art/starry-night.jpg',
    title: 'The Starry Night',
    artist: 'Vincent van Gogh',
    year: '1889',
  },
  almond: {
    id: 'almond',
    src: './art/almond-blossom.jpg',
    title: 'Almond Blossom',
    artist: 'Vincent van Gogh',
    year: '1890',
  },
  wave: {
    id: 'wave',
    src: './art/great-wave.jpg',
    title: 'The Great Wave off Kanagawa',
    artist: 'Hokusai',
    year: '1831',
  },
  wanderer: {
    id: 'wanderer',
    src: './art/wanderer.jpg',
    title: 'Wanderer above the Sea of Fog',
    artist: 'Caspar David Friedrich',
    year: '1818',
  },
  pearl: {
    id: 'pearl',
    src: './art/pearl-earring.jpg',
    title: 'Girl with a Pearl Earring',
    artist: 'Johannes Vermeer',
    year: '1665',
  },
  sunrise: {
    id: 'sunrise',
    src: './art/impression-sunrise.jpg',
    title: 'Impression, Sunrise',
    artist: 'Claude Monet',
    year: '1872',
  },
  venus: {
    id: 'venus',
    src: './art/birth-of-venus.jpg',
    title: 'The Birth of Venus',
    artist: 'Sandro Botticelli',
    year: '1485',
  },
  nightwatch: {
    id: 'nightwatch',
    src: './art/night-watch.jpg',
    title: 'The Night Watch',
    artist: 'Rembrandt',
    year: '1642',
  },
};

export interface Quote {
  text: string;
  author: string;
  artId: keyof typeof ARTWORKS;
}

export const PHILOSOPHER_QUOTES: Quote[] = [
  { text: 'We are what we repeatedly do.', author: 'Aristotle', artId: 'athens' },
  {
    text: 'Waste no more time arguing what a good person should be. Be one.',
    author: 'Marcus Aurelius',
    artId: 'wanderer',
  },
  {
    text: 'How long are you going to wait before you demand the best for yourself?',
    author: 'Epictetus',
    artId: 'adam',
  },
  {
    text: 'Begin at once to live, and count each separate day as a separate life.',
    author: 'Seneca',
    artId: 'sunrise',
  },
  {
    text: 'A journey of a thousand miles begins with a single step.',
    author: 'Lao Tzu',
    artId: 'wave',
  },
  {
    text: 'You have power over your mind, not outside events.',
    author: 'Marcus Aurelius',
    artId: 'starry',
  },
  {
    text: 'It does not matter how slowly you go as long as you do not stop.',
    author: 'Confucius',
    artId: 'almond',
  },
  {
    text: 'Arise, awake, and stop not till the goal is reached.',
    author: 'Swami Vivekananda',
    artId: 'wanderer',
  },
  {
    text: 'The impediment to action advances action. What stands in the way becomes the way.',
    author: 'Marcus Aurelius',
    artId: 'nightwatch',
  },
  {
    text: 'Luck is what happens when preparation meets opportunity.',
    author: 'Seneca',
    artId: 'vitruvian',
  },
  {
    text: 'Knowing yourself is the beginning of all wisdom.',
    author: 'Aristotle',
    artId: 'monalisa',
  },
  {
    text: 'He who has a why to live can bear almost any how.',
    author: 'Friedrich Nietzsche',
    artId: 'venus',
  },
  {
    text: 'No man is free who is not master of himself.',
    author: 'Epictetus',
    artId: 'pearl',
  },
  {
    text: 'First say to yourself what you would be; then do what you have to do.',
    author: 'Epictetus',
    artId: 'athens',
  },
  { text: 'Well begun is half done.', author: 'Aristotle', artId: 'sunrise' },
  {
    text: 'Do every act of your life as though it were your last.',
    author: 'Marcus Aurelius',
    artId: 'nightwatch',
  },
];

export function getQuoteOfTheDay(dateKey: string): number {
  let hash = 0;
  for (let i = 0; i < dateKey.length; i++) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return hash % PHILOSOPHER_QUOTES.length;
}
