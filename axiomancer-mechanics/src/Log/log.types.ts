export const AXM_LOG_LEVELS = ['trace', 'debug', 'info', 'warn', 'error'] as const;

export type AxmLogLevel = typeof AXM_LOG_LEVELS[number];

export const AXM_LOG_LEVEL_RANK: Record<AxmLogLevel, number> = {
    trace: 0, debug: 1, info: 2, warn: 3, error: 4,
};

export const AXM_LOG_DOMAINS = [
    'combat', 'game', 'world', 'minigame', 'rng', 'cli',
    'action', 'nav', 'persistence', 'ui', 'error',
] as const;

export type AxmLogDomain = typeof AXM_LOG_DOMAINS[number];

export interface AxmLogEntry {
    seq: number;
    t: number;
    level: AxmLogLevel;
    domain: AxmLogDomain;
    kind: string;
    msg?: string;
    data?: unknown;
}

export type AxmLogSink = (entry: AxmLogEntry) => void;

export interface AxmLogFilter {
    minLevel?: AxmLogLevel;
    domains?: readonly AxmLogDomain[];
    kind?: string;
    sinceSeq?: number;
    limit?: number;
}

export interface AxmLoggerStats {
    total: number;
    dropped: number;
    byLevel: Record<AxmLogLevel, number>;
    byDomain: Partial<Record<AxmLogDomain, number>>;
    firstSeq: number;
    lastSeq: number;
}

export interface AxmLoggerConfig {
    enabled?: boolean;
    level?: AxmLogLevel;
    domains?: readonly AxmLogDomain[] | null;
    capacity?: number;
}
