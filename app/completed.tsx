import React, { useEffect, useState } from 'react';
import { StyleSheet, View, TouchableOpacity, Text, ScrollView, Platform } from 'react-native';
import { ThemedView } from '@/components/ThemedView';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { generateImage } from '@/utils/generateImage';
import { useAccount, useWriteContract } from 'wagmi';
import { base } from 'wagmi/chains';
import { abi } from '@/constants/abi';
import { Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { useApp } from '@/context/AppContext';
import { Grid } from '@/utils/puzzle';
import { Colors } from '@/constants/Colors';
import { useColorScheme } from '@/hooks/useColorScheme';
import { Ionicons } from '@expo/vector-icons';

const findWordCoordinates = (word: string, grid: Grid): [number, number][] => {
  const directions = [
    [0, 1],   // right
    [1, 0],   // down
    [1, 1],   // diagonal down-right
    [-1, 1],  // diagonal up-right
    [0, -1],  // left
    [-1, 0],  // up
    [-1, -1], // diagonal up-left
    [1, -1]   // diagonal down-left
  ];

  const H = grid.length;
  const W = grid[0].length;

  for (let i = 0; i < H; i++) {
    for (let j = 0; j < W; j++) {
      if (grid[i][j] === word[0]) {
        for (const [di, dj] of directions) {
          const coordinates: [number, number][] = [];
          let found = true;
          
          for (let k = 0; k < word.length; k++) {
            const ni = i + di * k;
            const nj = j + dj * k;
            
            if (ni < 0 || ni >= H || nj < 0 || nj >= W || grid[ni][nj] !== word[k]) {
              found = false;
              break;
            }
            coordinates.push([ni, nj]);
          }
          
          if (found) return coordinates;
        }
      }
    }
  }
  return [];
};

export default function Completed() {
  const { completedGame } = useApp();
  const colorScheme = useColorScheme();
  const router = useRouter();
  const { address } = useAccount();
  const { writeContract } = useWriteContract();
  const insets = useSafeAreaInsets();
  const [highlightedCells, setHighlightedCells] = useState<Record<string, { word: string; color: string }>>({});

  useEffect(() => {
    if (completedGame) {
      const newHighlightedCells: Record<string, { word: string; color: string }> = {};
      
      Object.entries(completedGame.wordColors).forEach(([word, color]) => {
        const coordinates = findWordCoordinates(word, completedGame.grid);
        coordinates.forEach(([i, j]) => {
          newHighlightedCells[`${i}-${j}`] = { word, color };
        });
      });
      
      setHighlightedCells(newHighlightedCells);
    }
  }, [completedGame]);

  const share = async () => {
    if (!address) {
      Alert.alert('Connect Wallet', 'Click the wallet icon at the top right to connect your wallet');
      return;
    }

    if (!completedGame) {
      Alert.alert('Error', 'No game found to share');
      return;
    }

    Alert.alert(
      "Share Puzzle",
      "Click continue to complete the transaction to mint your game onchain.",
      [
        {
          text: "Continue",
          onPress: async () => {
            try {
              const { hash } = await generateImage(completedGame.grid, completedGame.wordColors, completedGame.theme, completedGame.time);
              writeContract({
                abi,
                chain: base,
                address: process.env.EXPO_PUBLIC_CONTRACT_ADDRESS as `0x${string}`,
                functionName: 'mint',
                args: [`https://ipfs.io/ipfs/${hash}`],
                value: BigInt(0.001 * 1e18)
              });
            } catch (error) {
              Alert.alert('Error', 'Failed to share puzzle, try again.');
            }
          }
        },
        { text: "Cancel", style: "cancel" }
      ]
    );
  };

  if (!completedGame) {
    return null;
  }

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.puzzleHeader}>
        <TouchableOpacity onPress={() => router.push('/(tabs)')}>
          <Ionicons name="refresh" size={24} color={Colors[colorScheme ?? 'light'].text} />
        </TouchableOpacity>
        <Text style={styles.themeTitle}>{completedGame.theme}</Text>
        <Text style={styles.timer}>{completedGame.time}</Text>
      </View>

      <View style={styles.puzzleContainer}>
        {completedGame.grid.map((row, i) => (
          <View key={i} style={styles.row}>
            {row.map((letter, j) => {
              const highlight = highlightedCells[`${i}-${j}`];
              return (
                <View key={`${i}-${j}`} style={[
                  styles.cell,
                  highlight && {
                    backgroundColor: highlight.color,
                    opacity: 0.3
                  }
                ]}>
                  <Text style={styles.letter}>{letter}</Text>
                </View>
              );
            })}
          </View>
        ))}
      </View>

      <ScrollView>
        <View style={styles.wordsToFind}>
          {Object.entries(completedGame.wordColors).map(([word, color], index) => (
            <View key={index} style={[
              styles.wordChip,
              { backgroundColor: color }
            ]}>
              <Text style={styles.wordChipText}>{word}</Text>
            </View>
          ))}
        </View>

        {address && <View style={styles.footer}>
          <TouchableOpacity style={styles.footerButton} onPress={share}>
            <Ionicons name="share-outline" size={24} color={Colors[colorScheme ?? 'light'].text} />
            <Text style={styles.buttonText}>Share</Text>
          </TouchableOpacity>
        </View>}
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  puzzleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginTop: Platform.OS == 'ios' ? -40 : -20
  },
  themeTitle: {
    fontSize: 24,
    fontWeight: '500',
    textAlign: 'center',
    marginVertical: 8,
  },
  timer: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'right',
    marginRight: 4,
    fontFamily: 'monospace',
  },
  puzzleContainer: {
    padding: 16,
    alignItems: 'center',
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    width: 32,
    height: 32,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#eee',
  },
  letter: {
    fontSize: 16,
    fontWeight: '500',
  },
  wordsToFind: {
    padding: 8,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    width: "100%",
    alignSelf: 'center',
    justifyContent: 'center',
  },
  wordChip: {
    padding: 8,
    borderRadius: 16,
  },
  wordChipText: {
    color: '#fff',
    fontWeight: '500',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 4,
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#eee',
    padding: 12,
    borderRadius: 8,
    marginVertical: 8,
    gap: 8,
    minWidth: 120,
    justifyContent: 'center',
  },
  buttonText: {
    color: '#000',
    fontWeight: '500',
    fontSize: 16,
  },
});