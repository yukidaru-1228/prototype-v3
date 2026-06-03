"use client";

import React, { useState } from "react";
import { ScheduleEvent } from "../lib/types";

type CalendarProps = {
  events: ScheduleEvent[];
  onEventClick: (event: ScheduleEvent) => void;
};

export default function Calendar({ events, onEventClick }: CalendarProps) {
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

  // 特定の日付の予定を取得する
  const getEventsForDate = (date: Date) => {
    const dateString = formatDate(date);
    return events.filter((event) => event.date === dateString);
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
          const dateEvents = getEventsForDate(date);
          const currentMonth = isCurrentMonth(date);
          const today = isToday(date);

          return (
            <div
              key={index}
              className={`min-h-[85px] md:min-h-[110px] p-2 flex flex-col transition-colors duration-200 ${
                currentMonth
                  ? "bg-card-bg"
                  : "bg-secondary-bg/50 text-secondary/70"
              }`}
            >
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
                {dateEvents
                  .sort((a, b) => (a.startTime || "00:00").localeCompare(b.startTime || "00:00"))
                  .map((event) => (
                    <button
                      key={event.id}
                      onClick={() => onEventClick(event)}
                      className="w-full text-left px-2 py-1 text-[10px] md:text-xs rounded-lg bg-accent/10 hover:bg-accent/20 border border-accent/20 text-accent transition-all duration-200 truncate block shadow-sm hover:scale-[1.01]"
                      title={`${event.startTime || "終日"} ${event.title}`}
                    >
                      <div className="font-semibold flex items-center gap-1">
                        {event.startTime && (
                          <span className="opacity-75 flex-shrink-0">
                            {event.startTime}
                          </span>
                        )}
                        <span className="truncate">{event.title}</span>
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
