"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ScheduleEvent } from "../lib/types";
import { getEvents, updateEvent, deleteEvent } from "../lib/storage";
import Calendar from "../components/Calendar";
import EventDetail from "../components/EventDetail";

export default function Home() {
  const [events, setEvents] = useState<ScheduleEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<ScheduleEvent | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    setEvents(getEvents());
    setIsLoaded(true);
  }, []);

  const handleEventClick = (event: ScheduleEvent) => {
    setSelectedEvent(event);
  };

  const handleUpdateEvent = (updatedEvent: ScheduleEvent) => {
    updateEvent(updatedEvent);
    setEvents(getEvents());
    setSelectedEvent(null);
  };

  const handleDeleteEvent = (id: string) => {
    deleteEvent(id);
    setEvents(getEvents());
    setSelectedEvent(null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-8 animate-fadeIn">
        
        {/* ヘッダーエリア */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white/60 dark:bg-slate-900/60 backdrop-blur-md p-6 rounded-3xl border border-slate-200/50 dark:border-slate-800/50 shadow-md">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-violet-650 rounded-2xl text-white shadow-lg shadow-violet-500/30">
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
              <h1 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
                AI予定自動抽出カレンダー
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-medium">
                スクリーンショット画像からAIが予定を自動抽出して登録
              </p>
            </div>
          </div>
          
          <Link
            href="/upload"
            className="flex items-center justify-center gap-2 px-6 py-3 font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 active:from-violet-800 active:to-indigo-800 rounded-2xl transition-all duration-200 shadow-md hover:shadow-xl hover:shadow-violet-500/10 active:scale-95"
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
            <span>スクショから予定を追加</span>
          </Link>
        </div>

        {/* カレンダーエリア */}
        {isLoaded ? (
          <Calendar events={events} onEventClick={handleEventClick} />
        ) : (
          <div className="w-full h-[500px] flex items-center justify-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl">
            <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-violet-600"></div>
          </div>
        )}
      </div>

      {/* 詳細ポップアップ */}
      {selectedEvent && (
        <EventDetail
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onUpdate={handleUpdateEvent}
          onDelete={handleDeleteEvent}
        />
      )}
    </main>
  );
}
