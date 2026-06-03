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
  const [imageMeta, setImageMeta] = useState<{ name: string; type: string } | null>(null);
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedEvents, setExtractedEvents] = useState<TempExtractedEvent[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelected = (base64Image: string, name: string, type: string) => {
    setSelectedImage(base64Image);
    setImageMeta({ name, type });
    setError(null);
  };

  const handleClearImage = () => {
    setSelectedImage(null);
    setImageMeta(null);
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
        body: JSON.stringify({
          image: selectedImage,
          fileName: imageMeta?.name || "",
          fileType: imageMeta?.type || "",
        }),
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
      setError(err.message || "エラーが発生しました。もう一度お試しください。");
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
    <main className="min-h-screen bg-primary-bg py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
        {/* ヘッダー */}
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="p-3 bg-card-bg border border-border text-secondary hover:bg-secondary-bg rounded-2xl transition-all duration-200 shadow-sm active:scale-95"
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
            <h1 className="text-xl sm:text-2xl font-black text-primary tracking-tight">
              スクショから予定を追加
            </h1>
            <p className="text-xs sm:text-sm text-secondary">
              画像の解析と抽出結果の確認・登録を行います
            </p>
          </div>
        </div>

        {/* 状態に応じたUIの表示 */}
        {extractedEvents.length === 0 && !isExtracting ? (
          /* アップロード画面 */
          <div className="flex flex-col items-center justify-center p-8 bg-card-bg border border-border rounded-3xl shadow-xl space-y-6">
            <UploadZone
              onImageSelected={handleImageSelected}
              onClear={handleClearImage}
            />

            {error && (
              <div className="w-full max-w-md p-4 bg-danger/10 border border-danger/30 text-danger text-sm font-semibold rounded-2xl flex items-center gap-2">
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
                className="w-full max-w-md py-4 text-base font-bold text-accent-text bg-accent hover:bg-accent-hover active:scale-95 transition-all duration-200 rounded-2xl shadow-lg"
              >
                予定を抽出する
              </button>
            )}
          </div>
        ) : isExtracting ? (
          /* ローディング画面 */
          <div className="flex flex-col items-center justify-center p-12 bg-card-bg border border-border rounded-3xl shadow-xl space-y-6 min-h-[400px]">
            <div className="relative flex items-center justify-center">
              {/* 美しい二重スピナー */}
              <div className="w-16 h-16 border-4 border-accent/20 border-t-accent rounded-full animate-spin"></div>
              <div className="absolute w-10 h-10 border-4 border-accent/20 border-b-accent/70 rounded-full animate-spin-reverse"></div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-primary">
                AIが画像を解析中...
              </h3>
              <p className="text-sm text-secondary max-w-xs mx-auto">
                スクリーンショットからイベント名や日時を自動抽出しています。数秒お待ちください。
              </p>
            </div>
          </div>
        ) : (
          /* 抽出結果の確認画面 */
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-accent/10 border border-accent/20 px-6 py-4 rounded-2xl">
              <span className="text-sm font-bold text-accent">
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
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4 bg-card-bg p-6 border border-border rounded-3xl shadow-lg">
              <button
                onClick={handleCancel}
                className="w-full sm:w-auto px-6 py-3 font-semibold text-secondary hover:text-primary transition-colors duration-200"
              >
                キャンセル
              </button>
              <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                <button
                  onClick={handleClearImage}
                  className="w-full sm:w-auto px-6 py-3 font-semibold text-primary hover:bg-secondary-bg border border-border rounded-2xl transition-all duration-200"
                >
                  別の画像を試す
                </button>
                <button
                  onClick={handleSaveAll}
                  disabled={extractedEvents.length === 0}
                  className="w-full sm:w-auto px-8 py-3 font-bold text-accent-text bg-accent hover:bg-accent-hover active:scale-95 disabled:opacity-50 disabled:pointer-events-none rounded-2xl shadow-lg transition-all duration-200"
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
