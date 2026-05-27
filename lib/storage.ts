import { ScheduleEvent } from './types';

const STORAGE_KEY = 'schedule_events';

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
  const filtered = events.filter(e => e.id !== id);
  saveEvents(filtered);
};
