/**
 * Night visitors: the rates, and who comes in each chapter. A chapter with no
 * entry never rolls.
 */

import type { MapName } from '../map.library';
import type { Visitor } from './restvisit.types';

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

/** The harbour town's: he carries the Gambler's Boots. */
const THE_STAKEHOLDER: Visitor = {
    kind: 'village',
    id: 'stakeholder',
    name: 'The Stakeholder',
    nodeId: 'bw-t4',
    bootsId: 'gambler',
    nights: [
        {
            arriving: 'A thin man sits on the foot of your bed with a stub of chalk and asks, most politely, if he might count your purse. The town has a wager laid on the sum.',
            answers: {
                rest: {
                    id: 'first-rest',
                    line: 'It has been a poor year for wrecks and he is long without meat. He counts your coin twice over and finds it comes out on his side, and he leaves a cut of his winnings by your hand.',
                    results: [{ kind: 'shillings', amount: 8 }],
                },
                attack: {
                    id: 'first-attack',
                    line: 'He is up and out of the door before you have your feet under you. A small flask tumbles from his coat and rolls to rest against the boards.',
                    results: [{ kind: 'flask', count: 1 }],
                },
                greet: {
                    id: 'first-greet',
                    line: 'He was paid his stake in a pair of boots, which another man put up when his coin was gone and walked home without. He will part with them for five and twenty shillings.',
                    results: [{ kind: 'boots', how: 'sale', price: 25 }],
                },
            },
        },
        {
            arriving: 'A thin man with a stub of chalk comes up the stair, and behind him comes another who says the wager was not fairly counted. Neither one will leave.',
            answers: {
                rest: {
                    id: 'second-rest',
                    line: 'They settle it in the lane while the shutters open a finger up and down the street, and the town lays fresh coin on which of them will rise. Something of yours is the better by morning.',
                    results: [{ kind: 'upgrade', choose: 'random', second: { kind: 'shillings', amount: 9, line: 'They settle it outside. One of them loses a tooth and some coin and neither comes back for the coin, and you have nothing that could be made better than it is.' } }],
                },
                attack: {
                    id: 'second-attack',
                    line: 'The man who lost is a picker of wrecks, and the boots are on his feet. He does not mean to part with them.',
                    results: [{ kind: 'fight', foe: 'wreck-picker', prize: { kind: 'boots', how: 'won' } }],
                },
                greet: {
                    id: 'second-greet',
                    line: 'You hear them both and judge between them. The man who lost thanks you for hearing him, which none in the town has done, and sets one of your dice to rights with great care. He goes home without a look at the thin man.',
                    results: [{ kind: 'hone-die', second: { kind: 'shillings', amount: 7, line: 'You judge between them. There is no die of yours he can mend, so the man who lost pays you in what coin he has.' } }],
                },
            },
        },
        {
            arriving: 'A thin man with a stub of chalk sits down by your bed. A wager is paid and closed and he cannot sleep for it, there being nothing now to wait upon.',
            answers: {
                rest: {
                    id: 'third-rest',
                    line: 'He watches you the long night through and grows no easier. By morning he is gone, and the boots stand by your feet with their laces tied.',
                    results: [{ kind: 'boots', how: 'given' }],
                },
                attack: {
                    id: 'third-attack',
                    line: 'He gives up at once and holds out his coin in both hands and does not raise his eyes.',
                    results: [{ kind: 'shillings', amount: 10 }],
                },
                greet: {
                    id: 'third-greet',
                    line: 'You talk until light. He tells you the town wagered last winter on which of its poor would first sell his bed, and that he won. You find in the hearing something you no longer care to carry.',
                    results: [{ kind: 'remove-card', count: 1, second: { kind: 'shillings', amount: 12, line: 'You talk until light. You carry nothing you can spare, and he sees it, and pays you from his winnings to forget what he has told you of his neighbours.' } }],
                },
            },
        },
    ],
};

/** The walled manor's: he carries the Lamplighter's Boots. */
const THE_NIGHT_SELLER: Visitor = {
    kind: 'village',
    id: 'night-seller',
    name: 'The Night-Seller',
    nodeId: 'bw-m5',
    bootsId: 'lamplighter',
    nights: [
        {
            arriving: 'A man stands at your bedside holding your candle close to his eye, reading the marks down its side. Light is sold by the night, inland as well as on the coast.',
            answers: {
                rest: {
                    id: 'first-rest',
                    line: 'He takes the price of the candle from your purse, and one mark over, as is done to guests, and chalks it on his slate where all who sleep here after may read what you would bear.',
                    results: [{ kind: 'shillings', amount: -4 }],
                },
                attack: {
                    id: 'first-attack',
                    line: 'He does not run. He sets down the candle with care, that none of it be wasted, and turns to you, and under the hem of his coat are a pair of tall boots.',
                    results: [{ kind: 'fight', foe: 'night-seller', prize: { kind: 'boots', how: 'won' } }],
                },
                greet: {
                    id: 'first-greet',
                    line: 'You pinch out the flame before he can price another hour of it. He stands in the dark with his mouth working, for it was the last thing in the room he knew how to reckon. Something of yours is keener.',
                    results: [{ kind: 'upgrade', choose: 'random', second: { kind: 'shillings', amount: 5, line: 'You put out the candle. There is nothing of yours the dark can better. He leaves a coin on the sill for the unburnt wax and goes.' } }],
                },
            },
        },
        {
            arriving: 'A man comes with a long candle unburnt under his arm. He has a whole night to sell and he asks if you will look at it.',
            answers: {
                rest: {
                    id: 'second-rest',
                    line: 'He sits down by you unasked and leaves the wick cold to spare it. He does not stir for the chill. By morning something of his sharpness has got into you.',
                    results: [{ kind: 'next-fight', effect: 'thorns', amount: 2 }],
                },
                attack: {
                    id: 'second-attack',
                    line: 'He runs with the candle held to his breast, and his purse falls on the stair behind him.',
                    results: [{ kind: 'shillings', amount: 10 }],
                },
                greet: {
                    id: 'second-greet',
                    line: 'He opens his sack on a pair of boots soled for long stairs. He will not say whose they were. He has passed three cold sleepers to come to a purse that can pay five and twenty shillings.',
                    results: [{ kind: 'boots', how: 'sale', price: 25 }],
                },
            },
        },
        {
            arriving: 'A man sets a candle burnt down to the last mark upon your floor and sits beside it to watch it out.',
            answers: {
                rest: {
                    id: 'third-rest',
                    line: 'When you wake the wick is drowned and the man is gone and the boots stand by your feet. He has chalked their price on the sole, that you may know all your days what you did not pay.',
                    results: [{ kind: 'boots', how: 'given' }],
                },
                attack: {
                    id: 'third-attack',
                    line: 'He gives up his stock without a word and lays two small flasks upon the blanket.',
                    results: [{ kind: 'flask', count: 2 }],
                },
                greet: {
                    id: 'third-greet',
                    line: 'He sits with you after the flame is done, and he does not know what to call an hour that nobody pays for. He asks twice if there is surely nothing owing, and then presses a gift on you.',
                    results: [{ kind: 'free-card' }],
                },
            },
        },
    ],
};

/** A village with no visitor of its own here draws a common one. */
const VISITORS: Partial<Record<MapName, readonly Visitor[]>> = {
    breakwater: [OFFERING_BEARER, SWIMMER, DOOR_TAKER, SALVAGE_PEDLAR, LODGER, WRECKERS_LOOKOUT, THE_STAKEHOLDER, THE_NIGHT_SELLER],
};

/** The visitors of a map, empty where none are written. */
export function visitorsFor(map: MapName): readonly Visitor[] {
    return VISITORS[map] ?? [];
}
