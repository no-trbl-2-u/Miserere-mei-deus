/**
 * Holds a value still while a finger is down, so nothing slides out from
 * under it, and lets the newest one through once the finger is up.
 *
 * Inputs: `value`; `held`, true while the screen is touched. Output: the value
 * to draw.
 */

import { useEffect, useState } from 'react';

export function useSettled<T>(value: T, held: boolean): T {
    const [shown, setShown] = useState(value);
    useEffect(() => {
        if (!held) setShown(value);
    }, [value, held]);
    return shown;
}
