import { ThemedText } from "@/components/ThemedText";
import { ThemedView } from "@/components/ThemedView";
import { StyleSheet, View, ScrollView, SafeAreaView, TouchableOpacity, Linking, Text } from "react-native";

export default function About(): JSX.Element {
  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <View style={styles.contentContainer}>
            <ThemedText style={styles.title}>
              Prism: Word Search Game
            </ThemedText>
            
            <View style={styles.section}>
              <ThemedText style={styles.subtitle}>
                How to Play
              </ThemedText>
              <ThemedText style={styles.paragraph}>
                The purpose of the Prism is to find all the words in the grid. To start a game:
              </ThemedText>
              <View style={styles.bulletPoints}>
                <ThemedText style={styles.bullet}>1. First choose a difficulty</ThemedText>
                <ThemedText style={styles.bullet}>2. Choose your words</ThemedText>
              </View>
              <ThemedText style={styles.paragraph}>
                You can choose your words in two ways:
              </ThemedText>
              <View style={styles.bulletPoints}>
                  <ThemedText style={styles.bullet}>• Enter a theme for AI to generate words</ThemedText>
                  <ThemedText style={styles.bullet}>• Enter custom words one by one</ThemedText>
                </View>
              <ThemedText style={styles.paragraph}>
                The words will be placed in a grid where they can appear up, down, or diagonally. Drag your finger across 
                the letters to highlight words as you find them. Once all words are found, you can share your 
                completed puzzle with friends on the Base blockchain.
              </ThemedText>
            </View>

            <View style={styles.section}>
              <ThemedText style={styles.subtitle}>
                What's a Wallet?
              </ThemedText>
              <ThemedText style={styles.paragraph}>
                A cryptocurrency wallet is a secure digital wallet used to store, send, and receive digital currency 
                like Ethereum. The Prism app uses the Coinbase smart wallet protocol which offers:
              </ThemedText>
              <View style={styles.bulletPoints}>
                <ThemedText style={styles.bullet}>• Passkey signing with no seed phrases</ThemedText>
                <ThemedText style={styles.bullet}>• Enterprise-grade security</ThemedText>
                <ThemedText style={styles.bullet}>• One universal address that works across major L2s and onchain apps</ThemedText>
              </View>
              <ThemedText style={styles.paragraph}>
                The wallet is optional and only required if you want to share your completed games as NFTs with friends.
              </ThemedText>
              <ThemedText style={styles.paragraph}>
                You can create a wallet by tapping the wallet icon in the top right corner of the screen. Send ETH on the Base 
                blockchain to your wallet address to be able to mint NFTs.
              </ThemedText>
              
              <View style={styles.linkContainer}>
                <ThemedText style={styles.paragraph}>ERC721 contract address:</ThemedText>
                <TouchableOpacity onPress={() => Linking.openURL('https://basescan.org/address/0x278b4d0507fafed285b2061bbf46787fbd5438ce')}>
                  <Text style={styles.link}>0x278b4d0507fafed285b2061bbf46787fbd5438ce</Text>
                </TouchableOpacity>
              </View>
              
              <View style={styles.linkContainer}>
                <ThemedText style={styles.paragraph}>View community game NFTs on OpenSea:</ThemedText>
                <TouchableOpacity onPress={() => Linking.openURL('https://opensea.io/collection/prism-word-search-game')}>
                  <Text style={styles.link}>https://opensea.io/collection/prism-word-search-game</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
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
  scrollContent: {
    flexGrow: 1,
  },
  contentContainer: {
    padding: 20,
    gap: 24,
  },
  section: {
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
    paddingTop: 16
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
  bulletPoints: {
    paddingLeft: 8,
    gap: 8,
  },
  bullet: {
    fontSize: 16,
    lineHeight: 24,
  },
  linkContainer: {
    marginTop: 8,
    marginBottom: 8,
    paddingLeft: 12,
  },
  link: {
    color: '#2563EB',
    fontSize: 15,
    textDecorationLine: 'underline',
  },
});