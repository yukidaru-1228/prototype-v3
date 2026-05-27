"use client";

import React, { useState, useRef } from "react";

type UploadZoneProps = {
  onImageSelected: (base64Image: string) => void;
  onClear: () => void;
};

export default function UploadZone({ onImageSelected, onClear }: UploadZoneProps) {
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("画像ファイルを選択してください。");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      if (e.target?.result && typeof e.target.result === "string") {
        setPreviewUrl(e.target.result);
        onImageSelected(e.target.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleButtonClick = () => {
    fileInputRef.current?.click();
  };

  const handleClear = () => {
    setPreviewUrl(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    onClear();
  };

  return (
    <div className="w-full max-w-md mx-auto">
      {!previewUrl ? (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={handleButtonClick}
          className={`flex flex-col items-center justify-center w-full min-h-[350px] p-6 border-2 border-dashed rounded-2xl cursor-pointer transition-all duration-300 ${
            isDragActive
              ? "border-violet-500 bg-violet-50/50 dark:bg-violet-950/20 scale-[1.02]"
              : "border-slate-300 dark:border-slate-700 hover:border-violet-400 hover:bg-slate-50/50 dark:hover:bg-slate-900/30"
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept="image/*"
            onChange={handleFileChange}
          />
          <div className="p-4 bg-violet-100 dark:bg-violet-900/40 rounded-2xl text-violet-600 dark:text-violet-400 mb-4 transition-transform duration-300">
            <svg
              className="w-8 h-8"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              ></path>
            </svg>
          </div>
          <p className="text-base font-semibold text-slate-700 dark:text-slate-300 text-center mb-1">
            スクリーンショット画像をドラッグ＆ドロップ
          </p>
          <p className="text-sm text-slate-500 dark:text-slate-400 text-center mb-4">
            または、ファイルをクリックして選択
          </p>
          <button
            type="button"
            className="px-4 py-2 text-sm font-medium text-white bg-violet-600 hover:bg-violet-700 active:bg-violet-800 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg active:scale-95"
          >
            画像を選択する
          </button>
        </div>
      ) : (
        <div className="relative flex flex-col items-center justify-center w-full p-4 border border-slate-200 dark:border-slate-800 rounded-2xl bg-white dark:bg-slate-900 shadow-xl overflow-hidden animate-fadeIn">
          <div className="relative w-full max-h-[500px] flex items-center justify-center rounded-lg overflow-hidden bg-slate-50 dark:bg-slate-950 mb-4 border border-slate-100 dark:border-slate-800">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={previewUrl}
              alt="Uploaded Screenshot"
              className="max-h-[450px] w-auto object-contain rounded-lg"
            />
          </div>
          <button
            onClick={handleClear}
            className="absolute top-6 right-6 p-2 rounded-full bg-slate-900/60 hover:bg-slate-900/80 text-white transition-all duration-200 backdrop-blur-sm shadow-md hover:scale-105 active:scale-95"
            title="画像をクリア"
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
                d="M6 18L18 6M6 6l12 12"
              ></path>
            </svg>
          </button>
          <p className="text-xs text-slate-400 dark:text-slate-500">
            スマートフォン等の縦長画像プレビューに対応しています
          </p>
        </div>
      )}
    </div>
  );
}
