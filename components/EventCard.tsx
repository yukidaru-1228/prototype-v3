"use client";

import React from "react";
import { ScheduleEvent } from "../lib/types";

type EventCardProps = {
  event: Omit<ScheduleEvent, "id" | "createdAt"> & { tempId: string };
  onChange: (tempId: string, updatedEvent: Omit<ScheduleEvent, "id" | "createdAt"> & { tempId: string }) => void;
  onRemove: (tempId: string) => void;
  conflicts: ScheduleEvent[];
};

export default function EventCard({ event, onChange, onRemove, conflicts }: EventCardProps) {
  const handleChange = (field: keyof Omit<ScheduleEvent, "id" | "createdAt">, value: string) => {
    onChange(event.tempId, {
      ...event,
      [field]: value,
    });
  };

  // 予定の重複警告の判定
  const hasTime = event.startTime && event.endTime;
  const strictConflicts = conflicts.filter(c => hasTime && c.startTime && c.endTime);
  const mildConflicts = conflicts.filter(c => !hasTime || !c.startTime || !c.endTime);

  return (
    <div 
      className="w-full p-6 border border-border rounded-2xl bg-card-bg shadow-lg hover:shadow-xl transition-all duration-300 relative group animate-fadeIn"
      style={{
        backgroundColor: strictConflicts.length > 0 
          ? "rgba(239, 68, 68, 0.1)" // var(--danger) opacity 0.1
          : mildConflicts.length > 0
          ? "rgba(245, 158, 11, 0.05)" // var(--warning) or amber opacity 0.05
          : undefined,
        borderColor: strictConflicts.length > 0 
          ? "var(--danger)" 
          : mildConflicts.length > 0 
          ? "#f59e0b" // warning color
          : undefined
      }}
    >
      {/* 警告表示 */}
      {strictConflicts.length > 0 && (
        <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-semibold rounded-xl flex items-start gap-2">
          <span className="text-sm leading-none">⚠️</span>
          <div>
            {strictConflicts.map((c, idx) => {
              const formattedDate = c.date.split("-").slice(1).map(Number).join("月") + "日";
              return (
                <div key={idx}>
                  {formattedDate} {c.startTime}〜 の『{c.title}』と時間が重なっています
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 弱い注意表示 */}
      {strictConflicts.length === 0 && mildConflicts.length > 0 && (
        <div className="mb-4 p-3 bg-amber-500/10 border border-amber-500/20 text-amber-600 dark:text-amber-400 text-xs font-semibold rounded-xl flex items-start gap-2">
          <span className="text-sm leading-none">⚠️</span>
          <div>
            {mildConflicts.map((c, idx) => {
              const formattedDate = c.date.split("-").slice(1).map(Number).join("月") + "日";
              return (
                <div key={idx}>
                  同日の『{c.title}』(終日または時間未設定) が存在します
                </div>
              );
            })}
          </div>
        </div>
      )}
      {/* 削除ボタン（右上） */}
      <button
        onClick={() => onRemove(event.tempId)}
        className="absolute top-4 right-4 p-2 text-secondary hover:text-danger hover:bg-danger/10 rounded-full transition-all duration-200"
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
          <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-1">
            タイトル / 件名 <span className="text-danger">*</span>
          </label>
          <input
            type="text"
            required
            value={event.title}
            onChange={(e) => handleChange("title", e.target.value)}
            placeholder="例: ランチミーティング"
            className="w-full px-4 py-2 text-base border border-border rounded-xl bg-secondary-bg text-primary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-200"
          />
        </div>

        {/* 日付と時間 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-1">
              日付 <span className="text-danger">*</span>
            </label>
            <input
              type="date"
              required
              value={event.date}
              onChange={(e) => handleChange("date", e.target.value)}
              className="w-full px-4 py-2 text-sm border border-border rounded-xl bg-secondary-bg text-primary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-200"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-1">
              開始時刻
            </label>
            <input
              type="time"
              value={event.startTime}
              onChange={(e) => handleChange("startTime", e.target.value)}
              className="w-full px-4 py-2 text-sm border border-border rounded-xl bg-secondary-bg text-primary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-200"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-1">
              終了時刻
            </label>
            <input
              type="time"
              value={event.endTime}
              onChange={(e) => handleChange("endTime", e.target.value)}
              className="w-full px-4 py-2 text-sm border border-border rounded-xl bg-secondary-bg text-primary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-200"
            />
          </div>
        </div>

        {/* 場所 */}
        <div>
          <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-1">
            場所
          </label>
          <input
            type="text"
            value={event.location}
            onChange={(e) => handleChange("location", e.target.value)}
            placeholder="例: ○○カフェ、会議室A"
            className="w-full px-4 py-2 text-sm border border-border rounded-xl bg-secondary-bg text-primary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-200"
          />
        </div>

        {/* メモ */}
        <div>
          <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-1">
            メモ
          </label>
          <textarea
            value={event.memo}
            onChange={(e) => handleChange("memo", e.target.value)}
            placeholder="詳細やURLなど"
            rows={2}
            className="w-full px-4 py-2 text-sm border border-border rounded-xl bg-secondary-bg text-primary focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent transition-all duration-200 resize-none"
          />
        </div>
      </div>
    </div>
  );
}
