export interface FihiranaSong {
  id: string;
  numero: number;
  titre: string;
  cle: string;
  lyrics: string;
}

export interface TarikaSong {
  id: string;
  nom_groupe: string;
  titre: string;
  cle: string;
  lyrics: string;
}

export type Song = FihiranaSong | TarikaSong;

export type SongCategory = 'FIHIRANA' | 'TARIKA';

export interface SongSubmission {
  titre: string;
  cle: string;
  lyrics: string;
  nom_groupe?: string;
  category: SongCategory;
}
