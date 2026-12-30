/**
 * Night visitors: the rates, and who comes in each chapter. A chapter with no
 * entry never rolls.
 */

import type { MapName } from '../map.library';
import type { Visitor } from './restvisit.types';
import { VILLAGE_VISITORS } from './restvisit.villages';

export const RESTVISIT_TUNING = Object.freeze({
    /** A rest used once brings its own visitor. */
    campChance: 0.5,
    /** A village's paid rest brings someone. */
    villageChance: 0.35,
    /** Of a village's visits, the share that are its own visitor's while they still come. */
    ownShare: 0.5,
    /** After CONTINUE RESTING, a camp visitor's own result comes this often. */
    campRestShare: 0.5,
    /** CONTINUE RESTING's seven nights: their chances, in the order rolled. */
    nights: Object.freeze({
        attacked: 0.1,
        hurt: 0.15,
        sleepless: 0.15,
        half: 0.2,
        halfAndFlask: 0.1,
        whole: 0.2,
        wholeAndFlask: 0.1,
    }),
    /** VITAE missing as the night's own fight starts, percent of the maximum. */
    attackedHurtPercent: 20,
    /** VITAE lost by waking hurt, percent of the maximum. */
    hurtPercent: 10,
});

const OFFERING_BEARER: Visitor = {
    id: 'offering-bearer',
    name: 'The Offering-Bearer',
    kind: 'camp',
    nodeId: 'bw-w4',
    nights: [{
        arriving: 'A woman comes along the ledge in the dark with a bundle held to her breast. She is going down to the tide line under the keep, where things are left, and she stops above you and stands.',
        answers: {
            rest: [
                { id: 'takes', line: 'She has walked far and her bundle is light and the lord in the keep is not fed on light bundles. She kneels by your pack while you sleep and takes one thing of yours, and goes on down with it.', results: [{ kind: 'lose-card', second: { kind: 'shillings', amount: -10, line: 'You have little and she will not take from it what you cannot spare. She takes coin from your purse instead and goes on down.' } }] },
                { id: 'passes', line: 'She looks over what you have for a long while and takes none of it, and goes on down to the tide.', results: [] },
            ],
            attack: [
                { id: 'gives-up', line: 'She does not fight you. She holds the bundle out with both arms, for she has been taught by her town that whoever comes with a blade is owed first. There are coins in it. The lord will mark her short.', results: [{ kind: 'shillings', amount: 25 }, { kind: 'next-fight', effect: 'vulnerable', amount: 25, turns: 2 }] },
                { id: 'not-alone', line: 'She cries out, and the one who walks behind her for this work comes up over the ledge. Her town sends two, for one may be robbed and the lord will not hear of it.', results: [{ kind: 'fight', prize: { kind: 'upgrade', choose: 'pick', second: { kind: 'shillings', amount: 10 } } }] },
            ],
            greet: [
                { id: 'carries', line: 'She sits with you and tells what is left on the tide line, loaves and spoons, and what is asked for, which is a wreck before winter. Then she offers to carry down for you whatever you would be rid of.', results: [{ kind: 'remove-card', count: 2, second: { kind: 'shillings', amount: 10, line: 'You have nothing she can carry. She counts coin into your palm anyway, as the custom is when the offering comes up short, and writes your name on the cloth so the town will know who was paid.' } }] },
                { id: 'trades', line: 'She will carry nothing for you unless she chooses it, as her town chooses. She takes her pick from your pack while you watch, and then mends what she has left you, so that it will fetch more next time.', results: [{ kind: 'lose-card', second: { kind: 'shillings', amount: -10, line: 'You have little and she will not take from it what you cannot spare. She takes coin from your purse instead and goes on down.' } }, { kind: 'upgrade', choose: 'pick', second: { kind: 'shillings', amount: 10 } }] },
            ],
        },
    }],
};

const SWIMMER: Visitor = {
    id: 'swimmer',
    name: 'The Swimmer',
    kind: 'camp',
    nodeId: 'bw-h5',
    nights: [{
        arriving: 'A hand lies over the rail of the hulk, white and ridged from long water. No boat is near. The wreck he swam from is older than any the town has in its book.',
        answers: {
            rest: [
                { id: 'stops', line: 'He calls low for a long while and you do not wake to him. Before dawn the hand is gone. Where it was there are four wet marks, and then the sun takes them also.', results: [{ kind: 'shillings', amount: -20 }, { kind: 'curse-die', die: 'heart', second: { kind: 'curse-die', die: 'body', line: 'He cannot take from your heart what is not there to take. The cold of him settles in your arm instead and stays.' } }] },
                { id: 'lets-go', line: 'He hangs at the rail until the stars are gone and then lets go of it.', results: [] },
            ],
            attack: [
                { id: 'goes-under', line: 'You strike the hand and it opens and the sea has him. He had swum a long way and there was no strength left in him for a second coming up. Something of yours is duller after.', results: [{ kind: 'lose-upgrade', second: { kind: 'curse-die', die: 'body', line: 'You strike the hand and he goes under without a sound. The cold that was in him has come up the blade and into your arm.' } }] },
                { id: 'rises', line: 'You strike the hand and it lets go. What had him by the legs comes up the side in his place.', results: [{ kind: 'fight', prize: { kind: 'shillings', amount: 25 } }] },
            ],
            greet: [
                { id: 'pulled-in', line: 'You haul him over the rail against the custom of this town, for the cargo is not yet in. He has one thing dry, wrapped in oilskin against his belly. He kept it dry while others clung to him.', results: [{ kind: 'free-card', upgraded: true }] },
                { id: 'cold', line: 'He thanks you and takes your arm to stand, and he is colder than any living man. He gives you the coins he was saving for a daughter. He has been too long in the water to remember her name.', results: [{ kind: 'shillings', amount: 25 }, { kind: 'curse-die', die: 'body', second: { kind: 'curse-die', die: 'heart' } }] },
            ],
        },
    }],
};

const DOOR_TAKER: Visitor = {
    id: 'door-taker',
    name: 'The Door-Taker',
    kind: 'camp',
    nodeId: 'bw-l3',
    nights: [{
        arriving: 'A man comes up the cliff road with an iron bar on his shoulder. He took the door off this hut the year the lamp was sold, and now he has come for the lintel.',
        answers: {
            rest: [
                { id: 'lintel', line: 'He works the lintel out over your head and sings at it, for every house that raised a hand had its share of this coast and his has not finished drawing. The wind comes in on you.', results: [{ kind: 'next-fight', effect: 'brittle', amount: 3 }] },
                { id: 'leaves', line: 'He stands a long time under the lintel with the bar on his shoulder. Then he goes back down the road without it.', results: [] },
            ],
            attack: [
                { id: 'runs', line: 'He runs. The bar rings on the stones where he drops it and he does not come back for it.', results: [{ kind: 'upgrade', choose: 'pick', second: { kind: 'shillings', amount: 10, line: 'He runs and leaves the bar, and you find no use for it. By the step lie the coins he meant to give the mother whose roof he stripped. She has no roof now to sleep under.' } }] },
                { id: 'swings', line: 'He swings the bar as a tired man swings it and it finds you. Something of yours breaks under it that will not be made again.', results: [{ kind: 'lose-vitae', percent: 10 }, { kind: 'remove-card', count: 1, second: { kind: 'shillings', amount: -5 } }] },
            ],
            greet: [
                { id: 'props', line: 'He lays down the bar and tells you how his house raised its hand that evening with all the rest. Then he props the sagging wall and sits with his back to it until light.', results: [{ kind: 'next-fight', effect: 'thorns', amount: 5 }, { kind: 'hone-die', second: { kind: 'shillings', amount: 5, line: 'There is nothing in you for the night\'s rest to mend. He props the wall against the wind and leaves a little coin by your head, and is gone before the light.' } }] },
                { id: 'paid', line: 'He will have payment for the telling, as was paid to all who raised a hand. When you have paid it he shows you a thing his father showed him.', results: [{ kind: 'shillings', amount: -8 }, { kind: 'upgrade', choose: 'random', second: { kind: 'next-fight', effect: 'thorns', amount: 2 } }] },
            ],
        },
    }],
};

const SALVAGE_PEDLAR: Visitor = {
    id: 'salvage-pedlar',
    name: 'The Salvage Pedlar',
    kind: 'common',
    nights: [{
        arriving: 'A pedlar comes with a dead man\'s goods roped to his back, the boots knotted by their laces and swinging. He stops at your door and sets down nothing.',
        answers: {
            rest: [
                { id: 'goes-by', line: 'He looks at you a long while and goes on by.', results: [] },
                { id: 'helps-himself', line: 'He has sold to the living and robbed the sleeping and finds the second pays better. His fingers are in your purse and out again before you turn over.', results: [{ kind: 'shillings', amount: -4 }] },
            ],
            attack: [
                { id: 'drops', line: 'He runs with the goods clattering on him and drops coin in the road.', results: [{ kind: 'shillings', amount: 2 }] },
                { id: 'pack', line: 'He gives up the pack at once, for he has been stopped before and knows the toll. He unbuckles it with practised hands and says which dead man each thing came off, so that you may enjoy it.', results: [{ kind: 'flask', count: 1 }] },
            ],
            greet: [
                { id: 'gear', line: 'He unrolls a sacking on the floor and names his price for one piece, which is what the village asks.', results: [{ kind: 'equipment', price: 40, second: { kind: 'shillings', amount: 2, line: 'There is nothing in his goods you have room to carry. The sea took much this year and gave back little. He leaves a little coin for the trouble and goes.' } }] },
                { id: 'flask', line: 'He has one small flask and asks little for it. It was his brother\'s. He says nothing of how he came by it and turns it over in his hands until you pay.', results: [{ kind: 'flask', count: 1, price: 3 }] },
            ],
        },
    }],
};

const LODGER: Visitor = {
    id: 'lodger',
    name: 'The Lodger',
    kind: 'common',
    nights: [{
        arriving: 'The man in the next bed does not sleep. He sits on the edge of it in his stockings and watches you pull off your boots.',
        answers: {
            rest: [
                { id: 'talks', line: 'He talks till dawn of herring and the price of rope, and you hear some of it.', results: [] },
                { id: 'pays', line: 'He keeps you awake apurpose, then presses coin on you in the morning, so that you cannot say to the house what he said in the night.', results: [{ kind: 'shillings', amount: 3 }] },
            ],
            attack: [
                { id: 'water', line: 'He was only up for water. You pay him for the broken jug and the fright.', results: [{ kind: 'shillings', amount: -3 }] },
                { id: 'knife', line: 'He had a knife under the bolster. It is a good knife and much used, and the nicks in its haft are a count he has kept of strangers who slept in your bed.', results: [{ kind: 'fight' }] },
            ],
            greet: [
                { id: 'flask', line: 'He shares what he has, which is a small flask, and drinks first so that you will know it.', results: [{ kind: 'flask', count: 1 }] },
                { id: 'road', line: 'He tells you the road, where the thorn is thick and how to stand in it. He walked it once with his daughter. He tells you the road out very carefully and nothing of the road back.', results: [{ kind: 'next-fight', effect: 'thorns', amount: 1 }] },
            ],
        },
    }],
};

const WRECKERS_LOOKOUT: Visitor = {
    id: 'wreckers-lookout',
    name: 'The Wreckers\' Lookout',
    kind: 'common',
    nights: [{
        arriving: 'A man with salt in his beard comes in from the headland. He wants to know if you have seen a light.',
        answers: {
            rest: [
                { id: 'window', line: 'He goes back to his window and the black water.', results: [] },
                { id: 'marks', line: 'He chalks your door before he goes, the mark they put on a stranger who may be spared nothing, and someone on the road will know to read it.', results: [{ kind: 'next-fight', effect: 'brittle', amount: 1 }] },
            ],
            attack: [
                { id: 'dies', line: 'He dies before he can call out. There are coins in his coat.', results: [{ kind: 'shillings', amount: 4 }] },
                { id: 'others', line: 'He calls and they come up from the rocks with their hooks, pleased, for it has been a thin year and a stranger\'s coat will fetch something whoever has to be pulled out of it.', results: [{ kind: 'fight', prize: { kind: 'equipment', second: { kind: 'shillings', amount: 4 } }, prizeChance: 0.1 }] },
            ],
            greet: [
                { id: 'silence', line: 'He buys your silence with coins still wet. There were voices off the point tonight and he has told no one to launch, and he would have you not tell it either.', results: [{ kind: 'shillings', amount: 4 }] },
                { id: 'coat', line: 'He has a coat off the last boat, stiff with salt, and he will sell it.', results: [{ kind: 'equipment', slot: 'armor', price: 40, second: { kind: 'shillings', amount: 4, line: 'His coat will not serve you. The weather has had the best of it. He gives you a little coin to have seen nothing and goes out into it again.' } }] },
            ],
        },
    }],
};

/** A village with no visitor of its own here draws a common one. */
const VISITORS: Partial<Record<MapName, readonly Visitor[]>> = {
    breakwater: [OFFERING_BEARER, SWIMMER, DOOR_TAKER, SALVAGE_PEDLAR, LODGER, WRECKERS_LOOKOUT, ...VILLAGE_VISITORS],
};

/** The visitors of a map, empty where none are written. */
export function visitorsFor(map: MapName): readonly Visitor[] {
    return VISITORS[map] ?? [];
}
