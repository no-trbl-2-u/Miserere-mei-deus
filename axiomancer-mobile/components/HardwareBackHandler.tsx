/**
 * Hardware back button handler for Android.
 *
 * Back is held in a fight and while any session is open: a screen that popped
 * would leave its session open with nothing showing it, and an open session
 * holds every next arrival. `selectHasAnyActiveSession` is the one answer to
 * which sessions those are; a screen with its own way out (a quest's LEAVE, the
 * travel screen's NO) keeps it.
 */

import { useEffect } from 'react';
import { BackHandler, Platform } from 'react-native';
import { useCombatMode } from '@/state/combat-mode';
import { useGameState } from '@/state/GameStoreProvider';
import { selectHasAnyActiveSession } from '@/state/presenters/navigation.engine';

export function HardwareBackHandler() {
  const { inCombat } = useCombatMode();
  const anySession = useGameState(selectHasAnyActiveSession);
  const locked = inCombat || anySession;

  useEffect(() => {
    if (Platform.OS !== 'android') return;

    const backAction = () => {
      if (locked) {
        return true; // Prevent default behavior
      }
      return false; // Allow default behavior
    };

    const backHandler = BackHandler.addEventListener('hardwareBackPress', backAction);

    return () => backHandler.remove();
  }, [locked]);

  return null; // This component doesn't render anything
}