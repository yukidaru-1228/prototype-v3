"use client";

import React, { useState } from "react";
import { ScheduleEvent, EventGroup } from "../lib/types";
import { getDayBusyness, getBusynessColor } from "../lib/storage";

type CalendarProps = {
  events: ScheduleEvent[];
  groups: EventGroup[];
  onEventClick: (event: ScheduleEvent) => void;
  onGroupClick: (group: EventGroup) => void;
};

export default function Calendar({ events, groups, onEventClick, onGroupClick }: CalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth(); // 0-indexed

  // 月の最初の日と最後の日を取得
  const firstDayOfMonth = new Date(year, month, 1);

  // カレンダー表示用の開始日（日曜始まり）
  const startDayOfWeek = firstDayOfMonth.getDay(); // 0 (日) ~ 6 (土)
  const startDate = new Date(year, month, 1 - startDayOfWeek);

  // 6週間分 (42日) の日付を生成
  const calendarDays: Date[] = [];
  const tempDate = new Date(startDate);
  for (let i = 0; i < 42; i++) {
    calendarDays.push(new Date(tempDate));
    tempDate.setDate(tempDate.getDate() + 1);
  }

  const prevMonth = () => {
    setCurrentDate(new Date(year, month - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(year, month + 1, 1));
  };

  const goToday = () => {
    setCurrentDate(new Date());
  };

  const formatDate = (date: Date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return (
      date.getDate() === today.getDate() &&
      date.getMonth() === today.getMonth() &&
      date.getFullYear() === today.getFullYear()
    );
  };

  const isCurrentMonth = (date: Date) => {
    return date.getMonth() === month;
  };

  const weekdays = ["日", "月", "火", "水", "木", "金", "土"];

  // 特定の日付に属するグループと単体イベントを取得してソートする
  const getDayItems = (date: Date) => {
    const dateStr = formatDate(date);
    const dayGroups = groups.filter((g) => g.date === dateStr);
    const daySoloEvents = events.filter((e) => e.date === dateStr && !e.groupId);

    const getStartTime = (item: { type: "group" | "event"; data: any }) => {
      if (item.type === "event") {
        return item.data.startTime || "00:00";
      } else {
        const groupEvents = events.filter((e) => e.groupId === item.data.id);
        if (groupEvents.length === 0) return "00:00";
        const startTimes = groupEvents.map((e) => e.startTime).filter(Boolean).sort();
        return startTimes[0] || "00:00";
      }
    };

    const items: Array<{ type: "group" | "event"; data: any }> = [
      ...dayGroups.map((g) => ({ type: "group" as const, data: g })),
      ...daySoloEvents.map((e) => ({ type: "event" as const, data: e })),
    ];

    return items.sort((a, b) => getStartTime(a).localeCompare(getStartTime(b)));
  };

  return (
    <div className="w-full bg-card-bg border border-border rounded-3xl shadow-xl overflow-hidden animate-fadeIn">
      {/* カレンダーコントロール */}
      <div className="px-6 py-5 border-b border-border flex flex-col sm:flex-row justify-between items-center gap-4 bg-secondary-bg/50">
        <h2 className="text-xl font-bold text-primary flex items-center gap-2">
          <span className="text-accent">
            {year}年
          </span>
          <span>{month + 1}月</span>
        </h2>
        <div className="flex items-center gap-2">
          <button
            onClick={goToday}
            className="px-4 py-2 text-sm font-medium text-primary hover:bg-secondary-bg border border-border rounded-xl transition-all duration-200"
          >
            今日
          </button>
          <div className="flex bg-secondary-bg p-1 rounded-xl">
            <button
              onClick={prevMonth}
              className="p-2 text-secondary hover:bg-card-bg rounded-lg transition-all duration-200"
              title="前月"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 19l-7-7 7-7"
                ></path>
              </svg>
            </button>
            <button
              onClick={nextMonth}
              className="p-2 text-secondary hover:bg-card-bg rounded-lg transition-all duration-200"
              title="翌月"
            >
              <svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M9 5l7 7-7 7"
                ></path>
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* 曜日ヘッダー */}
      <div className="grid grid-cols-7 border-b border-border text-center py-3 bg-secondary-bg/30">
        {weekdays.map((day, idx) => (
          <div
            key={day}
            className={`text-xs font-bold uppercase tracking-wider ${
              idx === 0
                ? "text-danger"
                : idx === 6
                ? "text-accent"
                : "text-secondary"
            }`}
          >
            {day}
          </div>
        ))}
      </div>

      {/* 日付グリッド */}
      <div className="grid grid-cols-7 divide-x divide-y divide-border border-t border-border">
        {calendarDays.map((date, index) => {
          const currentMonth = isCurrentMonth(date);
          const today = isToday(date);
          const dayItems = getDayItems(date);
          const dateStr = formatDate(date);
          const busynessScore = getDayBusyness(dateStr);
          const busynessColor = getBusynessColor(busynessScore);

          return (
            <div
              key={index}
              className={`min-h-[85px] md:min-h-[110px] p-2 flex flex-col transition-colors duration-200 relative ${
                currentMonth
                  ? "bg-card-bg"
                  : "bg-secondary-bg/50 text-secondary/70"
              }`}
            >
              {/* ヒートマップ背景色 (opacity 0.25) */}
              {busynessScore > 0 && (
                <div 
                  className="absolute inset-0 pointer-events-none"
                  style={{
                    backgroundColor: busynessColor,
                    opacity: 0.25
                  }}
                />
              )}

              {/* 日付コンテンツ */}
              <div className="relative z-10 flex flex-col flex-1">
                {/* 日付番号 */}
                <div className="flex justify-between items-center mb-1">
                  <span
                    className={`flex items-center justify-center w-6 h-6 text-xs font-semibold rounded-full ${
                      today
                        ? "bg-accent text-accent-text shadow-md shadow-accent/20"
                        : currentMonth
                        ? date.getDay() === 0
                          ? "text-danger"
                          : date.getDay() === 6
                          ? "text-accent"
                          : "text-primary"
                        : "text-secondary"
                    }`}
                  >
                    {date.getDate()}
                  </span>
                </div>

                {/* 日付ごとの予定リスト */}
                <div className="flex-1 space-y-1 overflow-y-auto max-h-[70px] md:max-h-[90px] pr-0.5 scrollbar-thin">
                  {dayItems.map((item) => {
                    if (item.type === "group") {
                      const group = item.data;
                      return (
                        <button
                          key={group.id}
                          onClick={() => onGroupClick(group)}
                          style={{
                            backgroundColor: group.color + "20",
                            borderColor: group.color + "40",
                            color: group.color,
                          }}
                          className="w-full text-left px-2 py-1 text-[10px] md:text-xs rounded-lg border transition-all duration-200 truncate block shadow-sm hover:scale-[1.01]"
                          title={`グループ: ${group.title}`}
                        >
                          <div className="font-semibold flex items-center gap-1">
                            <span className="text-[8px] px-1 bg-white/70 dark:bg-slate-900/70 border border-current rounded font-medium scale-90">G</span>
                            <span className="truncate">{group.title}</span>
                          </div>
                        </button>
                      );
                    } else {
                      const event = item.data;
                      return (
                        <button
                          key={event.id}
                          onClick={() => onEventClick(event)}
                          className="w-full text-left px-2 py-1 text-[10px] md:text-xs rounded-lg bg-secondary-bg hover:bg-secondary-bg/80 border border-border text-primary transition-all duration-200 truncate block shadow-sm hover:scale-[1.01]"
                          title={`予定: ${event.startTime || "終日"} ${event.title}`}
                        >
                          <div className="font-semibold flex items-center gap-1">
                            {event.startTime && (
                              <span className="opacity-75 flex-shrink-0 text-[9px]">
                                {event.startTime}
                              </span>
                            )}
                            <span className="truncate">{event.title}</span>
                          </div>
                        </button>
                      );
                    }
                  })}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* 凡例の追加 */}
      <div className="px-6 py-4 border-t border-border flex items-center justify-end bg-secondary-bg/20">
        <div className="flex items-center gap-2 text-xs font-semibold text-secondary">
          <span>空いている 🟢</span>
          <div className="w-24 h-2 rounded-full bg-gradient-to-r from-emerald-500 via-amber-400 to-rose-500" />
          <span>🔴 詰まっている</span>
        </div>
      </div>
    </div>
  );
}
