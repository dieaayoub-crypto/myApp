export interface AdhanOption {
  id: string;
  label: string;
  source: string;
  url: string;
}

export const adhanOptions: AdhanOption[] = [
  {
    id: 'makkah-1',
    label: 'أذان مكة',
    source: 'AlAdhan',
    url: 'https://cdn.aladhan.com/audio/adhans/a1.mp3',
  },
  {
    id: 'turkey-mustafa',
    label: 'أذان تركي - حافظ مصطفى أوزجان',
    source: 'AlAdhan',
    url: 'https://cdn.aladhan.com/audio/adhans/a2.mp3',
  },
  {
    id: 'mishary-dubai',
    label: 'أذان مشاري - دبي',
    source: 'AlAdhan',
    url: 'https://cdn.aladhan.com/audio/adhans/a4.mp3',
  },
  {
    id: 'mishary-2',
    label: 'أذان مشاري - نسخة أخرى',
    source: 'AlAdhan',
    url: 'https://cdn.aladhan.com/audio/adhans/a7.mp3',
  },
  {
    id: 'mansour-zahrani',
    label: 'أذان منصور الزهراني',
    source: 'AlAdhan',
    url: 'https://cdn.aladhan.com/audio/adhans/a11-mansour-al-zahrani.mp3',
  },
];
