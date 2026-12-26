/**
 * Holds a value still while a finger is down, so nothing slides out from
 * under it, and lets the newest one through once the finger is up.
 *
 * Inputs: `value`; `held`, true while the screen is touched. Output: the value
 * to draw.
 */

import { useState } from 'react';

export function useSettled<T>(value: T, held: boolean): T {
    const [shown, setShown] = useState(value);
    if (held || shown === value) return shown;
    // Set while rendering, so the old value is never drawn once it is let go.
    setShown(value);
    return value;
}
