"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ScheduleEvent, EventGroup } from "../../lib/types";
import { saveGroupWithEvents, findConflicts } from "../../lib/storage";
import UploadZone from "../../components/UploadZone";
import EventCard from "../../components/EventCard";

type TempEvent = Omit<ScheduleEvent, "id" | "createdAt" | "groupId"> & { tempId: string };
type TempGroup = {
  tempId: string;
  groupTitle: string;
  persons: string[];
  events: TempEvent[];
};

export default function UploadPage() {
  const router = useRouter();
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [imageMeta, setImageMeta] = useState<{ name: string; type: string } | null>(null);
  const [inputText, setInputText] = useState<string>("");
  const [isExtracting, setIsExtracting] = useState(false);
  const [extractedGroups, setExtractedGroups] = useState<TempGroup[]>([]);
  const [error, setError] = useState<string | null>(null);

  const handleImageSelected = (base64Image: string, name: string, type: string) => {
    setSelectedImage(base64Image);
    setError(null);
  };

  const handleClearImage = () => {
    setSelectedImage(null);
    setImageMeta(null);
    setError(null);
  };

  const handleClearAllInput = () => {
    setSelectedImage(null);
    setImageMeta(null);
    setInputText("");
    setExtractedGroups([]);
    setError(null);
  };

  const handleExtract = async () => {
    if (!selectedImage && !inputText.trim()) return;

    setIsExtracting(true);
    setError(null);
    setExtractedGroups([]);

    try {
      const body: any = {};
      if (selectedImage) {
        body.image = selectedImage;
        body.fileName = imageMeta?.name || "";
        body.fileType = imageMeta?.type || "";
      } else {
        body.text = inputText.trim();
      }

      const response = await fetch("/api/extract", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(body),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "抽出に失敗しました。");
      }

      if (data.groups && Array.isArray(data.groups)) {
        if (data.groups.length === 0) {
          setError("予定が見つかりませんでした。別の画像またはテキストをお試しください。");
        } else {
          // 各グループおよびイベントに一時IDを付与
          const groupsWithTempId = data.groups.map((group: any, gIdx: number) => ({
            tempId: `g-${Date.now()}-${gIdx}`,
            groupTitle: group.groupTitle || "名称未設定のグループ",
            persons: Array.isArray(group.persons) ? group.persons : [],
            events: Array.isArray(group.events)
              ? group.events.map((event: any, eIdx: number) => ({
                  title: event.title || "",
                  date: event.date || "",
                  startTime: event.startTime || "",
                  endTime: event.endTime || "",
                  location: event.location || "",
                  memo: event.memo || "",
                  tempId: `e-${Date.now()}-${gIdx}-${eIdx}`,
                }))
              : [],
          }));
          setExtractedGroups(groupsWithTempId);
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

  const handleGroupTitleChange = (groupTempId: string, value: string) => {
    setExtractedGroups((prev) =>
      prev.map((g) => (g.tempId === groupTempId ? { ...g, groupTitle: value } : g))
    );
  };

  const handleGroupPersonsChange = (groupTempId: string, value: string) => {
    const personsArray = value.split(",").map(p => p.trim()).filter(Boolean);
    setExtractedGroups((prev) =>
      prev.map((g) => (g.tempId === groupTempId ? { ...g, persons: personsArray } : g))
    );
  };

  const handleEventChange = (groupTempId: string, eventTempId: string, updatedEvent: any) => {
    setExtractedGroups((prev) =>
      prev.map((g) => {
        if (g.tempId === groupTempId) {
          return {
            ...g,
            events: g.events.map((e) => (e.tempId === eventTempId ? updatedEvent : e)),
          };
        }
        return g;
      })
    );
  };

  const handleRemoveEvent = (groupTempId: string, eventTempId: string) => {
    setExtractedGroups((prev) => {
      const updated = prev.map((g) => {
        if (g.tempId === groupTempId) {
          return {
            ...g,
            events: g.events.filter((e) => e.tempId !== eventTempId),
          };
        }
        return g;
      });
      // 子イベントがなくなったグループは除外する
      return updated.filter((g) => g.events.length > 0);
    });
  };

  const handleSaveAll = () => {
    // 必須項目のバリデーション
    for (const g of extractedGroups) {
      if (!g.groupTitle.trim()) {
        alert("グループのタイトルを入力してください。");
        return;
      }
      const invalidEvent = g.events.find((e) => !e.title || !e.date);
      if (invalidEvent) {
        alert(`グループ「${g.groupTitle}」内のすべての予定のタイトルと日付を入力してください。`);
        return;
      }
    }

    if (extractedGroups.length === 0) {
      alert("追加する予定がありません。");
      return;
    }

    // 保存処理（グループとイベントを紐づけて保存）
    extractedGroups.forEach((g) => {
      const firstEventDate = g.events[0]?.date || new Date().toISOString().split("T")[0];
      const groupData = {
        title: g.groupTitle,
        date: firstEventDate,
        persons: g.persons,
      };
      // 保存用に tempId を除外
      const eventsToSave = g.events.map(({ tempId, ...rest }) => rest);
      saveGroupWithEvents(groupData, eventsToSave);
    });

    router.push("/");
  };

  const handleCancel = () => {
    if (confirm("抽出結果を破棄して戻りますか？")) {
      router.push("/");
    }
  };

  const canExtract = selectedImage || inputText.trim();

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
              予定を抽出して追加
            </h1>
            <p className="text-xs sm:text-sm text-secondary">
              スクショ画像またはテキストから予定を自動抽出し、確認・登録します
            </p>
          </div>
        </div>

        {/* 状態に応じたUIの表示 */}
        {extractedGroups.length === 0 && !isExtracting ? (
          /* 入力画面 */
          <div className="flex flex-col items-stretch p-8 bg-card-bg border border-border rounded-3xl shadow-xl space-y-6">
            
            <div className="space-y-4">
              <h2 className="text-sm font-bold text-secondary uppercase tracking-wider">
                方法1: スクリーンショット画像をアップロード
              </h2>
              <UploadZone
                onImageSelected={handleImageSelected}
                onClear={handleClearImage}
              />
            </div>

            <div className="relative flex py-2 items-center">
              <div className="flex-grow border-t border-border"></div>
              <span className="flex-shrink mx-4 text-xs font-bold text-secondary uppercase">または</span>
              <div className="flex-grow border-t border-border"></div>
            </div>

            <div className="space-y-2">
              <h2 className="text-sm font-bold text-secondary uppercase tracking-wider">
                方法2: 文章（LINEやメールなど）を直接入力
              </h2>
              <textarea
                value={inputText}
                onChange={(e) => setInputText(e.target.value)}
                placeholder="LINEやメールの文章をここに貼り付けてください"
                disabled={!!selectedImage}
                className="w-full h-40 px-4 py-3 text-sm border border-border rounded-2xl bg-secondary-bg text-primary focus:outline-none focus:ring-2 focus:ring-accent resize-none placeholder-secondary/50 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-200"
              />
              {selectedImage && (
                <p className="text-xs text-rose-500 font-medium">
                  ※画像がアップロードされているため、テキスト入力は無効化されています。
                </p>
              )}
            </div>

            {error && (
              <div className="p-4 bg-danger/10 border border-danger/30 text-danger text-sm font-semibold rounded-2xl flex items-center gap-2">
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

            {canExtract && (
              <button
                onClick={handleExtract}
                className="w-full py-4 text-base font-bold text-accent-text bg-accent hover:bg-accent-hover active:scale-95 transition-all duration-200 rounded-2xl shadow-lg"
              >
                予定を抽出する {selectedImage ? "(画像優先)" : ""}
              </button>
            )}
          </div>
        ) : isExtracting ? (
          /* ローディング画面 */
          <div className="flex flex-col items-center justify-center p-12 bg-card-bg border border-border rounded-3xl shadow-xl space-y-6 min-h-[400px]">
            <div className="relative flex items-center justify-center">
              <div className="w-16 h-16 border-4 border-accent/20 border-t-accent rounded-full animate-spin"></div>
              <div className="absolute w-10 h-10 border-4 border-accent/20 border-b-accent/70 rounded-full animate-spin-reverse"></div>
            </div>
            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-primary">
                AIが解析中...
              </h3>
              <p className="text-sm text-secondary max-w-xs mx-auto">
                入力内容からイベント名や日時を自動抽出し、グループ化しています。数秒お待ちください。
              </p>
            </div>
          </div>
        ) : (
          /* 抽出結果の確認画面 */
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-accent/10 border border-accent/20 px-6 py-4 rounded-2xl">
              <span className="text-sm font-bold text-accent">
                AIが {extractedGroups.length} 件の予定グループを検出しました。内容を確認・編集してください。
              </span>
            </div>

            <div className="space-y-8">
              {extractedGroups.map((group) => (
                <div key={group.tempId} className="bg-card-bg border border-border rounded-3xl p-6 shadow-md space-y-4 animate-fadeIn">
                  
                  {/* グループヘッダー編集エリア */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-border">
                    <div>
                      <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-1">
                        グループ名（相手と活動など）
                      </label>
                      <input
                        type="text"
                        value={group.groupTitle}
                        onChange={(e) => handleGroupTitleChange(group.tempId, e.target.value)}
                        placeholder="例: 太郎と遊ぶ"
                        className="w-full px-4 py-2 text-sm border border-border rounded-xl bg-secondary-bg text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-secondary uppercase tracking-wider mb-1">
                        関係する人の名前（カンマ区切り）
                      </label>
                      <input
                        type="text"
                        defaultValue={group.persons.join(", ")}
                        onBlur={(e) => handleGroupPersonsChange(group.tempId, e.target.value)}
                        placeholder="例: 太郎, 花子"
                        className="w-full px-4 py-2 text-sm border border-border rounded-xl bg-secondary-bg text-primary focus:outline-none focus:ring-2 focus:ring-accent"
                      />
                    </div>
                  </div>

                  {/* 子イベントリスト */}
                  <div className="space-y-4 pl-0 md:pl-4">
                    <h4 className="text-xs font-bold text-secondary uppercase tracking-wider">
                      含まれる予定 ({group.events.length}件)
                    </h4>
                    <div className="space-y-4 border-l-4 border-accent/40 pl-4">
                      {group.events.map((event) => {
                        const eventConflicts = findConflicts(event);
                        return (
                          <EventCard
                            key={event.tempId}
                            event={event}
                            onChange={(tempId, updated) => handleEventChange(group.tempId, tempId, updated)}
                            onRemove={(tempId) => handleRemoveEvent(group.tempId, tempId)}
                            conflicts={eventConflicts}
                          />
                        );
                      })}
                    </div>
                  </div>

                </div>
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
                  onClick={handleClearAllInput}
                  className="w-full sm:w-auto px-6 py-3 font-semibold text-primary hover:bg-secondary-bg border border-border rounded-2xl transition-all duration-200"
                >
                  やり直す
                </button>
                {(() => {
                  const totalEventsCount = extractedGroups.reduce((acc, g) => acc + g.events.length, 0);
                  // 1つでも厳密な重複(startTime, endTimeが両者にある場合の重なり)があるか判定
                  const hasStrictConflict = extractedGroups.some(g => 
                    g.events.some(e => {
                      const conflicts = findConflicts(e);
                      const hasTime = e.startTime && e.endTime;
                      return conflicts.some(c => hasTime && c.startTime && c.endTime);
                    })
                  );

                  return (
                    <button
                      onClick={handleSaveAll}
                      disabled={extractedGroups.length === 0}
                      className="w-full sm:w-auto px-8 py-3 font-bold text-accent-text bg-accent hover:bg-accent-hover active:scale-95 disabled:opacity-50 disabled:pointer-events-none rounded-2xl shadow-lg transition-all duration-200"
                    >
                      {hasStrictConflict ? "重複を承知で追加する" : "カレンダーに追加"} ({totalEventsCount}件の予定)
                    </button>
                  );
                })()}
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
