import type { DayPeriod } from '../simulation/clock';
import { residentById } from './residents';
import type { NpcId } from './types';

export type Conversation = {
  npcId: NpcId;
  name: string;
  lines: string[];
  index: number;
};

const LINES: Record<
  NpcId,
  { greetings: Record<DayPeriod, string>; any: string[]; byPeriod: Record<DayPeriod, string[]> }
> = {
  rowan: {
    greetings: {
      morning: 'Morning. I am Rowan, from the coral cottage.',
      day: 'Hello. I am Rowan, from the coral cottage.',
      sunset: 'Good evening. I am Rowan, from the coral cottage.',
      night: 'Hello. I am Rowan, from the coral cottage.',
    },
    any: [
      'The plaza stones hold the day’s warmth longer than the path.',
      'If a board sings when you tap it, it is ready to be used.',
    ],
    byPeriod: {
      morning: ['I am just out to check the cottage trim before the sun climbs.'],
      day: ['The village is busy in its quiet way. I like that.'],
      sunset: ['I should head back before the lanterns take over.'],
      night: ['The coral door is warm from the day. I stay close to it after dusk.'],
    },
  },
  mira: {
    greetings: {
      morning: 'Morning. Mira, from the butter cottage. The garden is listening.',
      day: 'Hello there. Mira, from the butter cottage. The garden is listening.',
      sunset: 'Good evening. Mira, from the butter cottage. The garden is listening.',
      night: 'Hello. Mira, from the butter cottage. The garden is listening.',
    },
    any: [
      'A flower opens when it is ready, not when we ask.',
      'I keep a little soil on my sleeves. It feels like company.',
    ],
    byPeriod: {
      morning: ['The sprouts lean toward the first light. I come out to greet them.'],
      day: ['This is a good hour to wander the beds and the plaza edge.'],
      sunset: ['The garden cools quickly. I am walking home while the sky is still gold.'],
      night: ['I stay by the butter door after dark. The beds can rest.'],
    },
  },
  theo: {
    greetings: {
      morning: 'Morning. Theo Wren, from the lilac cottage.',
      day: 'Hello. Theo Wren, from the lilac cottage.',
      sunset: 'Good evening. Theo Wren, from the lilac cottage.',
      night: 'Hello. Theo Wren, from the lilac cottage.',
    },
    any: [
      'I read the clouds the way other people read signs.',
      'The cupola catches the last light before the rest of the roof does.',
    ],
    byPeriod: {
      morning: ['I step out early to see which way the birds have gone.'],
      day: ['A slow walk around the lilac side keeps a thought from sitting still.'],
      sunset: ['Gold light is my favourite page. Then I turn toward home.'],
      night: ['I keep to the lilac step at night. The plaza can wait until morning.'],
    },
  },
};

export function dialogueFor(id: NpcId, period: DayPeriod): string[] {
  const set = LINES[id];
  return [set.greetings[period], ...set.byPeriod[period], ...set.any];
}

export function openConversation(id: NpcId, period: DayPeriod): Conversation {
  const resident = residentById(id);
  return {
    npcId: id,
    name: resident?.name ?? id,
    lines: dialogueFor(id, period),
    index: 0,
  };
}

/** Advance one line. Returns null when the conversation should close. */
export function advanceConversation(conversation: Conversation): Conversation | null {
  if (conversation.index + 1 >= conversation.lines.length) return null;
  return { ...conversation, index: conversation.index + 1 };
}

export function closeConversation(): null {
  return null;
}

export function currentLine(conversation: Conversation): string {
  return conversation.lines[conversation.index] ?? '';
}
