export interface ApiReciterMoshaf {
  id: number;
  name: string;
  server: string;
  surah_total: number;
  moshaf_type: number;
  surah_list: string;
}

export interface ApiReciter {
  id: number;
  name: string;
  letter: string;
  date?: string;
  moshaf: ApiReciterMoshaf[];
}

export interface ReciterSummary {
  id: number;
  name: string;
  letter: string;
  moshafName: string;
  surahTotal: number;
  availableSurahIds: number[];
  server: string;
}

export interface ReciterMoshaf {
  id: number;
  name: string;
  server: string;
  surahTotal: number;
  surahIds: number[];
}

export interface ReciterDetail {
  id: number;
  name: string;
  letter: string;
  date?: string;
  moshafs: ReciterMoshaf[];
}

export interface SurahOption {
  id: number;
  name: string;
}
