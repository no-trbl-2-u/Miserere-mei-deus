/**
 * The two who come back: each village's own visitor, a different night each
 * time until the player has the boots. One answer a night gives them. The
 * words are drafts for T.
 */

import type { Visitor } from './restvisit.types';

/** The harbour town's: he carries the Gambler's Boots. */
export const THE_STAKEHOLDER: Visitor = {
    kind: 'village',
    id: 'stakeholder',
    name: 'The Stakeholder',
    nodeId: 'bw-t4',
    bootsId: 'gamblers',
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
                    results: [{ kind: 'flask', count: 1, second: { kind: 'shillings', amount: 3 } }],
                },
                greet: {
                    id: 'first-greet',
                    line: 'He was paid his stake in a pair of boots, which another man put up when his coin was gone and walked home without. He will part with them for five and twenty shillings.',
                    results: [{ kind: 'boots', how: 'sale', price: 25 }],
                },
            },
        },
        {
            arriving: 'The thin man is back, and behind him on the stair comes another in his stockings who says the wager was not fairly counted. Neither one will leave.',
            answers: {
                rest: {
                    id: 'second-rest',
                    line: 'They settle it in the lane while the shutters open a finger up and down the street, and the town lays fresh coin on which of them will rise. Something of yours is the better by morning.',
                    results: [{ kind: 'upgrade', choose: 'random', second: { kind: 'shillings', amount: 9 } }],
                },
                attack: {
                    id: 'second-attack',
                    line: 'The man who lost is a picker of wrecks, and the boots are on his feet. He does not mean to part with them a second time.',
                    results: [{ kind: 'fight', foe: 'wreck-picker', prize: { kind: 'boots', how: 'won' } }],
                },
                greet: {
                    id: 'second-greet',
                    line: 'You hear them both and judge between them. The man who lost thanks you for hearing him, which none in the town has done, and sets one of your dice to rights with great care. He walks home in his stockings.',
                    results: [{ kind: 'hone-die', second: { kind: 'shillings', amount: 7 } }],
                },
            },
        },
        {
            arriving: 'The thin man comes once more. The wager is paid and closed and he cannot sleep for it, there being nothing now to wait upon.',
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
                    results: [{ kind: 'remove-card', count: 1, second: { kind: 'shillings', amount: 12 } }],
                },
            },
        },
    ],
};

/** The walled manor's: he carries the Lamplighter's Boots. */
export const THE_NIGHT_SELLER: Visitor = {
    kind: 'village',
    id: 'night-seller',
    name: 'The Night-Seller',
    nodeId: 'bw-m5',
    bootsId: 'lamplighters',
    nights: [
        {
            arriving: 'A man stands at your bedside holding your candle close to his eye, reading the marks down its side. Light is sold by the night, inland as well as on the coast.',
            answers: {
                rest: {
                    id: 'first-rest',
                    line: 'He takes the price of the candle from your purse, and one mark over, as is done to guests, and chalks it on his slate where all who sleep here after may read what you would bear. You sleep.',
                    results: [{ kind: 'shillings', amount: -4 }],
                    healCertain: true,
                },
                attack: {
                    id: 'first-attack',
                    line: 'He does not run. He sets down the candle with care, that none of it be wasted, and turns to you, and under the hem of his coat are a pair of tall boots.',
                    results: [{ kind: 'fight', foe: 'night-seller', prize: { kind: 'boots', how: 'won' } }],
                },
                greet: {
                    id: 'first-greet',
                    line: 'You pinch out the flame before he can price another hour of it. He stands in the dark with his mouth working, for it was the last thing in the room he knew how to reckon. Something of yours is keener.',
                    results: [{ kind: 'upgrade', choose: 'random', second: { kind: 'shillings', amount: 5 } }],
                },
            },
        },
        {
            arriving: 'He has come again with a long candle unburnt under his arm. He has a whole night to sell and he asks if you will look at it.',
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
            arriving: 'The candle he carries is burnt down to the last mark. He sets it on the floor and sits beside it to watch it out.',
            answers: {
                rest: {
                    id: 'third-rest',
                    line: 'When you wake the wick is drowned and the man is gone and the boots stand by your feet. He has chalked their price on the sole, that you may know all your days what you did not pay.',
                    results: [{ kind: 'boots', how: 'given' }],
                },
                attack: {
                    id: 'third-attack',
                    line: 'He gives up his stock without a word and lays two small flasks upon the blanket.',
                    results: [{ kind: 'flask', count: 2, second: { kind: 'shillings', amount: 6 } }],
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

export const VILLAGE_VISITORS: readonly Visitor[] = [THE_STAKEHOLDER, THE_NIGHT_SELLER];
