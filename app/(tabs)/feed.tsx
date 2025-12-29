import { ThemedView } from "@/components/ThemedView";
import { useApp } from "@/context/AppContext";
import { getTokenInstances, TokenInstance } from "@/utils/games";
import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, FlatList, Image, Linking, SafeAreaView, StyleSheet, TouchableOpacity, useWindowDimensions, View } from "react-native";
import { Ionicons } from '@expo/vector-icons';
import { ThemedText } from "@/components/ThemedText";
import { useColorScheme } from "@/hooks/useColorScheme";
import { Colors } from "@/constants/Colors";

export default function Feed(): JSX.Element {
  const { tokens, setTokens } = useApp();
  const [fetched, setFetched] = useState(false);
  const [loading, setLoading] = useState(false);
  const { width } = useWindowDimensions();
  const colorScheme = useColorScheme();

  useEffect(() => {
    if (!fetched) {
      fetchTokens();
      setFetched(true);
    }
    
    return () => {};
  }, [tokens, setTokens]);

  const keyExtractor = useCallback((item: TokenInstance) => item.id, []);

  const renderItem = useCallback(({ item }: { item: TokenInstance }) => {
    if (!item.metadata) {
      return null;
    }

    return (
      <View style={styles.itemContainer}>
        <TouchableOpacity onPress={() => Linking.openURL(`https://opensea.io/assets/base/0x278b4d0507fafed285b2061bbf46787fbd5438ce/${item.id}`)}>
          <Image
            source={{ uri: item.metadata.image.replace('ipfs://', 'https://ipfs.io/ipfs/') }}
            style={[styles.image, { width: width }]}
            resizeMode="contain"
          />
        </TouchableOpacity>
      </View>
    );
  }, [width]);

  const fetchTokens = useCallback(() => {
    setLoading(true);

    getTokenInstances().then((response) => {
      setTokens(response.items);
    }).finally(() => {
      setLoading(false);
    });
  }, [setTokens]);

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.contentContainer}>
          <View style={styles.header}>
            <TouchableOpacity onPress={fetchTokens}>
              <Ionicons name="refresh" size={24} color={Colors[colorScheme ?? 'light'].text} />
            </TouchableOpacity>
            <TouchableOpacity 
              onPress={() => Linking.openURL('https://opensea.io/collection/prism-word-search-game')}
            >
              <ThemedText style={styles.title}>Community NFTs</ThemedText>
            </TouchableOpacity>
          </View>
          <View style={styles.contentContainer}>
            {loading ? (
              <ActivityIndicator size="large" color={Colors[colorScheme ?? 'light'].text} />
            ) : (
              <FlatList
                data={tokens}
                keyExtractor={keyExtractor}
                renderItem={renderItem}
              />
            )}
          </View>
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
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    textDecorationLine: 'underline',
  },
  contentContainer: {
    padding: 20,
    gap: 24,
    flex: 1,
  },
  itemContainer: {
    alignItems: 'center',
    marginBottom: 16,
  },
  image: {
    aspectRatio: 1,
    height: undefined,
  },
});