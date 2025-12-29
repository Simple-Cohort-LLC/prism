import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { deleteGame, Game, getGames } from "@/utils/games";
import React, { useCallback, useState } from "react";
import { StyleSheet, View, SafeAreaView, FlatList, TouchableOpacity, Alert } from "react-native";
import { useAccount } from "wagmi";
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from "@expo/vector-icons";
import { useApp } from "@/context/AppContext";
import { Colors } from "@/constants/Colors";
import { useColorScheme } from "@/hooks/useColorScheme";

const GameItem = React.memo(({ item, onDelete, onPress }: { 
  item: Game; 
  onDelete: (theme: string) => void;
  onPress: () => void;
}) => (
  <TouchableOpacity onPress={onPress} style={styles.gameItem}>
    <ThemedView style={styles.gameHeader}>
      <View style={styles.gameHeaderLeft}>
        <ThemedText style={styles.gameTheme}>{item.theme}</ThemedText>
        <ThemedText style={styles.gameTime}>{item.time}</ThemedText>
      </View>
      <TouchableOpacity 
        onPress={() => onDelete(item.theme)}
        hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
        <Ionicons name="trash-outline" size={20} color="#666" />
      </TouchableOpacity>
    </ThemedView>
    <ThemedText style={styles.gameWords} numberOfLines={2}>
      {Object.keys(item.wordColors).join(', ')}
    </ThemedText>
  </TouchableOpacity>
));

const EmptyState = () => (
  <View style={styles.section}>
    <ThemedText style={styles.subtitle}>Connect Wallet</ThemedText>
    <ThemedText style={styles.paragraph}>
      A connected crypto wallet enables you to view your completed games, 
      mint your games to the Base blockchain and soon be able to challenge 
      your friends to complete your theme faster than you.
    </ThemedText>
    <ThemedText style={styles.paragraph}>
      To get started, click the wallet icon in the top right to create or 
      connect your wallet.
    </ThemedText>
  </View>
);

export default function Profile(): JSX.Element {
  const { address } = useAccount();
  const colorScheme = useColorScheme();
  const { setCompletedGame } = useApp();
  const router = useRouter();
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(false);

  const fetchGames = useCallback(async () => {
    setLoading(true);

    if (address) {
      const fetchedGames = await getGames(address);
      setGames(fetchedGames);
      setLoading(false);
    } else {
      setGames([]);
      setLoading(false);
    }
  }, [address]);

  const handleDelete = useCallback((theme: string) => {
    Alert.alert(
      'Delete Game',
      'Are you sure you want to delete this game?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete',
          onPress: async () => {
            await deleteGame(theme, address!);
            fetchGames();
          }
        }
      ]
    );
  }, [address, fetchGames]);

  const handleGamePress = useCallback((game: Game) => {
    setCompletedGame(game);

    router.push('completed');
  }, []);

  const renderItem = useCallback(({ item }: { item: Game }) => (
    <GameItem 
      item={item} 
      onDelete={handleDelete}
      onPress={() => handleGamePress(item)}
    />
  ), [handleDelete, handleGamePress]);

  useFocusEffect(useCallback(() => { fetchGames(); }, [fetchGames]));

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.contentContainer}>
          <View style={styles.header}>
            <Ionicons name="game-controller" size={24} color={Colors[colorScheme ?? 'light'].text} />
            <ThemedText style={styles.title}>Your Games</ThemedText>
          </View>
          {address ? (
            <View style={styles.section}>
              {games.length > 0 ? (
                <FlatList
                  data={games}
                  renderItem={renderItem}
                  keyExtractor={(_, index) => index.toString()}
                  style={styles.gamesList}
                  removeClippedSubviews={true}
                  maxToRenderPerBatch={10}
                  windowSize={5}
                  getItemLayout={(data, index) => ({
                    length: 97,
                    offset: 97 * index,
                    index,
                  })}
                />
              ) : (
                <ThemedText style={styles.paragraph}>
                  {loading ? 'Loading games...' : 'Complete games to see them here.'}
                </ThemedText>
              )}
            </View>
          ) : (
            <EmptyState />
          )}
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  safeArea: {
    flex: 1,
  },
  contentContainer: {
    padding: 20,
    gap: 24,
    flex: 1,
  },
  section: {
    gap: 12,
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  subtitle: {
    fontSize: 22,
    fontWeight: '600',
    marginBottom: 4,
  },
  paragraph: {
    fontSize: 16,
    lineHeight: 24,
  },
  gamesList: {
    flex: 1,
  },
  gameItem: {
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
    height: 97,
  },
  gameHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  gameTheme: {
    fontSize: 16,
    fontWeight: '600',
  },
  gameTime: {
    fontSize: 14,
  },
  gameWords: {
    fontSize: 14,
  },
  gameHeaderLeft: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginRight: 16,
  }
});