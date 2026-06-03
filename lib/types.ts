export type ScheduleEvent = {
  id: string;           // crypto.randomUUID()などで生成
  title: string;
  date: string;         // YYYY-MM-DD
  startTime: string;    // HH:MM（空文字可）
  endTime: string;      // HH:MM（空文字可）
  location: string;
  memo: string;
  groupId?: string;     // グループID（任意）
  createdAt: string;    // ISO 8601
};

export type EventGroup = {
  id: string;           // crypto.randomUUID()で生成
  title: string;        // 例：「太郎と遊ぶ」
  date: string;         // YYYY-MM-DD
  persons: string[];    // 一緒にいる人の名前 例：["太郎"]
  color: string;        // グループ識別カラー 例："#3b82f6"
  eventIds: string[];   // 紐づくScheduleEventのid
  createdAt: string;    // ISO 8601
};
