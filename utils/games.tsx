import { Grid } from "./puzzle";

export type Game = {
  theme: string;
  grid: Grid;
  wordColors: Record<string, string>;
  time: string;
  date: string;
  id?: string;
}

export const getGames = async (address: `0x${string}`): Promise<Game[]> => {
  const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/prism-games?address=${address}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.EXPO_PUBLIC_API_KEY || '',
    },
  });

  return await response.json();
}

export const getGameImage = async (id: string): Promise<string> => {
  const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/prism-games/image/${id}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.EXPO_PUBLIC_API_KEY || '',
    },
  });

  return await response.json();
}

export const createGame = async (
  address: `0x${string}`,
  theme: string,
  grid: Grid,
  wordColors: Record<string, string>,
  time: string,
  date: string
): Promise<Game> => {
  const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/prism-games`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.EXPO_PUBLIC_API_KEY || '',
    },
    body: JSON.stringify({
      address,
      theme,
      grid,
      wordColors,
      time,
      date,
    }),
  });

  if (!response.ok) {
    throw new Error('Could not create game');
  }

  return await response.json();
}

export const deleteGame = async (theme: string, address: `0x${string}`): Promise<void> => {
  const response = await fetch(`${process.env.EXPO_PUBLIC_API_URL}/prism-games/delete`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': process.env.EXPO_PUBLIC_API_KEY || '',
    },
    body: JSON.stringify({
      theme,
      address,
    }),
  });

  if (!response.ok) {
    throw new Error('Could not delete game');
  }

  return await response.json();
}

interface Attribute {
  display_type: string;
  trait_type: string;
  value: string;
}

interface Token {
  address: string;
  circulating_market_cap: null;
  decimals: null;
  exchange_rate: null;
  holders: string;
  icon_url: null;
  name: string;
  symbol: string;
  total_supply: null;
  type: "ERC-721";
  volume_24h: null;
}

interface Implementation {
  address: string;
  name: string;
}

interface Owner {
  ens_domain_name: null;
  hash: string;
  implementations: Implementation[];
  is_contract: boolean;
  is_scam: boolean;
  is_verified: boolean;
  metadata: null;
  name: null;
  private_tags: never[];
  proxy_type: "eip1967";
  public_tags: never[];
  watchlist_names: never[];
}

interface Metadata {
  attributes: Attribute[];
  description: string;
  image: string;
  name: string;
}

export interface TokenInstance {
  animation_url: null;
  external_app_url: null;
  id: string;
  image_url: string;
  is_unique: boolean;
  media_type: null;
  media_url: string;
  metadata: Metadata;
  owner: Owner;
  thumbnails: null;
  token: Token;
}

interface ApiResponse {
  items: TokenInstance[];
}

export const getTokenInstances = async (): Promise<ApiResponse> => {
  const url = `https://base.blockscout.com/api/v2/tokens/${process.env.EXPO_PUBLIC_CONTRACT_ADDRESS}/instances`;

  try {
      const response = await fetch(url, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          }
      });

      if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data;
  } catch (error) {
      throw error;
  }
}