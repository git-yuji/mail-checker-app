"use client";

import { FormEvent, useRef, useState } from "react";
import {
  isValidDkimRecordName,
  isValidDkimSelector,
  isValidDomain,
} from "@/app/lib/domain";
import {
  formatCustomerResult,
  formatTechnicalResult,
} from "@/app/lib/format-result";
import { getRecommendations } from "@/app/lib/recommendations";
import type { DnsCheckResult } from "@/app/types/dns";
import CopyResultButton from "./CopyResultButton";
import DnsResultCard from "./DnsResultCard";
import RecommendationList from "./RecommendationList";

type ApiResponse = {
  status: "success" | "error";
  message: string;
  domain?: string;
  result?: DnsCheckResult;
};

const selectorSuggestions = ["google", "selector1", "selector2"];

const inputClass =
  "h-11 w-full rounded-lg border border-gray-400 bg-white px-4 text-lg! placeholder:text-neutral-500 focus:border-brand focus:outline-2 focus:outline-offset-2 focus:outline-brand aria-invalid:border-red-700 aria-invalid:focus:outline-red-700 md:h-13 md:text-xl!";

export default function DomainForm() {
  const [domain, setDomain] = useState("");
  const [dkimSelector, setDkimSelector] = useState("google");
  const [domainError, setDomainError] = useState("");
  const [selectorError, setSelectorError] = useState("");
  const [requestError, setRequestError] = useState("");
  const [result, setResult] = useState<ApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [showHelp, setShowHelp] = useState(false);
  const domainInput = useRef<HTMLInputElement>(null);
  const selectorInput = useRef<HTMLInputElement>(null);
  const helpButton = useRef<HTMLButtonElement>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isLoading) return;

    setDomainError("");
    setSelectorError("");
    setRequestError("");

    const trimmedDomain = domain.trim();

    if (!trimmedDomain) {
      domainInput.current?.focus();
      setDomainError("ドメインを入力してください。");
      setResult(null);
      return;
    }

    if (!isValidDomain(trimmedDomain)) {
      domainInput.current?.focus();
      setDomainError("example.comのような形式で入力してください。");
      setResult(null);
      return;
    }

    const trimmedSelector = dkimSelector.trim();

    if (!trimmedSelector) {
      selectorInput.current?.focus();
      setSelectorError("DKIMセレクタを入力してください。");
      setResult(null);
      return;
    }

    if (!isValidDkimSelector(trimmedSelector)) {
      selectorInput.current?.focus();
      setSelectorError("DKIMセレクタの形式が正しくありません。");
      setResult(null);
      return;
    }

    if (!isValidDkimRecordName(trimmedDomain, trimmedSelector)) {
      selectorInput.current?.focus();
      setSelectorError(
        "ドメイン名とDKIMセレクタの組み合わせが長すぎます。入力内容を確認してください。",
      );
      setResult(null);
      return;
    }

    setResult(null);
    setIsLoading(true);

    try {
      const response = await fetch("/api/check", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          domain: trimmedDomain,
          dkimSelector: trimmedSelector,
        }),
      });

      const data = (await response.json()) as ApiResponse;

      if (!response.ok) {
        setRequestError(data.message);
        return;
      }

      setResult(data);
    } catch {
      setRequestError("通信に失敗しました。時間を置いて再度お試しください。");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div>
      <form
        onSubmit={handleSubmit}
        onKeyDown={(event) => {
          if (showHelp && event.key === "Escape") {
            setShowHelp(false);
            helpButton.current?.focus();
          }
        }}
        className="grid gap-1 rounded-2xl border border-black/5 bg-white px-4 pt-1 pb-3 text-left shadow-panel md:grid-cols-[1.1fr_1fr_0.74fr] md:gap-x-6 md:gap-y-3 md:px-8 md:pt-4 md:pb-6"
      >
        <div className="min-w-0">
          <label
            htmlFor="domain"
            className="flex h-8 items-center md:h-9 font-bold md:text-lg"
          >
            ドメイン
          </label>

          <input
            ref={domainInput}
            id="domain"
            name="domain"
            type="text"
            maxLength={253}
            value={domain}
            aria-invalid={domainError ? true : undefined}
            aria-describedby={domainError ? "domain-error" : "domain-help"}
            readOnly={isLoading}
            autoCapitalize="none"
            spellCheck={false}
            onChange={(event) => {
              setDomain(event.target.value);
              setDomainError("");
              setSelectorError("");
              setRequestError("");
            }}
            placeholder="example.com"
            className={inputClass}
          />

          <p
            id="domain-help"
            hidden={!domain || !!domainError || result?.result?.domain === domain}
            className="mt-2 text-sm text-neutral-600"
          >
            URLではなく、example.comのようにドメインのみ入力してください。
          </p>
          {domainError && (
            <p
              id="domain-error"
              role="alert"
              className="mt-2 text-sm text-red-700"
            >
              {domainError}
            </p>
          )}
        </div>

        <div className="min-w-0">
          <div className="flex h-8 items-center md:h-9">
            <label
              htmlFor="dkim-selector"
              className="font-bold md:text-lg"
            >
              DKIMセレクタ
            </label>
            <button
              ref={helpButton}
              type="button"
              aria-label="DKIMセレクタの説明"
              aria-expanded={showHelp}
              aria-controls="dkim-selector-help"
              onClick={() => setShowHelp(!showHelp)}
              className="grid size-8 cursor-pointer md:size-9 place-items-center rounded-full text-brand hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-brand"
            >
              <span
                aria-hidden="true"
                className="grid size-5 place-items-center rounded-full border-[1.5px] md:size-6 text-sm leading-none font-bold"
              >
                ?
              </span>
            </button>
          </div>
          <input
            ref={selectorInput}
            id="dkim-selector"
            name="dkim-selector"
            type="text"
            list="dkim-selector-suggestions"
            maxLength={253}
            value={dkimSelector}
            readOnly={isLoading}
            autoCapitalize="none"
            spellCheck={false}
            aria-invalid={selectorError ? true : undefined}
            aria-describedby={
              selectorError
                ? "dkim-selector-help dkim-selector-error"
                : "dkim-selector-help"
            }
            onChange={(event) => {
              setDkimSelector(event.target.value);
              setSelectorError("");
              setRequestError("");
            }}
            placeholder="google"
            className={inputClass}
          />
          <datalist id="dkim-selector-suggestions">
            {selectorSuggestions.map((suggestion) => (
              <option key={suggestion} value={suggestion} />
            ))}
          </datalist>
          <p
            id="dkim-selector-help"
            hidden={!showHelp}
            className="mt-2 text-sm leading-relaxed text-neutral-600"
          >
            DKIMセレクタは、電子署名の公開鍵を探すための名前です。
            Google Workspaceはgoogle、Microsoft 365はselector1またはselector2が代表的です。
          </p>
          {selectorError && (
            <p
              id="dkim-selector-error"
              role="alert"
              className="mt-2 text-sm text-red-700"
            >
              {selectorError}
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="mt-2 flex h-11 w-full cursor-pointer items-center justify-center gap-2 self-start rounded-lg bg-brand text-lg! font-bold! text-white transition-colors hover:bg-[#39292d] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-brand disabled:cursor-wait disabled:bg-[#705e63] motion-reduce:transition-none md:mt-9 md:h-13 md:text-xl!"
        >
          {isLoading ? (
            <>
              <span
                aria-hidden="true"
                className="size-5 rounded-full border-2 border-white/50 border-t-white motion-safe:animate-spin"
              />
              診断中...
            </>
          ) : (
            <>
              診断する
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M3 12h18m-7-7 7 7-7 7" />
              </svg>
            </>
          )}
        </button>

        {requestError && (
          <p
            role="alert"
            className="col-span-full rounded-lg bg-red-50 p-3 text-sm text-red-800"
          >
            {requestError}
          </p>
        )}
      </form>
      <p
        role="status"
        className="sr-only"
      >
        {isLoading ? "DNS設定を診断しています。" : ""}
      </p>

      {result?.result && (
        <section
          className="mt-6 text-left"
          aria-labelledby="dns-result-heading"
          aria-live="polite"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-slate-500">{result.message}</p>
              <h2
                id="dns-result-heading"
                className="mt-1 break-all text-xl font-bold text-slate-900"
              >
                {result.result.domain} の診断結果
              </h2>
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <CopyResultButton
                label="技術者向けをコピー"
                text={formatTechnicalResult(result.result)}
              />
              <CopyResultButton
                label="顧客向けをコピー"
                text={formatCustomerResult(result.result)}
              />
            </div>
          </div>

          <div className="mt-4 grid gap-4 lg:grid-cols-3">
            <DnsResultCard
              title="MX"
              status={result.result.mx.status}
              message={result.result.mx.message}
              records={result.result.mx.records}
              details={result.result.mx.details}
            />
            <DnsResultCard
              title="SPF"
              status={result.result.spf.status}
              message={result.result.spf.message}
              records={result.result.spf.records}
              details={result.result.spf.details}
            />
            <DnsResultCard
              title="DMARC"
              status={result.result.dmarc.status}
              message={result.result.dmarc.message}
              records={result.result.dmarc.records}
              details={result.result.dmarc.details}
            />
            <DnsResultCard
              title={`DKIM（${result.result.dkimSelector}）`}
              status={result.result.dkim.status}
              message={result.result.dkim.message}
              records={result.result.dkim.records}
              details={result.result.dkim.details}
            />
          </div>

          <div className="mt-6">
            <RecommendationList
              recommendations={getRecommendations(result.result)}
            />
          </div>
        </section>
      )}
    </div>
  );
}
