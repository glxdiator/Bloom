export type AgeGroup = 'adult' | 'teen' | 'under14';
export type Level = 'low' | 'medium' | 'high';
export type Tab = 'home' | 'chat' | 'exercises' | 'mood' | 'me';
export type View =
  | 'welcome' | 'blocked' | 'consent'
  | Tab
  | 'howToStart' | 'checkNote' | 'joining' | 'humanChat' | 'receipt';
export type ChipId = 'breathing' | 'talk' | 'grounding' | 'breatheWithMe';
/** 'breathing' is the default calm pace; box and sigh are the other breathing paces. */
export type Exercise = 'breathing' | 'box' | 'sigh' | 'grounding';
export type Suggest = 'breathing' | 'grounding' | 'handover';

export type Message = {
  id: string;
  at: number;
  from: 'bloom' | 'user' | 'maria' | 'counsellor';
  text?: string;
  chips?: ChipId[];
  card?: 'checkin' | 'urgent';
  answered?: boolean;
};

export type NoteLine = { id: string; text: string; checked: boolean };

export type Handover = {
  mode: 'note' | 'fresh';
  lines: NoteLine[];
  includeMood: boolean;
  includeName: boolean;
  firstName: string;
  sentAt: number | null;
  joined: boolean;
  with: 'maria' | 'counsellor';
  thread: Message[];
};

export type MoodValue = 1 | 2 | 3 | 4 | 5;
export type MoodEntry = { date: string; value: MoodValue; note?: string };

export type AppState = {
  view: View;
  ageGroup: AgeGroup | null;
  consentGiven: boolean;
  demoMode: boolean;
  messages: Message[];
  level: Level;
  mediumTurns: number;
  shown: { checkin: boolean; urgent: boolean };
  handover: Handover | null;
  mood: MoodEntry[];
  sosContact: { name: string; phone: string } | null;
  wearable: { connected: boolean };
  smiles: string[]; // news stories the user hearted, on this device only
};

export type Reply = { reply: string; level: Level; suggest: Suggest[]; chips?: ChipId[] };
