"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ScheduleEvent } from "../../lib/types";
import { addEvents } from "../../lib/storage";
import UploadZone from "../../components/UploadZone";
import EventCard from "../../components/EventCard";

type TempExtractedEvent = Omit<ScheduleEvent, "id" | "createdAt"> & { tempId: string };

export default function UploadPage() {
  const router = useRouter();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedEvents, setExtractedEvents] = useState<TempExtractedEvent[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelected = (base64Image: string) => {
    setSelectedImage(base64Image);
    setError(null);
  };

  const handleClearImage = () => {
    setSelectedImage(null);
    setExtractedEvents([]);
    setError(null);
  };

  const handleExtract = async () => {
    if (!selectedImage) return;

    setIsExtracting(true);
    setError(null);
    setExtractedEvents([]);

    try {
      const response = await fetch("/api/extract", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ image: selectedImage }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "抽出に失敗しました。");
      }

      if (data.events && Array.isArray(data.events)) {
        if (data.events.length === 0) {
          setError("予定が見つかりませんでした。別の画像をお試しください。");
        } else {
          // 各予定に一意の一時IDを付与
          const eventsWithTempId = data.events.map((event: any, idx: number) => ({
            title: event.title || "",
            date: event.date || "",
            startTime: event.startTime || "",
            endTime: event.endTime || "",
            location: event.location || "",
            memo: event.memo || "",
            tempId: `${Date.now()}-${idx}`,
          }));
          setExtractedEvents(eventsWithTempId);
        }
      } else {
        throw new Error("不正なデータ形式が返されました。");
      }
    } catch (err: any) {
      console.error(err);
      setError("エラーが発生しました。もう一度お試しください。");
    } finally {
      setIsExtracting(false);
    }
  };

  const handleEventChange = (tempId: string, updatedEvent: TempExtractedEvent) => {
    setExtractedEvents((prev) =>
      prev.map((e) => (e.tempId === tempId ? updatedEvent : e))
    );
  };

  const handleRemoveEvent = (tempId: string) => {
    setExtractedEvents((prev) => prev.filter((e) => e.tempId !== tempId));
  };

  const handleSaveAll = () => {
    // 必須項目のバリデーション
    const invalidEvent = extractedEvents.find((e) => !e.title || !e.date);
    if (invalidEvent) {
      alert("すべての予定のタイトルと日付を入力してください。");
      return;
    }

    if (extractedEvents.length === 0) {
      alert("追加する予定がありません。");
      return;
    }

    // 保存用に tempId を除外
    const eventsToSave = extractedEvents.map(({ tempId, ...rest }) => rest);
    addEvents(eventsToSave);
    
    // カレンダー画面に遷移
    router.push("/");
  };

  const handleCancel = () => {
    if (confirm("抽出結果を破棄して戻りますか？")) {
      router.push("/");
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
        {/* ヘッダー */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="p-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-355 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-2xl transition-all duration-205 shadow-sm active:scale-95"
            title="カレンダーに戻る"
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
                strokeWidth="2.5"
                d="M10 19l-7-7m0 0l7-7m-7 7h18"
              ></path>
            </svg>
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-800 dark:text-slate-100 tracking-tight">
              スクショから予定を追加
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              画像の解析と抽出結果の確認・登録を行います
            </p>
          </div>
        </div>

        {/* 状態に応じたUIの表示 */}
        {extractedEvents.length === 0 && !isExtracting ? (
          /* アップロード画面 */
          <div className="flex flex-col items-center justify-center p-8 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl space-y-6">
            <UploadZone
              onImageSelected={handleImageSelected}
              onClear={handleClearImage}
            />

            {error && (
              <div className="w-full max-w-md p-4 bg-rose-50 dark:bg-rose-955/20 border border-rose-150 dark:border-rose-900/35 text-rose-700 dark:text-rose-400 text-sm font-semibold rounded-2xl flex items-center gap-2">
                <svg
                  className="w-5 h-5 flex-shrink-0"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                  ></path>
                </svg>
                <span>{error}</span>
              </div>
            )}

            {selectedImage && (
              <button
                onClick={handleExtract}
                className="w-full max-w-md py-4 text-base font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 active:scale-95 transition-all duration-200 rounded-2xl shadow-lg shadow-violet-500/20"
              >
                予定を抽出する
              </button>
            )}
          </div>
        ) : isExtracting ? (
          /* ローディング画面 */
          <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl space-y-6 min-h-[400px]">
            <div className="relative flex items-center justify-center">
              {/* 美しい二重スピナー */}
              <div className="w-16 h-16 border-4 border-violet-100 border-t-violet-600 rounded-full animate-spin"></div>
              <div className="absolute w-10 h-10 border-4 border-indigo-100 border-b-indigo-500 rounded-full animate-spin-reverse"></div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">
                AIが画像を解析中...
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-xs mx-auto">
                スクリーンショットからイベント名や日時を自動抽出しています。数秒お待ちください。
              </p>
            </div>
          </div>
        ) : (
          /* 抽出結果の確認画面 */
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-violet-50 dark:bg-violet-955/20 border border-violet-100/50 dark:border-violet-900/30 px-6 py-4 rounded-2xl">
              <span className="text-sm font-bold text-violet-700 dark:text-violet-300">
                AIが {extractedEvents.length} 件の予定を検出しました。内容を確認し、必要に応じて変更してください。
              </span>
            </div>

            <div className="space-y-4">
              {extractedEvents.map((event) => (
                <EventCard
                  key={event.tempId}
                  event={event}
                  onChange={handleEventChange}
                  onRemove={handleRemoveEvent}
                />
              ))}
            </div>

            {/* フッターアクション */}
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-white dark:bg-slate-900 p-6 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-lg">
              <button
                onClick={handleCancel}
                className="w-full sm:w-auto px-6 py-3 font-semibold text-slate-600 hover:text-slate-850 dark:text-slate-400 dark:hover:text-slate-200 transition-colors duration-200"
              >
                キャンセル
              </button>
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <button
                  onClick={handleClearImage}
                  className="w-full sm:w-auto px-6 py-3 font-semibold text-slate-700 dark:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl transition-all duration-200"
                >
                  別の画像を試す
                </button>
                <button
                  onClick={handleSaveAll}
                  disabled={extractedEvents.length === 0}
                  className="w-full sm:w-auto px-8 py-3 font-bold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 active:scale-95 disabled:opacity-50 disabled:pointer-events-none rounded-2xl shadow-lg shadow-violet-500/20 transition-all duration-200"
                >
                  カレンダーに追加 ({extractedEvents.length}件)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
