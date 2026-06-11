import { ScheduleEvent, EventGroup } from './types';

const STORAGE_KEY = 'schedule_events';
const GROUP_STORAGE_KEY = 'schedule_groups';

export const GROUP_COLORS = [
  "#3b82f6", // blue
  "#10b981", // green
  "#f59e0b", // amber
  "#ef4444", // red
  "#8b5cf6", // purple
  "#ec4899", // pink
];

// --- Events Storage ---
export const getEvents = (): ScheduleEvent[] => {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error('Failed to parse schedule events', e);
    return [];
  }
};

export const saveEvents = (events: ScheduleEvent[]): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events));
};

export const addEvent = (event: Omit<ScheduleEvent, 'id' | 'createdAt'>): ScheduleEvent => {
  const events = getEvents();
  const newEvent: ScheduleEvent = {
    ...event,
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
    createdAt: new Date().toISOString(),
  };
  events.push(newEvent);
  saveEvents(events);
  return newEvent;
};

export const addEvents = (newEvents: Omit<ScheduleEvent, 'id' | 'createdAt'>[]): ScheduleEvent[] => {
  const events = getEvents();
  const addedEvents = newEvents.map(event => ({
    ...event,
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
    createdAt: new Date().toISOString(),
  }));
  const updatedEvents = [...events, ...addedEvents];
  saveEvents(updatedEvents);
  return addedEvents;
};

export const updateEvent = (updatedEvent: ScheduleEvent): void => {
  const events = getEvents();
  const index = events.findIndex(e => e.id === updatedEvent.id);
  if (index !== -1) {
    events[index] = updatedEvent;
    saveEvents(events);
  }
};

export const deleteEvent = (id: string): void => {
  const events = getEvents();
  const targetEvent = events.find(e => e.id === id);
  const filtered = events.filter(e => e.id !== id);
  saveEvents(filtered);

  // 紐づくグループがある場合、グループのeventIdsからも削除
  if (targetEvent?.groupId) {
    const groups = getGroups();
    const groupIndex = groups.findIndex(g => g.id === targetEvent.groupId);
    if (groupIndex !== -1) {
      groups[groupIndex].eventIds = groups[groupIndex].eventIds.filter(eventId => eventId !== id);
      saveGroups(groups);
    }
  }
};

// --- Groups Storage ---
export const getGroups = (): EventGroup[] => {
  if (typeof window === 'undefined') return [];
  const data = localStorage.getItem(GROUP_STORAGE_KEY);
  if (!data) return [];
  try {
    return JSON.parse(data);
  } catch (e) {
    console.error('Failed to parse schedule groups', e);
    return [];
  }
};

export const saveGroups = (groups: EventGroup[]): void => {
  if (typeof window === 'undefined') return;
  localStorage.setItem(GROUP_STORAGE_KEY, JSON.stringify(groups));
};

export const saveGroup = (group: EventGroup): void => {
  const groups = getGroups();
  const index = groups.findIndex(g => g.id === group.id);
  if (index !== -1) {
    groups[index] = group;
  } else {
    groups.push(group);
  }
  saveGroups(groups);
};

export const deleteGroup = (id: string, deleteAssociatedEvents: boolean = true): void => {
  const groups = getGroups();
  const targetGroup = groups.find(g => g.id === id);
  if (!targetGroup) return;

  const filteredGroups = groups.filter(g => g.id !== id);
  saveGroups(filteredGroups);

  if (deleteAssociatedEvents) {
    const events = getEvents();
    const filteredEvents = events.filter(e => e.groupId !== id);
    saveEvents(filteredEvents);
  }
};

export const saveGroupWithEvents = (
  groupData: { title: string; date: string; persons: string[] },
  eventList: Omit<ScheduleEvent, 'id' | 'createdAt' | 'groupId'>[]
): { group: EventGroup; events: ScheduleEvent[] } => {
  const groups = getGroups();
  const events = getEvents();

  const groupId = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9);
  const colorIndex = groups.length % GROUP_COLORS.length;
  const color = GROUP_COLORS[colorIndex];

  const createdEvents: ScheduleEvent[] = eventList.map(e => ({
    ...e,
    id: typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).substring(2, 9),
    groupId,
    createdAt: new Date().toISOString()
  }));

  const createdGroup: EventGroup = {
    id: groupId,
    title: groupData.title,
    date: groupData.date,
    persons: groupData.persons,
    color,
    eventIds: createdEvents.map(e => e.id),
    createdAt: new Date().toISOString()
  };

  saveEvents([...events, ...createdEvents]);
  saveGroups([...groups, createdGroup]);

  return { group: createdGroup, events: createdEvents };
};

// --- Overlap and Busyness logic (v3) ---

// 2つの予定が時間的に重なっているか判定する
export function isOverlapping(
  dateA: string, startA: string, endA: string,
  dateB: string, startB: string, endB: string
): boolean {
  // 日付が違えば重複なし
  if (dateA !== dateB) return false;
  // 時刻が未設定の予定は終日扱いとし、同日なら重複候補とする
  if (!startA || !endA || !startB || !endB) return true;

  // "HH:MM" を分に変換
  const toMin = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return h * 60 + m;
  };
  const s1 = toMin(startA), e1 = toMin(endA);
  const s2 = toMin(startB), e2 = toMin(endB);

  // 重なり判定（端が接するだけは重複としない）
  return s1 < e2 && s2 < e1;
}

// 新しい予定と既存の全予定を照合し、重複する予定を返す
export function findConflicts(newEvent: Omit<ScheduleEvent, 'id' | 'createdAt'>): ScheduleEvent[] {
  const existing = getEvents(); // 既存の予定取得
  return existing.filter(ev =>
    isOverlapping(
      newEvent.date, newEvent.startTime, newEvent.endTime,
      ev.date, ev.startTime, ev.endTime
    )
  );
}

// 指定日の埋まり具合を0〜1で返す
export function getDayBusyness(date: string): number {
  const events = getEvents().filter(ev => ev.date === date);
  if (events.length === 0) return 0;

  // 時刻が設定された予定の合計時間（分）を算出
  let totalMinutes = 0;
  let allDayCount = 0;
  for (const ev of events) {
    if (ev.startTime && ev.endTime) {
      const toMin = (t: string) => {
        const [h, m] = t.split(":").map(Number);
        return h * 60 + m;
      };
      totalMinutes += Math.max(0, toMin(ev.endTime) - toMin(ev.startTime));
    } else {
      allDayCount++; // 終日予定は固定で2時間分とカウント
      totalMinutes += 120;
    }
  }
  // 活動時間帯を1日12時間（720分）と仮定して正規化
  return Math.min(1, totalMinutes / 720);
}

// 0（緑）〜1（赤）を緑→黄→赤のグラデーションで返す
export function getBusynessColor(score: number): string {
  if (score === 0) return "transparent"; // 予定なしは無色
  // HSL: 120度(緑) → 0度(赤)
  const hue = 120 - Math.round(120 * score);
  return `hsl(${hue}, 70%, 50%)`;
}
