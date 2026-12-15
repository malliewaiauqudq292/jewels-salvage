/**
 * JewelsSalvage — app shell.
 *
 * This file is the screen state machine and nothing else: no gameplay, no
 * navigation library. Flow: Loader -> Menu -> Game -> GameOver -> Menu.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Animated, BackHandler, StatusBar, StyleSheet, View } from 'react-native';

import GameOverScreen from './src/screens/GameOverScreen';
import GameScreen from './src/screens/GameScreen';
import LoaderScreen from './src/screens/LoaderScreen';
import MenuScreen from './src/screens/MenuScreen';
import theme from './src/constants/theme';
import { DiveSummary } from './src/game/scanEngine';

type Screen = 'loader' | 'menu' | 'game' | 'gameover';

function App(): React.JSX.Element {
  const [screen, setScreen] = useState<Screen>('loader');
  const [attempt, setAttempt] = useState(0);
  const [summary, setSummary] = useState<DiveSummary | null>(null);

  const fade = useRef(new Animated.Value(1)).current;
  const screenRef = useRef<Screen>(screen);
  screenRef.current = screen;

  // Screen changes always cross-fade — never an instant swap.
  useEffect(() => {
    fade.setValue(0);
    const anim = Animated.timing(fade, {
      toValue: 1,
      duration: 240,
      useNativeDriver: true,
    });
    anim.start();
    return () => anim.stop();
  }, [fade, screen]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      const current = screenRef.current;
      if (current === 'gameover') {
        setScreen('menu');
        return true;
      }
      if (current === 'loader') {
        return true;
      }
      // Back on Menu closes the app; GameScreen registers its own handler.
      return false;
    });
    return () => sub.remove();
  }, []);

  const handleLoaderDone = useCallback(() => setScreen('menu'), []);

  const startDive = useCallback(() => {
    setAttempt(previous => previous + 1);
    setScreen('game');
  }, []);

  const handleGameOver = useCallback((result: DiveSummary) => {
    setSummary(result);
    setScreen('gameover');
  }, []);

  const goMenu = useCallback(() => setScreen('menu'), []);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={theme.colors.bg.abyss} />
      <Animated.View pointerEvents="box-none" style={[styles.root, { opacity: fade }]}>
        {screen === 'loader' ? <LoaderScreen onDone={handleLoaderDone} /> : null}
        {screen === 'menu' ? <MenuScreen onStartDive={startDive} /> : null}
        {screen === 'game' ? (
          <GameScreen
            attempt={attempt}
            onGameOver={handleGameOver}
            onMenu={goMenu}
          />
        ) : null}
        {screen === 'gameover' && summary ? (
          <GameOverScreen
            summary={summary}
            onDiveAgain={startDive}
            onMenu={goMenu}
          />
        ) : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.colors.bg.primary },
});

export default App;
