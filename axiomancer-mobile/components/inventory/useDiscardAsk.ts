import { useCallback, useContext, useEffect, useState } from 'react';
import { NavigationContext } from '@react-navigation/native';

/**
 * Whether Discard is asking about the open piece. The question belongs to that
 * piece: it goes when the panel closes or opens another, when the screen is
 * left, and on `disarm`, which the screen calls for every other tap.
 */
export function useDiscardAsk(openItemId: string | null) {
    const navigation = useContext(NavigationContext);
    const [askedId, setAskedId] = useState<string | null>(null);
    const disarm = useCallback(() => setAskedId(null), []);
    const ask = useCallback(() => setAskedId(openItemId), [openItemId]);
    // Cleared as well as compared, so reopening the same piece starts fresh.
    if (askedId !== null && askedId !== openItemId) setAskedId(null);
    // A tab stays mounted behind the others, so leaving it has to be heard.
    useEffect(() => navigation?.addListener('blur', disarm), [navigation, disarm]);
    return { asking: askedId !== null && askedId === openItemId, ask, disarm };
}
