import {
  useContext,
  createContext,
  useMemo,
  useState,
} from "react";

interface AppContextType {
  completedGame: Game | null;
  setCompletedGame: React.Dispatch<React.SetStateAction<Game | null>>;
  tokens: TokenInstance[];
  setTokens: React.Dispatch<React.SetStateAction<TokenInstance[]>>;
}

const AppContext = createContext<AppContextType | null>(null);

import { ReactNode } from "react";
import { Game, TokenInstance } from "@/utils/games";

export const AppProvider = ({ children }: { children: ReactNode }) => {
  const [completedGame, setCompletedGame] = useState<Game | null>(null);
  const [tokens, setTokens] = useState<TokenInstance[]>([]);

  const value = useMemo(
    () => ({
      completedGame,
      setCompletedGame,
      tokens,
      setTokens,
    }),
    [
      completedGame,
      setCompletedGame,
      tokens,
      setTokens,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
};
