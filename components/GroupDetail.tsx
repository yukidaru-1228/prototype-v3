"use client";

import React, { useState } from "react";
import { ScheduleEvent, EventGroup } from "../lib/types";

type GroupDetailProps = {
  group: EventGroup;
  events: ScheduleEvent[];
  onClose: () => void;
  onUpdate: (updatedGroup: EventGroup) => void;
  onDelete: (id: string) => void;
};

export default function GroupDetail({ group, events, onClose, onUpdate, onDelete }: GroupDetailProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [title, setTitle] = useState(group.title);
  const [date, setDate] = useState(group.date);
  const [personsStr, setPersonsStr] = useState(group.persons.join(", "));

  // このグループに属するイベント
  const groupEvents = events.filter((e) => e.groupId === group.id)
    .sort((a, b) => (a.startTime || "00:00").localeCompare(b.startTime || "00:00"));

  const handleSave = () => {
    if (!title || !date) {
      alert("グループ名と日付は必須です。");
      return;
    }
    const persons = personsStr.split(",").map(p => p.trim()).filter(Boolean);
    onUpdate({
      ...group,
      title,
      date,
      persons,
    });
    setIsEditing(false);
  };

  const handleDelete = () => {
    if (confirm("このグループと、グループに含まれるすべての予定を削除しますか？")) {
      onDelete(group.id);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-955/60 backdrop-blur-sm animate-fadeIn">
      {/* 背景クリックで閉じる */}
      <div className="absolute inset-0" onClick={onClose} />

      <div className="relative w-full max-w-lg bg-card-bg rounded-3xl shadow-2xl overflow-hidden border border-border transform transition-all duration-300 animate-scaleIn">
        {/* ヘッダー */}
        <div
          style={{ backgroundColor: group.color }}
          className="px-6 py-4 text-white flex justify-between items-center"
        >
          <h3 className="text-lg font-bold">
            {isEditing ? "グループの編集" : "グループの詳細"}
          </h3>
          <button
            onClick={onClose}
            className="p-1 rounded-full hover:bg-white/20 transition-all duration-200"
          >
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
                strokeWidth="2"
                d="M6 18L18 6M6 6l12 12"
              ></path>
            </svg>
          </button>
        </div>

        {/* コンテンツ */}
        <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
          {isEditing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-1">
                  グループ名 <span className="text-danger">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-4 py-2 border border-border rounded-xl bg-secondary-bg text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-1">
                    日付 <span className="text-danger">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full px-4 py-2 text-sm border border-border rounded-xl bg-secondary-bg text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-1">
                    関係するメンバー（カンマ区切り）
                  </label>
                  <input
                    type="text"
                    value={personsStr}
                    onChange={(e) => setPersonsStr(e.target.value)}
                    className="w-full px-4 py-2 text-sm border border-border rounded-xl bg-secondary-bg text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* 表示モード */}
              <div className="flex flex-col gap-1">
                <h4 className="text-xl font-bold text-primary break-words">
                  {group.title}
                </h4>
              </div>

              <div className="flex flex-wrap items-center gap-y-2 gap-x-6 text-sm text-secondary">
                {/* 日付 */}
                <div className="flex items-center gap-2">
                  <svg
                    className="w-4 h-4 text-accent"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
                    ></path>
                  </svg>
                  <span>{group.date}</span>
                </div>

                {/* メンバー */}
                {group.persons.length > 0 && (
                  <div className="flex items-center gap-2">
                    <svg
                      className="w-4 h-4 text-accent"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a3 3 0 11-6 0 3 3 0 016 0z"
                      ></path>
                    </svg>
                    <span>メンバー: {group.persons.join(", ")}</span>
                  </div>
                )}
              </div>

              {/* 属するイベントの一覧表示 */}
              <div className="pt-4 border-t border-border space-y-2">
                <h5 className="text-xs font-semibold text-secondary uppercase tracking-wider mb-2">
                  含まれる予定 ({groupEvents.length}件)
                </h5>
                {groupEvents.length === 0 ? (
                  <p className="text-sm text-secondary/50 italic">予定はありません</p>
                ) : (
                  <div className="space-y-2">
                    {groupEvents.map((event) => (
                      <div
                        key={event.id}
                        style={{ borderLeftColor: group.color }}
                        className="pl-3 py-2 border-l-4 bg-secondary-bg/30 rounded-r-xl flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1"
                      >
                        <div className="font-semibold text-sm text-primary">
                          {event.title}
                        </div>
                        <div className="text-xs text-secondary flex items-center gap-2">
                          <span>
                            {event.startTime && event.endTime
                              ? `${event.startTime} 〜 ${event.endTime}`
                              : event.startTime
                              ? `${event.startTime} 〜`
                              : "終日"}
                          </span>
                          {event.location && (
                            <span className="truncate max-w-[120px]" title={event.location}>
                              @{event.location}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* フッター */}
        <div className="px-6 py-4 bg-secondary-bg border-t border-border flex justify-between items-center">
          {isEditing ? (
            <>
              <button
                onClick={() => setIsEditing(false)}
                className="px-4 py-2 text-sm font-medium text-secondary hover:text-primary transition-colors duration-200"
              >
                キャンセル
              </button>
              <button
                onClick={handleSave}
                className="px-5 py-2 text-sm font-medium text-white bg-accent hover:bg-accent-hover rounded-xl shadow-md transition-all duration-200"
              >
                保存する
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleDelete}
                className="px-4 py-2 text-sm font-medium text-danger hover:bg-danger/10 rounded-xl transition-all duration-200"
              >
                一括削除
              </button>
              <div className="flex gap-2">
                <button
                  onClick={() => setIsEditing(true)}
                  className="px-4 py-2 text-sm font-medium text-secondary hover:bg-secondary-bg rounded-xl transition-all duration-200"
                >
                  編集
                </button>
                <button
                  onClick={onClose}
                  className="px-5 py-2 text-sm font-medium text-primary bg-secondary-bg hover:bg-secondary-bg/85 border border-border rounded-xl shadow-md transition-all duration-200"
                >
                  閉じる
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
