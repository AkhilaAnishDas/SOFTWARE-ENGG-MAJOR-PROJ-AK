import React, { useEffect, useState } from "react";
import { Check, Copy, Download, X } from "lucide-react";
import { useApp } from "../../context/AppContext.tsx";
import { getCopy } from "../../translations/i18n.ts";
import { downloadTextFile } from "../../utils/downloadFile.ts";
import { VidyutButton } from "./VidyutPrimitives.tsx";

export const CopyModal: React.FC<{
  open: boolean;
  onClose: () => void;
  title: string;
  content: string;
  formatLabel?: string;
  downloadFilename?: string;
}> = ({ open, onClose, title, content, formatLabel, downloadFilename }) => {
  const { language } = useApp();
  const t = getCopy(language);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!open) setCopied(false);
  }, [open]);

  if (!open) return null;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = content;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleDownload = () => {
    if (!downloadFilename) return;
    const mime = downloadFilename.endsWith(".csv")
      ? "text/csv;charset=utf-8"
      : downloadFilename.endsWith(".json")
        ? "application/json;charset=utf-8"
        : "text/plain;charset=utf-8";
    downloadTextFile(downloadFilename, content, mime);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#191817]/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col rounded-2xl bg-[#F7F4EC] dark:bg-[#242220] border border-[#26211D]/15 dark:border-[#3A3632] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-[#26211D]/12 dark:border-[#3A3632]">
          <div>
            <h2 className="text-lg font-bold text-[#26211D] dark:text-[#ECE6DA]">{title}</h2>
            {formatLabel && (
              <p className="text-xs text-[#5C5248] dark:text-[#ADA496]">{formatLabel}</p>
            )}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {downloadFilename && (
              <VidyutButton size="sm" variant="teal" onClick={handleDownload}>
                <Download className="w-3.5 h-3.5" />
                <span>{t.common.downloadBtn}</span>
              </VidyutButton>
            )}
            <VidyutButton size="sm" variant={copied ? "teal" : "primary"} onClick={handleCopy}>
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? t.common.copied : t.common.copyToClipboard}</span>
            </VidyutButton>
            <button
              onClick={onClose}
              aria-label={t.common.close}
              className="p-2 rounded-lg bg-[#E6DFD0] hover:bg-[#DBD2C0] dark:bg-[#2F2C29] dark:hover:bg-[#3B3733] text-[#26211D] dark:text-[#ECE6DA] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5 overflow-auto flex-1">
          <pre className="p-4 rounded-xl bg-[#191817] text-[#ECE6DA] text-xs font-mono leading-relaxed overflow-x-auto select-all border border-[#3A3632]">
            {content}
          </pre>
        </div>

        <div className="px-5 py-3 border-t border-[#26211D]/12 dark:border-[#3A3632] flex items-center justify-between text-xs text-[#5C5248] dark:text-[#ADA496]">
          <span>{t.common.copyHint}</span>
          <VidyutButton size="sm" variant="secondary" onClick={onClose}>
            {t.common.close}
          </VidyutButton>
        </div>
      </div>
    </div>
  );
};
