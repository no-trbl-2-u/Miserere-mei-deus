import { useContext, useEffect } from 'react';
import { BackHandler, Platform } from 'react-native';
import { NavigationContext } from '@react-navigation/native';

/**
 * While `open`, the phone's back button closes the panel instead of leaving the
 * screen. A tab screen stays mounted behind the others, so the press is only
 * taken while this one is in front (or there is no navigator to ask).
 */
export function usePanelBack(open: boolean, onClose: () => void): void {
    const navigation = useContext(NavigationContext);
    useEffect(() => {
        if (!open || Platform.OS !== 'android') return undefined;
        const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
            if (navigation && !navigation.isFocused()) return false;
            onClose();
            return true;
        });
        return () => subscription.remove();
    }, [open, onClose, navigation]);
}
