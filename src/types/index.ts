export type PageId = 'home' | 'photos' | 'notes' | 'messages' | 'calendar' | 'places';

export interface Photo {
  id: string;
  url: string;
  caption?: string;
  date: string;
  author: 'me' | 'partner';
}

export interface Note {
  id: string;
  title: string;
  content: string;
  date: string;
  author: 'me' | 'partner';
  pinned?: boolean;
}

export interface Message {
  id: string;
  content: string;
  date: string;
  author: 'me' | 'partner';
  read: boolean;
}

export interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  description?: string;
  type: 'anniversary' | 'meeting' | 'memory' | 'custom';
  recurring?: boolean;
}

export interface Place {
  id: string;
  name: string;
  address: string;
  memory: string;
  date: string;
  imageUrl?: string;
}

export interface CountdownTarget {
  date: string;
  label: string;
}
