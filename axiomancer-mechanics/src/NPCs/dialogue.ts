import { DialogueChoice, DialogueNode, DialogueTree } from './types';

export function getDialogueNode(tree: DialogueTree, nodeId: string): DialogueNode {
    const node = tree.nodes[nodeId];
    if (!node) {
        throw new Error(`getDialogueNode: dialogue node '${nodeId}' not found.`);
    }
    return node;
}

export interface DialogueContext {
    activeQuests: ReadonlySet<string>;
    completedQuests: ReadonlySet<string>;
    flags: ReadonlySet<string>;
}

export function visibleChoices(
    node: DialogueNode,
    ctx: DialogueContext,
): DialogueChoice[] {
    if (!node.choices) return [];
    return node.choices.filter(c => {
        const req = c.requires;
        if (!req) return true;
        if (req.quest && !ctx.activeQuests.has(req.quest) && !ctx.completedQuests.has(req.quest)) return false;
        if (req.questCompleted && !ctx.completedQuests.has(req.questCompleted)) return false;
        if (req.flag && !ctx.flags.has(req.flag)) return false;
        return true;
    });
}

export function isLeafNode(node: DialogueNode): boolean {
    return !node.choices || node.choices.length === 0;
}
