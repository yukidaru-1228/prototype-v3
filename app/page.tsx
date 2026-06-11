"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ScheduleEvent, EventGroup } from "../lib/types";
import { getEvents, updateEvent, deleteEvent, getGroups, saveGroup, deleteGroup } from "../lib/storage";
import Calendar from "../components/Calendar";
import WeekCalendar from "../components/WeekCalendar";
import EventDetail from "../components/EventDetail";
import GroupDetail from "../components/GroupDetail";

export default function Home() {
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [groups, setGroups] = useState<EventGroup[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<ScheduleEvent | null>(null);
  const [selectedGroup, setSelectedGroup] = useState<EventGroup | null>(null);
  const [viewMode, setViewMode] = useState<"month" | "week">("month");
  const [isLoaded, setIsLoaded] = useState(false);
  const [theme, setTheme] = useState<"light" | "dark">("light");

  useEffect(() => {
    setEvents(getEvents());
    setGroups(getGroups());
    setIsLoaded(true);

    // 初期テーマの設定
    if (typeof window !== "undefined") {
      const isDarkSystem = window.matchMedia("(prefers-color-scheme: dark)").matches;
      const savedTheme = localStorage.getItem("theme") as "light" | "dark" | null;
      const initialTheme = savedTheme || (isDarkSystem ? "dark" : "light");
      setTheme(initialTheme);
      if (initialTheme === "dark") {
        document.documentElement.classList.add("dark");
        document.documentElement.classList.remove("light");
      } else {
        document.documentElement.classList.add("light");
        document.documentElement.classList.remove("dark");
      }
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    localStorage.setItem("theme", nextTheme);
    if (nextTheme === "dark") {
      document.documentElement.classList.add("dark");
      document.documentElement.classList.remove("light");
    } else {
      document.documentElement.classList.add("light");
      document.documentElement.classList.remove("dark");
    }
  };

  const handleReloadData = () => {
    setEvents(getEvents());
    setGroups(getGroups());
  };

  const handleEventClick = (event: ScheduleEvent) => {
    setSelectedEvent(event);
  };

  const handleGroupClick = (group: EventGroup) => {
    setSelectedGroup(group);
  };

  const handleUpdateEvent = (updatedEvent: ScheduleEvent) => {
    updateEvent(updatedEvent);
    handleReloadData();
    setSelectedEvent(null);
  };

  const handleDeleteEvent = (id: string) => {
    deleteEvent(id);
    handleReloadData();
    setSelectedEvent(null);
  };

  const handleUpdateGroup = (updatedGroup: EventGroup) => {
    saveGroup(updatedGroup);
    handleReloadData();
    setSelectedGroup(null);
  };

  const handleDeleteGroup = (id: string) => {
    deleteGroup(id, true); // 紐づくイベントも同時に削除
    handleReloadData();
    setSelectedGroup(null);
  };

  return (
    <main className="min-h-screen bg-primary-bg py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
        
        {/* ヘッダーエリア */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-card-bg/60 backdrop-blur-md p-6 rounded-3xl border border-border/50 shadow-md">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-accent rounded-2xl text-accent-text shadow-lg shadow-accent/20">
              <svg
                className="w-6 h-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2.5"
                  d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                ></path>
              </svg>
            </div>
            <div>
              <h1 className="text-xl sm:text-2xl font-black text-primary tracking-tight">
                AI予定自動抽出カレンダー
              </h1>
              <p className="text-xs sm:text-sm text-secondary font-medium">
                スクリーンショットやテキストからAIが予定を自動抽出して登録
              </p>
            </div>
          </div>
          
          <div className="flex flex-wrap items-center gap-3">
            {/* テーマ切り替えボタン */}
            <button
              onClick={toggleTheme}
              className="p-3 bg-secondary-bg hover:bg-secondary-bg/85 border border-border text-primary rounded-2xl transition-all duration-200 shadow-sm active:scale-95 flex items-center justify-center"
              title={theme === "light" ? "ダークモードに切り替え" : "ライトモードに切り替え"}
            >
              {theme === "light" ? (
                // 月アイコン
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
                </svg>
              ) : (
                // 太陽アイコン
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364-6.364l-.707.707M6.343 17.657l-.707.707m0-12.728l.707.707m12.728 12.728l.707-.707M12 8a4 4 0 100 8 4 4 0 000-8z"></path>
                </svg>
              )}
            </button>

            {/* 月/週 表示切り替え */}
            <div className="flex bg-secondary-bg p-1 rounded-2xl border border-border">
              <button
                onClick={() => setViewMode("month")}
                className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all duration-200 ${
                  viewMode === "month"
                    ? "bg-card-bg text-primary shadow-sm"
                    : "text-secondary hover:text-primary"
                }`}
              >
                月表示
              </button>
              <button
                onClick={() => setViewMode("week")}
                className={`px-4 py-2 text-xs sm:text-sm font-bold rounded-xl transition-all duration-200 ${
                  viewMode === "week"
                    ? "bg-card-bg text-primary shadow-sm"
                    : "text-secondary hover:text-primary"
                }`}
              >
                週表示
              </button>
            </div>

            <Link
              href="/upload"
              className="flex items-center justify-center gap-2 px-6 py-3 font-semibold text-accent-text bg-accent hover:bg-accent-hover active:opacity-90 rounded-2xl transition-all duration-200 shadow-md hover:shadow-xl active:scale-95 text-xs sm:text-sm"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 4v16m8-8H4"
                ></path>
              </svg>
              <span>予定を追加する</span>
            </Link>
          </div>
        </div>

        {/* カレンダーエリア */}
        {isLoaded ? (
          viewMode === "month" ? (
            <Calendar
              events={events}
              groups={groups}
              onEventClick={handleEventClick}
              onGroupClick={handleGroupClick}
            />
          ) : (
            <WeekCalendar
              events={events}
              groups={groups}
              onEventClick={handleEventClick}
              onGroupClick={handleGroupClick}
            />
          )
        ) : (
          <div className="w-full h-[500px] flex items-center justify-center bg-card-bg border border-border rounded-3xl shadow-xl">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-accent"></div>
          </div>
        )}
      </div>

      {/* 予定詳細ポップアップ */}
      {selectedEvent && (
        <EventDetail
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onUpdate={handleUpdateEvent}
          onDelete={handleDeleteEvent}
        />
      )}

      {/* グループ詳細ポップアップ */}
      {selectedGroup && (
        <GroupDetail
          group={selectedGroup}
          events={events}
          onClose={() => setSelectedGroup(null)}
          onUpdate={handleUpdateGroup}
          onDelete={handleDeleteGroup}
        />
      )}
    </main>
  );
}
