"use client";

import React, { useState } from "react";
import { ScheduleEvent, EventGroup } from "../lib/types";
import { getDayBusyness, getBusynessColor } from "../lib/storage";

type WeekCalendarProps = {
  events: ScheduleEvent[];
  groups: EventGroup[];
  onEventClick: (event: ScheduleEvent) => void;
  onGroupClick: (group: EventGroup) => void;
};

export default function WeekCalendar({ events, groups, onEventClick, onGroupClick }: WeekCalendarProps) {
  const [currentDate, setCurrentDate] = useState(new Date());

  // 月曜始まりの週の日付（7日間）を生成
  const getWeekDays = (date: Date): Date[] => {
    const temp = new Date(date);
    const day = temp.getDay();
    // 日曜(0)の場合は前週の月曜になってしまうのを防ぐため、月曜始まりにするための差分計算
    const diff = temp.getDate() - day + (day === 0 ? -6 : 1);
    const monday = new Date(temp.setDate(diff));

    const days: Date[] = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday);
      d.setDate(monday.getDate() + i);
      days.push(d);
    }
    return days;
  };

  const weekDays = getWeekDays(currentDate);

  const prevWeek = () => {
    const nextDate = new Date(currentDate);
    nextDate.setDate(currentDate.getDate() - 7);
    setCurrentDate(nextDate);
  };

  const nextWeek = () => {
    const nextDate = new Date(currentDate);
    nextDate.setDate(currentDate.getDate() + 7);
    setCurrentDate(nextDate);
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

  const weekdaysStr = ["日", "月", "火", "水", "木", "金", "土"];

  // 特定の日付に属するグループと単体イベントを取得してソートする
  const getDayItems = (date: Date) => {
    const dateStr = formatDate(date);
    
    // この日付に属するグループ
    const dayGroups = groups.filter((g) => g.date === dateStr);
    
    // この日付に属する単体イベント（グループIDを持たない）
    const daySoloEvents = events.filter((e) => e.date === dateStr && !e.groupId);

    // 各アイテムの「代表開始時間」を特定するためのヘルパー
    const getStartTime = (item: { type: "group" | "event"; data: any }) => {
      if (item.type === "event") {
        return item.data.startTime || "00:00";
      } else {
        // グループの場合は、属するイベントのうち最も早い開始時刻を取得
        const groupEvents = events.filter((e) => e.groupId === item.data.id);
        if (groupEvents.length === 0) return "00:00";
        const startTimes = groupEvents
          .map((e) => e.startTime)
          .filter(Boolean)
          .sort();
        return startTimes[0] || "00:00";
      }
    };

    const items: Array<{ type: "group" | "event"; data: any }> = [
      ...dayGroups.map((g) => ({ type: "group" as const, data: g })),
      ...daySoloEvents.map((e) => ({ type: "event" as const, data: e })),
    ];

    // 時間順にソート
    return items.sort((a, b) => getStartTime(a).localeCompare(getStartTime(b)));
  };

  const formatWeekRange = () => {
    const first = weekDays[0];
    const last = weekDays[6];
    
    if (first.getFullYear() === last.getFullYear()) {
      return `${first.getFullYear()}年 ${first.getMonth() + 1}月${first.getDate()}日 〜 ${last.getMonth() + 1}月${last.getDate()}日`;
    }
    return `${first.getFullYear()}年${first.getMonth() + 1}月${first.getDate()}日 〜 ${last.getFullYear()}年${last.getMonth() + 1}月${last.getDate()}日`;
  };

  return (
    <div className="w-full bg-card-bg border border-border rounded-3xl shadow-xl overflow-hidden animate-fadeIn">
      {/* カレンダーコントロール */}
      <div className="px-6 py-5 border-b border-border flex flex-col sm:flex-row justify-between items-center gap-4 bg-secondary-bg/50">
        <h2 className="text-lg md:text-xl font-bold text-primary flex items-center gap-2">
          <span className="text-accent">週表示</span>
          <span className="text-sm md:text-base font-medium text-secondary">
            ({formatWeekRange()})
          </span>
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
              onClick={prevWeek}
              className="p-2 text-secondary hover:bg-card-bg rounded-lg transition-all duration-200"
              title="前週"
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
              onClick={nextWeek}
              className="p-2 text-secondary hover:bg-card-bg rounded-lg transition-all duration-200"
              title="翌週"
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

      {/* 週スケジュールリスト */}
      <div className="divide-y divide-border">
        {weekDays.map((day, idx) => {
          const formattedStr = formatDate(day);
          const dayItems = getDayItems(day);
          const today = isToday(day);
          const dayOfWeekIdx = day.getDay();
          const busynessScore = getDayBusyness(formattedStr);
          const busynessColor = getBusynessColor(busynessScore);
          
          return (
            <div
              key={formattedStr}
              className={`p-4 flex flex-col md:flex-row gap-4 transition-colors duration-200 relative ${
                today ? "bg-accent/5" : "bg-card-bg"
              }`}
            >
              {/* ヒートマップ帯 (6px) */}
              {busynessScore > 0 && (
                <div 
                  className="absolute top-0 left-0 right-0 pointer-events-none"
                  style={{
                    backgroundColor: busynessColor,
                    height: '6px'
                  }}
                />
              )}

              {/* 日付ラベル (左軸) */}
              <div className="w-full md:w-32 flex flex-row md:flex-col justify-between md:justify-start items-center md:items-start flex-shrink-0 pt-1">
                <div className="flex items-center gap-2">
                  <span
                    className={`flex items-center justify-center w-8 h-8 text-sm font-bold rounded-full ${
                      today
                        ? "bg-accent text-accent-text shadow-md shadow-accent/20"
                        : "text-primary"
                    }`}
                  >
                    {day.getDate()}
                  </span>
                  <span
                    className={`text-sm font-bold ${
                      dayOfWeekIdx === 0
                        ? "text-danger"
                        : dayOfWeekIdx === 6
                        ? "text-accent"
                        : "text-secondary"
                    }`}
                  >
                    {weekdaysStr[dayOfWeekIdx]}曜日
                  </span>
                </div>
                {today && (
                  <span className="text-[10px] font-bold bg-accent text-accent-text px-2 py-0.5 rounded-full mt-0 md:mt-2">
                    今日
                  </span>
                )}
              </div>

              {/* 日ごとの予定 (右コンテンツ) */}
              <div className="flex-1 space-y-4 pt-1">
                {dayItems.length === 0 ? (
                  <p className="text-sm text-secondary/50 italic py-2">予定はありません</p>
                ) : (
                  <div className="space-y-4">
                    {dayItems.map((item, itemIdx) => {
                      if (item.type === "group") {
                        const group: EventGroup = item.data;
                        const groupEvents = events.filter((e) => e.groupId === group.id)
                          .sort((a, b) => (a.startTime || "00:00").localeCompare(b.startTime || "00:00"));
                        
                        return (
                          <div key={group.id} className="space-y-2">
                            {/* グループ親行 */}
                            <button
                              onClick={() => onGroupClick(group)}
                              style={{ backgroundColor: group.color + "26", color: group.color }}
                              className="w-full text-left px-4 py-2.5 rounded-xl font-bold text-sm flex items-center justify-between transition-transform duration-150 hover:scale-[1.005] active:scale-[0.995]"
                            >
                              <div className="flex items-center gap-2">
                                <span className="text-xs px-2 py-0.5 bg-white/80 dark:bg-slate-900/80 rounded-md font-semibold border border-current">
                                  グループ
                                </span>
                                <span>{group.title}</span>
                              </div>
                              {group.persons.length > 0 && (
                                <span className="text-xs opacity-85 font-medium">
                                  メンバー: {group.persons.join(", ")}
                                </span>
                              )}
                            </button>

                            {/* 子イベントリスト（インデント表示） */}
                            <div className="space-y-2 pl-4">
                              {groupEvents.map((event) => (
                                <button
                                  key={event.id}
                                  onClick={() => onEventClick(event)}
                                  style={{ borderLeftColor: group.color }}
                                  className="w-full text-left pl-3 pr-4 py-2 border-l-4 bg-secondary-bg/30 hover:bg-secondary-bg/60 rounded-r-xl transition-all duration-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 hover:translate-x-0.5"
                                >
                                  <div className="font-semibold text-sm text-primary flex items-center gap-2">
                                    <span className="text-xs text-secondary font-medium">
                                      {event.startTime && event.endTime
                                        ? `${event.startTime} 〜 ${event.endTime}`
                                        : event.startTime
                                        ? `${event.startTime} 〜`
                                        : "終日"}
                                    </span>
                                    <span>{event.title}</span>
                                  </div>
                                  {event.location && (
                                    <span className="text-xs text-secondary flex items-center gap-1 sm:self-center">
                                      <svg
                                        className="w-3.5 h-3.5 opacity-70"
                                        fill="none"
                                        stroke="currentColor"
                                        viewBox="0 0 24 24"
                                        xmlns="http://www.w3.org/2000/svg"
                                      >
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="2"
                                          d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                        ></path>
                                        <path
                                          strokeLinecap="round"
                                          strokeLinejoin="round"
                                          strokeWidth="2"
                                          d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                        ></path>
                                      </svg>
                                      {event.location}
                                    </span>
                                  )}
                                </button>
                              ))}
                            </div>
                          </div>
                        );
                      } else {
                        // 単体イベント (後方互換)
                        const event: ScheduleEvent = item.data;
                        return (
                          <button
                            key={event.id}
                            onClick={() => onEventClick(event)}
                            className="w-full text-left px-4 py-3 bg-secondary-bg hover:bg-secondary-bg/80 border border-border rounded-xl transition-all duration-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 hover:translate-x-0.5"
                          >
                            <div className="font-semibold text-sm text-primary flex items-center gap-2">
                              <span className="text-xs text-secondary font-medium">
                                {event.startTime && event.endTime
                                  ? `${event.startTime} 〜 ${event.endTime}`
                                  : event.startTime
                                  ? `${event.startTime} 〜`
                                  : "終日"}
                              </span>
                              <span>{event.title}</span>
                            </div>
                            {event.location && (
                              <span className="text-xs text-secondary flex items-center gap-1 sm:self-center">
                                <svg
                                  className="w-3.5 h-3.5 opacity-70"
                                  fill="none"
                                  stroke="currentColor"
                                  viewBox="0 0 24 24"
                                  xmlns="http://www.w3.org/2000/svg"
                                >
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                                  ></path>
                                  <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth="2"
                                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                                  ></path>
                                </svg>
                                {event.location}
                              </span>
                            )}
                          </button>
                        );
                      }
                    })}
                  </div>
                )}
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
