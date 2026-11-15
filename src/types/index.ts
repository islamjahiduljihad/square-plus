export interface Channel {
  id: string;
  name: string;
  tvgId?: string;
  logo?: string | null;
  category: string;
  userAgent?: string | null;
  url: string;
}

export interface Playlist {
  id: string;
  name: string;
  sourceUrl: string;
  type: 'url' | 'file' | 'xtream';
  channels: Channel[];
  categories: string[];
  totalCount: number;
  updatedAt: string;
}

export type RootStackParamList = {
  Splash: undefined;
  Main: undefined;
  Player: { channel: Channel };
  AddPlaylist: undefined;
  Search: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  LiveTV: undefined;
  Playlists: undefined;
  Favorites: undefined;
  Settings: undefined;
};
