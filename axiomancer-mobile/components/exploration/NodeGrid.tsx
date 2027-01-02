import React from 'react';
import { ExplorationNode } from './ExplorationNode';
import type { ExplorationNode as ExplorationNodeType } from '@/state/presenters/exploration.engine';

interface NodeGridProps {
    nodes: readonly ExplorationNodeType[];
    onNodePress: (node: ExplorationNodeType) => void;
    /** The node the player has tapped but not yet confirmed (or null). */
    selectedNodeId: string | null;
    /** The node the errand leads to: the slate look draws it in gold. */
    goalId?: string | null;
}

export function NodeGrid({ nodes, onNodePress, selectedNodeId, goalId = null }: NodeGridProps) {
    return (
        <>
            {/* Node markers */}
            {nodes.map((n) => (
                <ExplorationNode
                    key={n.id}
                    node={n}
                    onNodePress={onNodePress}
                    isSelected={n.id === selectedNodeId}
                    isGoal={n.id === goalId}
                />
            ))}
        </>
    );
}