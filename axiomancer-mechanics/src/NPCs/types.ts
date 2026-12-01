import { Image } from '../Utils/types';
import type { QuestName } from '../World/quest.library';

export interface DialogueMap {
    [key: string]: string | string[];
}

export interface DialogueChoice {
    text: string;
    nextNodeId?: string;
    requires?: {
        quest?: QuestName;
        flag?: string;
        questCompleted?: QuestName;
    };
    effect?: {
        startQuest?: QuestName;
        giveQuestStep?: { questline: string; step: number };
        progressQuest?: { name: QuestName; objectiveId: string; amount?: number };
        completeQuest?: QuestName;
        teachCard?: string;
        setFlag?: string;
        grantCurrency?: number;
    };
}

export interface DialogueNode {
    id: string;
    text: string;
    choices?: DialogueChoice[];
}

export interface DialogueTree {
    rootId: string;
    nodes: Record<string, DialogueNode>;
    id?: string;
}

export interface NPC {
    name: string;
    dialogue?: DialogueMap;
    dialogueTree?: DialogueTree;
    description?: string;
    image?: Image;
    isShopkeeper?: boolean;
}
