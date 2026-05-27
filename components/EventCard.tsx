"use client";

import React from "react";
import { ScheduleEvent } from "../lib/types";

type EventCardProps = {
  event: Omit<ScheduleEvent, "id" | "createdAt"> & { tempId: string };
  onChange: (tempId: string, updatedEvent: Omit<ScheduleEvent, "id" | "createdAt"> & { tempId: string }) => void;
  onRemove: (tempId: string) => void;
};

export default function EventCard({ event, onChange, onRemove }: EventCardProps) {
  const handleChange = (field: keyof Omit<ScheduleEvent, "id" | "createdAt">, value: string) => {
    onChange(event.tempId, {
      ...event,
      [field]: value,
    });
  };

  return (
    <div className="w-full p-6 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-lg hover:shadow-xl transition-all duration-300 relative group animate-fadeIn">
      {/* 削除ボタン（右上） */}
      <button
        onClick={() => onRemove(event.tempId)}
        className="absolute top-4 right-4 p-2 text-slate-400 hover:text-rose-500 dark:text-slate-500 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-full transition-all duration-200"
        title="この予定を除外"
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
            d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
          ></path>
        </svg>
      </button>

      <div className="space-y-4">
        {/* タイトル */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
            タイトル / 件名 <span className="text-rose-500">*</span>
          </label>
          <input
            type="text"
            required
            value={event.title}
            onChange={(e) => handleChange("title", e.target.value)}
            placeholder="例: ランチミーティング"
            className="w-full px-4 py-2 text-base border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all duration-200"
          />
        </div>

        {/* 日付と時間 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
              日付 <span className="text-rose-500">*</span>
            </label>
            <input
              type="date"
              required
              value={event.date}
              onChange={(e) => handleChange("date", e.target.value)}
              className="w-full px-4 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all duration-200"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
              開始時刻
            </label>
            <input
              type="time"
              value={event.startTime}
              onChange={(e) => handleChange("startTime", e.target.value)}
              className="w-full px-4 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all duration-200"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
              終了時刻
            </label>
            <input
              type="time"
              value={event.endTime}
              onChange={(e) => handleChange("endTime", e.target.value)}
              className="w-full px-4 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all duration-200"
            />
          </div>
        </div>

        {/* 場所 */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
            場所
          </label>
          <input
            type="text"
            value={event.location}
            onChange={(e) => handleChange("location", e.target.value)}
            placeholder="例: ○○カフェ、会議室A"
            className="w-full px-4 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all duration-200"
          />
        </div>

        {/* メモ */}
        <div>
          <label className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-1">
            メモ
          </label>
          <textarea
            value={event.memo}
            onChange={(e) => handleChange("memo", e.target.value)}
            placeholder="詳細やURLなど"
            rows={2}
            className="w-full px-4 py-2 text-sm border border-slate-200 dark:border-slate-800 rounded-xl bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-violet-500 focus:border-transparent transition-all duration-200 resize-none"
          />
        </div>
      </div>
    </div>
  );
}
