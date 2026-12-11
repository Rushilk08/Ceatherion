import React from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';
import {
  Archivo_600SemiBold,
  Archivo_700Bold,
} from '@expo-google-fonts/archivo';
import { Lato_400Regular, Lato_700Bold } from '@expo-google-fonts/lato';
import { SplineSansMono_500Medium } from '@expo-google-fonts/spline-sans-mono';
import { COLORS } from './src/constants/theme';
import { CivicProvider } from './src/hooks/useCivicStore';
import { RootNavigator } from './src/navigation/RootNavigator';

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    Archivo_600SemiBold,
    Archivo_700Bold,
    Lato_400Regular,
    Lato_700Bold,
    SplineSansMono_500Medium,
  });

  if (!fontsLoaded && !fontError) {
    return (
      <View style={styles.splash}>
        <ActivityIndicator size="large" color={COLORS.inkBlack} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <CivicProvider>
        <StatusBar style="dark" />
        <RootNavigator />
      </CivicProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: COLORS.iceBlue,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
