// Story state and puzzle logic for The Lantern Keeper's Last Night.
// One clear chain: oil and matches from the cottage, up to the lamp room,
// fill the lamp, light it, crank the lens, and the ship comes safe home.
// Biscuit the cat remembers what you have done and comments on it.

export function newState() {
  return {
    scene: 'cottage', // cottage | lamp | ending
    keeperX: 600,
    targetX: null,
    facing: 1,
    walking: false,
    pending: null, // hotspot id to use on arrival
    hasOil: false,
    hasMatches: false,
    drawerOpen: false,
    readLog: false,
    lampFilled: false,
    lampLit: false,
    lensTurning: false,
    catAwake: false,
    catTalks: 0,
    shipNear: 0.25,
    dialogue: {
      who: 'ELIAS',
      text: 'The lamp went out in the storm, and a ship is feeling for the rocks. Oil, matches, then up the stairs. Quickly now.',
    },
    objective: 'Relight the lamp before the ship reaches the rocks',
    finished: false,
  };
}

export function say(state, who, text) {
  state.dialogue = { who, text };
}

// Hotspots: id, label, click box, and where Elias stands to use it.
export const HOTSPOTS = {
  cottage: [
    { id: 'fireplace', label: 'Fireplace', x: 96, y: 252, w: 252, h: 252, stand: 330 },
    { id: 'oil', label: 'Oil can', x: 352, y: 452, w: 84, h: 104, stand: 420 },
    { id: 'logbook', label: 'Logbook', x: 500, y: 352, w: 100, h: 56, stand: 560 },
    { id: 'drawer', label: 'Desk drawer', x: 590, y: 428, w: 160, h: 72, stand: 660 },
    { id: 'painting', label: 'Painting', x: 726, y: 58, w: 152, h: 96, stand: 800 },
    { id: 'cat', label: 'Biscuit the cat', x: 940, y: 500, w: 140, h: 104, stand: 884 },
    { id: 'window', label: 'Round window', x: 892, y: 87, w: 236, h: 236, stand: 950 },
    { id: 'door', label: 'Door to the lamp', x: 1090, y: 218, w: 124, h: 300, stand: 1064 },
  ],
  lamp: [
    { id: 'stairs', label: 'Stairs down', x: 66, y: 372, w: 150, h: 200, stand: 268 },
    { id: 'lamp', label: 'The great lamp', x: 520, y: 160, w: 240, h: 300, stand: 452 },
    { id: 'crank', label: 'Lens crank', x: 884, y: 400, w: 136, h: 140, stand: 858 },
    { id: 'ship', label: 'The ship', x: 240, y: 396, w: 220, h: 110, stand: 380 },
  ],
  ending: [],
};

export function inventory(state) {
  const items = [];
  if (state.hasOil) items.push({ id: 'oil', label: 'Oil can' });
  if (state.hasMatches) items.push({ id: 'matches', label: 'Matches' });
  if (state.readLog) items.push({ id: 'log', label: 'Logbook note' });
  return items;
}

function catLine(state) {
  state.catAwake = true;
  state.catTalks += 1;
  if (state.lampLit) return 'Biscuit purrs like a small engine. Even she knows what a lit lamp means.';
  if (state.hasOil && state.hasMatches) return 'Biscuit looks from the oil can to the stairs. "Yes, yes. I am going," I tell her.';
  if (state.hasOil) return 'Biscuit sniffs the oil can and sneezes. Matches, Elias. A lamp wants matches too.';
  if (state.hasMatches) return 'Biscuit bats at the matchbox. No, love. Oil first, or the wick burns dry.';
  if (state.catTalks === 1) return 'Biscuit opens one green eye. Thirty years she has supervised this light, or so she believes.';
  return 'Biscuit sighs the way only a cat who has seen every storm can sigh.';
}

// Use a hotspot. Mutates state, sets the dialogue line, returns nothing.
export function useHotspot(state, id) {
  if (state.scene === 'cottage') {
    switch (id) {
      case 'oil':
        if (!state.hasOil) {
          state.hasOil = true;
          say(state, 'ELIAS', 'The good lamp oil, full to the brim. One thing found. Now matches.');
        } else say(state, 'ELIAS', 'I have the oil already. It sloshes like a small, hopeful sea.');
        break;
      case 'drawer':
        if (!state.drawerOpen) {
          state.drawerOpen = true;
          say(state, 'ELIAS', 'The desk drawer sticks, then gives. And there — the matchbox, dry as a sermon.');
        } else if (!state.hasMatches) {
          state.hasMatches = true;
          say(state, 'ELIAS', 'Matches, taken. Oil and fire, both in hand. Up the stairs, Elias.');
        } else say(state, 'ELIAS', 'Nothing left in the drawer but string, buttons, and forty years of tide tables.');
        break;
      case 'logbook':
        if (!state.readLog) {
          state.readLog = true;
          say(state, 'ELIAS', 'My own hand, last winter: "Fill before you light. Crank the lens after. Never trust a calm sea."');
        } else say(state, 'ELIAS', '"Fill before you light. Crank the lens after." I wrote it. I had better obey it.');
        break;
      case 'cat':
        say(state, 'BISCUIT', catLine(state));
        break;
      case 'fireplace':
        say(state, 'ELIAS', 'A good fire, but it lights one room. The ship needs the big lamp, not my hearth.');
        break;
      case 'painting':
        say(state, 'ELIAS', 'My wife painted her in the summer of the calm. The light has never once looked that peaceful since.');
        break;
      case 'window':
        say(state, 'ELIAS', state.shipNear > 0.6
          ? 'There she is — sails white in the murk, closer than I like. No more dawdling.'
          : 'Rain on the glass, and somewhere out there a ship is listening for a light that is not there.');
        break;
      case 'door':
        state.scene = 'lamp';
        state.keeperX = 300;
        state.targetX = null;
        say(state, 'ELIAS', 'Up we go. Mind the iron steps, and mind the dark most of all.');
        break;
    }
  } else if (state.scene === 'lamp') {
    switch (id) {
      case 'stairs':
        state.scene = 'cottage';
        state.keeperX = 1020;
        state.targetX = null;
        say(state, 'ELIAS', 'Back down to the cottage. Biscuit will have opinions about this.');
        break;
      case 'lamp':
        if (state.lampLit) {
          say(state, 'ELIAS', 'She burns steady and bright. Now the lens must turn, or she is only a candle in a tower.');
        } else if (!state.lampFilled) {
          if (state.hasOil) {
            state.lampFilled = true;
            say(state, 'ELIAS', 'Oil poured slow and careful, not a drop wasted. Now — a match, and a steady hand.');
          } else {
            say(state, 'ELIAS', 'The lamp is dry as bone. No oil, no light. The can is down in the cottage.');
          }
        } else if (state.hasMatches) {
          state.lampLit = true;
          say(state, 'ELIAS', 'There. There she is. Thirty years, and it still feels like the first lighting.');
        } else {
          say(state, 'ELIAS', 'Filled and ready, but I have nothing to light her with. Matches, downstairs, in the drawer.');
        }
        break;
      case 'crank':
        if (!state.lampLit) {
          say(state, 'ELIAS', 'Cranking a dark lens turns nothing but my own hopes. Light the lamp first.');
        } else if (!state.lensTurning) {
          state.lensTurning = true;
          state.finished = true;
          say(state, 'ELIAS', 'Round she goes, sweeping the water. See it, ship. See it and come safe home.');
        }
        break;
      case 'ship':
        say(state, 'ELIAS', state.lampLit
          ? 'Her lanterns swing toward the beam. She has seen us. She is turning for the channel.'
          : 'White sails, too close to the teeth of the reef. Hold on, whoever you are. Hold on.');
        break;
    }
  }
}

export function objectiveFor(state) {
  if (state.finished) return 'The light is turning. The ship is safe.';
  if (state.lampLit) return 'Crank the lens so the beam sweeps the water';
  if (state.lampFilled) return 'Light the lamp with the matches';
  if (state.scene === 'lamp' && state.hasOil) return 'Fill the great lamp with oil';
  if (state.hasOil && state.hasMatches) return 'Go through the door, up to the lamp room';
  if (state.hasOil) return 'Find matches — try the desk drawer';
  if (state.hasMatches) return 'Find the oil can by the fireplace';
  return 'Relight the lamp before the ship reaches the rocks';
}
