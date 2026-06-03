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
