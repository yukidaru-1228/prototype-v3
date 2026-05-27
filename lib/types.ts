export type ScheduleEvent = {
  id: string;           // crypto.randomUUID()で生成
  title: string;
  date: string;         // YYYY-MM-DD
  startTime: string;    // HH:MM（空文字可）
  endTime: string;      // HH:MM（空文字可）
  location: string;
  memo: string;
  createdAt: string;    // ISO 8601
};
