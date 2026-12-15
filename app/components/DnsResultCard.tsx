import { useId, useState } from "react";
import type { MxRecord, RecordCheck } from "@/app/types/dns";
import WarningIcon from "./WarningIcon";

type DnsRecord = string | MxRecord;

type DnsResultCardProps = {
  title: string;
  description: string;
  selector?: string;
  check: RecordCheck<DnsRecord[]>;
};

const statusConfig = {
  success: { label: "正常", color: "text-green-700", path: "M6 12l4 4 8-8" },
  warning: { label: "要確認", color: "text-[#a54b00]", path: "" },
  error: { label: "エラー", color: "text-red-700", path: "M8 8l8 8M16 8l-8 8" },
  unknown: { label: "判定不能", color: "text-neutral-600", path: "M7 12h10" },
};

export default function DnsResultCard({
  title,
  description,
  selector,
  check: { status, reason, message, records, details },
}: DnsResultCardProps) {
  const [expanded, setExpanded] = useState(false);
  const panelId = useId();
  // DNS取得失敗は、取得した設定への注意と区別して表示する。
  const unavailable = [
    "timeout",
    "server-error",
    "lookup-failed",
    "domain-not-found",
  ].includes(reason);
  const state = status === "warning" && unavailable ? "unknown" : status;
  const { label, color, path } = statusConfig[state];

  return (
    <article className="min-w-0 rounded-xl border border-black/5 bg-white shadow-panel transition-shadow hover:shadow-md motion-reduce:transition-none md:rounded-2xl">
      <h3>
        <button
          type="button"
          aria-expanded={expanded}
          aria-controls={panelId}
          onClick={() => setExpanded(!expanded)}
          className="group flex w-full cursor-pointer items-center gap-2 rounded-xl md:rounded-2xl px-3 py-2 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand sm:px-5 md:py-3 lg:px-8"
        >
          <span className="mr-auto">
            <span className="block text-xl leading-tight font-extrabold md:text-3xl">
              {title}
            </span>
            <span className="block text-sm font-medium md:text-lg">
              {description}
            </span>
          </span>
          <span className={`flex min-w-20 shrink-0 items-center gap-1.5 font-bold md:min-w-24 md:gap-2 md:text-xl ${color}`}>
            {state === "warning" ? (
              <WarningIcon className="size-6 text-amber-600 md:size-7" />
            ) : (
              <svg aria-hidden="true" viewBox="0 0 24 24" className="size-6 md:size-7">
                <circle cx="12" cy="12" r="11" fill="currentColor" className={state === "success" ? "text-green-600" : undefined} />
                <path
                  d={path}
                  fill="none"
                  stroke="white"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
            {label}
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 24 24"
            className="size-5 shrink-0 text-neutral-600 transition-transform group-aria-expanded:rotate-90 motion-reduce:transition-none sm:ml-4 md:size-6"
          >
            <path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
      </h3>

      <div
        id={panelId}
        inert={!expanded}
        className={`grid transition-[grid-template-rows] duration-200 motion-reduce:transition-none ${expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}
      >
        <div className="min-w-0 overflow-hidden">
          <div className="space-y-3 border-t border-neutral-200 p-4 text-sm leading-relaxed text-neutral-700 [overflow-wrap:anywhere] md:p-5 md:text-base">
            {selector && <p>DKIMセレクタ：{selector}</p>}
            <p>{message}</p>
            {!!details?.length && (
              <ul className="list-disc space-y-1 pl-5">
                {details.map((detail, index) => (
                  <li key={index}>{detail}</li>
                ))}
              </ul>
            )}
            {records.length > 0 && (
              <ul aria-label="取得したDNSレコード" className="space-y-2">
                {records.map((record, index) => (
                  <li
                    key={getRecordKey(record, index)}
                    className="rounded-lg bg-neutral-100 p-3 font-mono text-sm whitespace-pre-wrap"
                  >
                    {formatRecord(record)}
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}

function formatRecord(record: DnsRecord): string {
  if (typeof record === "string") {
    return record;
  }

  // Null MX のルート名はリゾルバーによって空文字で返る。
  const exchange = record.priority === 0 && record.exchange === "" ? "." : record.exchange;
  return `優先度 ${record.priority}：${exchange}`;
}

function getRecordKey(record: DnsRecord, index: number): string {
  if (typeof record === "string") {
    return `${record}-${index}`;
  }

  return `${record.exchange}-${record.priority}-${index}`;
}
