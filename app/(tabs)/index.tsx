polyfillForWagmi();

import { ThemedView } from '@/components/ThemedView';
import { DIFFICULTIES } from '@/constants/words';
import { abi } from '@/constants/abi';
import { getWords } from '@/utils/ai';
import { createWordSearch, Grid } from '@/utils/puzzle';
import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StyleSheet, View, TextInput, TouchableOpacity, Text, PanResponder, KeyboardAvoidingView, Platform, ScrollView, Alert, Image } from 'react-native';
import * as Linking from "expo-linking";
import * as Device from 'expo-device';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { createConnectorFromWallet, Wallets } from "@mobile-wallet-protocol/wagmi-connectors";
import { useAccount, http, createConfig, useWriteContract } from 'wagmi';
import { base } from "wagmi/chains";
import { generateImage } from '@/utils/generateImage';
import Slider from '@react-native-community/slider';
import { createGame, getGameImage } from '@/utils/games';
import { Ionicons } from '@expo/vector-icons';
import * as Clipboard from 'expo-clipboard';
import BottomSheet, { BottomSheetScrollView } from '@gorhom/bottom-sheet';
 
const PREFIX_URL = Linking.createURL("/");

export const config = createConfig({
  chains: [base],
  connectors: [
    createConnectorFromWallet({
      metadata: {
        appName: "Prism",
        appDeeplinkUrl: PREFIX_URL,
      },
      wallet: Wallets.CoinbaseSmartWallet,
    }),
  ],
  transports: {
    [base.id]: http(),
  },
});

interface Selection {
  coordinates: [number, number][];
  letters: string[];
}

interface HighlightedWord {
  word: string;
  coordinates: [number, number][];
}

const getRandomHex = (): string => {
  const letters = '0123456789ABCDEF';
  let hex = '#';
  for (let i = 0; i < 6; i++) {
    hex += letters[Math.floor(Math.random() * 16)];
  }
  return hex;
};

const STEPS = {
  INPUT: 0,
  PUZZLE: 1,
};

export default function HomeScreen(): JSX.Element {
  const { address } = useAccount();
  const { writeContract } = useWriteContract();

  const [isBottomSheetVisible, setIsBottomSheetVisible] = useState(false);
  const bottomSheetRef = useRef<BottomSheet>(null);

  const [imgUrl, setImgUrl] = useState<string>('');
  const [gameId, setGameId] = useState<string>('');
  const [sliderValue, setSliderValue] = useState(1);
  const [difficulty, setDifficulty] = useState<keyof typeof DIFFICULTIES>('MEDIUM');
  const [loading, setLoading] = useState(false);
  const [words, setWords] = useState<string[]>([]);
  const [grid, setGrid] = useState<Grid>([]);
  const [theme, setTheme] = useState<string>('');
  const [step, setStep] = useState<number>(STEPS.INPUT);
  const [wordColors, setWordColors] = useState<Record<string, string>>(
    words.reduce((acc, word) => ({...acc, [word]: getRandomHex()}), {})
  );
  const [selection, setSelection] = useState<Selection | null>(null);
  const [foundWords, setFoundWords] = useState<Set<string>>(new Set());
  const [highlightedWords, setHighlightedWords] = useState<HighlightedWord[]>([]);
  const puzzleRef = useRef<View>(null);
  const [timer, setTimer] = useState<number>(0);
  const timerRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (step === STEPS.PUZZLE) {
      setTimer(0);
      timerRef.current = setInterval(() => {
        setTimer(prev => prev + 1);
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [step]);

  useEffect(() => {
      const checkFoundWords = async () => {
        if (foundWords.size === words.length) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
          }
          
          if (address) {
            const createdGame = await createGame(
              address,
              theme,
              grid,
              wordColors,
              formatTime(timer),
              new Date().toLocaleDateString()
            );

            if (createdGame.id) {
              setGameId(createdGame.id);
            }
          }
        }
      };
  
      checkFoundWords();
    }, [foundWords.size, words.length]);

  const expandSheet = useCallback(() => {
    bottomSheetRef.current?.expand();
  }, []);
  
  useEffect(() => {
    if (isBottomSheetVisible) {
      expandSheet();
    }
  }, [isBottomSheetVisible, expandSheet]);

  const formatTime = (seconds: number): string => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  const handleSliderChange = (value: number) => {
    setSliderValue(value);
    const difficulties = Object.keys(DIFFICULTIES);
    const newDifficulty = difficulties[Math.round(value)] as keyof typeof DIFFICULTIES;
    if (newDifficulty !== difficulty) {
      setDifficulty(newDifficulty);

      setWords([]);
    }
  };

  const renderDifficultySelector = () => (
    <View style={styles.sectionContainer}>
      <Text style={styles.sectionHeader}>
        Difficulty
      </Text>
      {Platform.OS === 'ios' ? (
        <>
          <View style={styles.difficultyLabel}>
            <Text style={styles.difficultyLabelText}>Easy</Text>
            <Text style={styles.difficultyLabelText}>Medium</Text>
            <Text style={styles.difficultyLabelText}>Hard</Text>
          </View>
          <Slider
            style={styles.sliderContainer}
            minimumValue={0}
            maximumValue={2}
            step={1}
            value={sliderValue}
            onValueChange={handleSliderChange}
            minimumTrackTintColor="#000"
            maximumTrackTintColor="#eee"
            thumbTintColor="#000"
          />
        </>
      ) : (
        <View style={styles.radioGroup}>
          {['EASY', 'MEDIUM', 'HARD'].map((level, index) => (
            <TouchableOpacity
              key={level}
              style={styles.radioButton}
              onPress={() => {
                setSliderValue(index);
                setDifficulty(level as keyof typeof DIFFICULTIES);
                setWords([]);
              }}
            >
              <View style={styles.radio}>
                {difficulty === level && <View style={styles.radioSelected} />}
              </View>
              <Text style={styles.radioText}>{level.charAt(0) + level.slice(1).toLowerCase()}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}
    </View>
  );

  const isCellHighlighted = (i: number, j: number): string | null => {
    for (const highlight of highlightedWords) {
      if (highlight.coordinates.some(([hi, hj]) => hi === i && hj === j)) {
        return highlight.word;
      }
    }
    return null;
  };

  const panResponder = PanResponder.create({
    onStartShouldSetPanResponder: () => true,
    onPanResponderGrant: (evt) => {
      puzzleRef.current?.measure((x, y, width, height, pageX, pageY) => {
        const i = Math.floor((evt.nativeEvent.pageY - pageY) / 32);
        const j = Math.floor((evt.nativeEvent.pageX - pageX) / 32);
        
        if (i >= 0 && i < grid.length && j >= 0 && j < grid[0].length) {
          const coordinates: [number, number][] = [[i, j]];
          const letters = coordinates.map(([i, j]) => grid[i][j] || '');
          setSelection({ coordinates, letters });
        }
      });
    },
    onPanResponderMove: (evt) => {
      puzzleRef.current?.measure((x, y, width, height, pageX, pageY) => {
        const i = Math.floor((evt.nativeEvent.pageY - pageY) / 32);
        const j = Math.floor((evt.nativeEvent.pageX - pageX) / 32);

        if (!selection || i < 0 || i >= grid.length || j < 0 || j >= grid[0].length) return;

        const start = selection.coordinates[0];
        const di = Math.sign(i - start[0]);
        const dj = Math.sign(j - start[1]);
        const length = Math.max(Math.abs(i - start[0]), Math.abs(j - start[1])) + 1;

        const newCoords: [number, number][] = [];
        const newLetters: string[] = [];

        for (let k = 0; k < length; k++) {
          const currentI = start[0] + di * k;
          const currentJ = start[1] + dj * k;
          if (grid[currentI]?.[currentJ]) {
            newCoords.push([currentI, currentJ]);
            newLetters.push(grid[currentI][currentJ]);
          }
        }

        setSelection({
          coordinates: newCoords,
          letters: newLetters
        });
      });
    },
    onPanResponderRelease: () => {
      if (selection) {
        const word = selection.letters.join('');
        if (words.includes(word) && !foundWords.has(word)) {
          setFoundWords(new Set([...foundWords, word]));
          setHighlightedWords([...highlightedWords, {
            word,
            coordinates: [...selection.coordinates]
          }]);
        }
        setSelection(null);
      }
    }
  });

  const handleThemeSubmit = async () => {
    setLoading(true);
    try {
      const res = await getWords(theme, DIFFICULTIES[difficulty]);
      const processedWords = res.map(word => {
        wordColors[word] = getRandomHex();
        return word;
      });
      setWords(processedWords);
      const newGrid = createWordSearch(processedWords, DIFFICULTIES[difficulty]);
      setGrid(newGrid);
      setStep(STEPS.PUZZLE);
    } catch (error) {
      Alert.alert('Oops!', 'It seems those words are difficult for the AI to generate. Try again or choose a different theme.');
    } finally {
      setLoading(false);
    }
  };

  const back = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setStep(STEPS.INPUT);
    setWords([]);
    setTheme('');
    setGrid([]);
    setFoundWords(new Set());
    setHighlightedWords([]);
    setWordColors({});
  }

  const share = async () => {
    try {
      if (address) {
        Alert.alert(
          "Share Puzzle",
          "Click continue to complete the transaction to mint your game onchain. Once the transaction completes, check your wallet or the contract to view your NFT.",
          [
            {
              text: "Continue",
              onPress: async () => {
                try {
                  const { hash } = await generateImage(grid, wordColors, theme, formatTime(timer), gameId);
                  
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
            {
              text: "Cancel",
              style: "cancel"
            }
          ]
        );
      } else {
        Alert.alert('Click the wallet icon at the top right to connect your wallet');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to share puzzle, try again.');
    }
  }

  const copyImage = async () => {
    if (imgUrl) {
      await Clipboard.setStringAsync(imgUrl);
      Alert.alert('Image URL copied to clipboard');
    } else {
      Alert.alert('Error', 'Failed to copy image, try again.');
    }
  };

  const openSheet = async () => {
    if (!address) {
      Alert.alert('Click the wallet icon at the top right to connect your wallet');
      return
    }

    setIsBottomSheetVisible(true);

    if (bottomSheetRef.current && gameId) {
      const img = await getGameImage(gameId);

      setImgUrl(img);

      bottomSheetRef.current.expand();
    } else {
      Alert.alert('Error', 'Error sharing, try again.');
    }
  };

  const insets = useSafeAreaInsets();

  const snapPoints = useMemo(() => ['100%'], []);

  return (
    <ThemedView style={[
      styles.container,
      { paddingTop: insets.top }
    ]}>
      {step === STEPS.INPUT && (
        <KeyboardAvoidingView 
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoidingView}
        >
          <Text style={styles.themeTitle}>Create Your Game</Text>
          {renderDifficultySelector()}
          <View style={styles.sectionContainer}>
            <Text style={styles.sectionHeader}>
              Theme
            </Text>
          </View>
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              value={theme}
              onChangeText={setTheme}
              placeholder="Enter a theme..."
              placeholderTextColor="#666"
            />
          </View>
          <View style={styles.footer}>
            <TouchableOpacity 
              disabled={loading || !theme}
              style={[styles.footerButton, styles.generateButton]} 
              onPress={handleThemeSubmit}>
              <Text style={[styles.buttonText, styles.generateText]}>
                {loading ? 'Loading...' : 'Generate Puzzle'}
              </Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      )}

      {step === STEPS.PUZZLE && (
        <View style={styles.puzzleParent}>
          <View style={styles.puzzleHeader}>
            <TouchableOpacity onPress={back}>
              <Ionicons name="refresh" size={24} color="#000" />
            </TouchableOpacity>
            <Text style={styles.themeTitle}>{theme}</Text>
            <Text style={styles.timer}>{formatTime(timer)}</Text>
          </View>
          <View ref={puzzleRef} style={styles.puzzleContainer} {...panResponder.panHandlers}>
            {grid.map((row, i) => (
              <View key={i} style={styles.row}>
                {row.map((letter, j) => {
                  const highlightedWord = isCellHighlighted(i, j);
                  return (
                    <View key={`${i}-${j}`} style={[
                      styles.cell,
                      selection?.coordinates.some(([si, sj]) => si === i && sj === j) && 
                        styles.selectedCell,
                      highlightedWord && { 
                        backgroundColor: wordColors[highlightedWord],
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
          
          <ScrollView showsHorizontalScrollIndicator={Device.deviceType === Device.DeviceType.TABLET}>
            <View style={styles.wordsToFind}>
              {words.map((word, index) => (
                <View key={index} style={[
                  styles.wordChip,
                  { backgroundColor: foundWords.has(word) && foundWords.size !== words.length ? '#000' : wordColors[word] },
                  foundWords.has(word) && styles.foundWordChip
                ]}>
                  <Text style={[
                    styles.wordChipText,
                    foundWords.has(word) && foundWords.size !== words.length && { color: '#fff' },
                    foundWords.has(word) && foundWords.size !== words.length && { textDecorationLine: 'line-through' }
                  ]}>{word}</Text>
                </View>
              ))}
            </View>

            {foundWords.size === words.length && (
              <View style={styles.footer}>
                <TouchableOpacity style={styles.footerButton} onPress={openSheet}>
                  <Ionicons name="share-outline" size={24} color="#000" />
                  <Text style={styles.buttonText}>Share</Text>
                </TouchableOpacity>
              </View>
            )}
          </ScrollView>
          <BottomSheet
            ref={bottomSheetRef}
            style={{ zIndex: 1000 }} 
            index={-1}
            snapPoints={snapPoints}
            enablePanDownToClose
            onClose={() => setIsBottomSheetVisible(false)}
          >
            <BottomSheetScrollView style={styles.bottomSheetContent}>
              {imgUrl ? (
                <>
                  <Image source={{ uri: imgUrl }} style={{ width: 320, height: 382.26, margin: 'auto' }} />

                  <TouchableOpacity style={styles.bottomSheetButton} onPress={share}>
                    <Text style={styles.bottomSheetButtonText}>Mint</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.bottomSheetButton} onPress={copyImage}>
                    <Text style={styles.bottomSheetButtonText}>Copy Image URL</Text>
                  </TouchableOpacity>
                </>
              ) : (
                <Text style={styles.bottomSheetButtonText}>Loading...</Text>
              )}
            </BottomSheetScrollView>
          </BottomSheet>
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  keyboardAvoidingView: {
    flex: 1,
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 16,
    gap: 8,
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#000',
    borderRadius: 8,
    padding: 12,
    color: '#000',
  },
  addButton: {
    backgroundColor: '#000',
    padding: 12,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    width: 48,
  },
  addButtonText: {
    color: '#fff',
    fontSize: 24,
  },
  disabledButton: {
    backgroundColor: '#666',
  },
  remaining: {
    paddingHorizontal: 16,
    color: '#666',
  },
  wordList: {
    padding: 16,
  },
  wordItem: {
    marginVertical: 2,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 8,
    borderRadius: 8,
  },
  wordText: {
    color: '#fff',
    fontWeight: '500',
  },
  removeButton: {
    padding: 4,
  },
  removeText: {
    color: '#fff',
    fontSize: 20,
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
    marginVertical: 8,
    borderRadius: 8,
    gap: 8,
    minWidth: 120,
    justifyContent: 'center',
  },
  generateButton: {
    backgroundColor: '#000',
  },
  buttonText: {
    color: '#000',
    fontWeight: '500',
    fontSize: 16,
  },
  generateText: {
    color: '#fff',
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
  selectedCell: {
    backgroundColor: '#eee',
  },
  foundWordChip: {
    opacity: 0.5,
    borderWidth: 1,
    borderColor: '#00800',
  },
  puzzleParent: {
    marginTop: Platform.OS === 'ios' ? -40 : -20,
  },
  puzzleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  themeTitle: {
    fontSize: 24,
    fontWeight: '500',
    textAlign: 'center',
    marginVertical: 8,
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 8,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#000',
  },
  tab: {
    flex: 1,
    padding: 12,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  activeTab: {
    backgroundColor: '#000',
  },
  tabText: {
    color: '#000',
    fontWeight: '500',
  },
  activeTabText: {
    color: '#fff',
  },
  timer: {
    fontSize: 16,
    fontWeight: '500',
    textAlign: 'right',
    marginRight: 4,
    fontFamily: 'monospace',
  },
  sectionContainer: {
    marginHorizontal: 24,
    marginBottom: 16,
  },
  difficultyLabel: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  difficultyLabelText: {
    color: '#666',
    fontSize: 12,
  },
  sectionHeader: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000',
    marginVertical: 8,
  },
  sliderContainer: {
    width: '100%',
  },
  radioGroup: {
    marginTop: 8,
  },
  radioButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#000',
    marginRight: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },
  radioSelected: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#000',
  },
  radioText: {
    fontSize: 16,
    color: '#000',
  },
  bottomSheetContent: {
    padding: 20,
  },
  bottomSheetButton: {
    padding: 15,
    backgroundColor: '#eee',
    alignItems: 'center',
    marginVertical: 10,
    borderRadius: 8,
  },
  bottomSheetButtonText: {
    color: '#000',
    fontSize: 16,
  },
});

function polyfillForWagmi() {
  const noop = (() => {}) as any;

  window.addEventListener = noop;
  window.dispatchEvent = noop;
  window.removeEventListener = noop;
  window.CustomEvent = function CustomEvent() {
    return {};
  } as any;
}