import DomainForm from "./components/DomainForm";

const checks = [
  {
    name: "MX",
    title: "受信サーバーの確認",
    description: "メールを受信するサーバーが設定されているか確認します。",
  },
  {
    name: "SPF",
    title: "送信元サーバーの確認",
    description: "メールを送信できるサーバーが正しく設定されているか確認します。",
  },
  {
    name: "DMARC",
    title: "なりすまし対策の確認",
    description: "SPFやDKIMの認証に失敗したメールの扱いを確認します。",
  },
  {
    name: "DKIM",
    title: "署名鍵の確認",
    description: "指定したセレクタの公開鍵がDNSに設定されているか確認します。",
  },
];

export default function Home() {
  return (
    <div className="min-h-screen">
      <header className="flex justify-center sm:pt-3">
        <a
          href="https://yuyu-web.com/"
          className="inline-flex min-h-11 items-center pl-[0.24em] text-[1.18rem] font-[750] [font-family:system-ui,sans-serif] tracking-[0.24em] transition-colors hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand motion-reduce:transition-none sm:text-[1.7rem]"
        >
          YUYU WEB
        </a>
      </header>

      <main>
        <section className="page-width pb-8 text-center md:pb-12">
          <div className="relative isolate pt-6 pb-3 sm:pt-[4.5rem] sm:pb-8">
            <div aria-hidden="true" className="hero-globe" />
            <h1 className="text-[clamp(1.8rem,9vw,3.875rem)] leading-[1.2] font-extrabold tracking-[0.04em]">
              メール設定診断
            </h1>
            <p className="mt-2 text-[clamp(1rem,2.1vw,1.375rem)] leading-normal tracking-[0.04em] text-balance text-neutral-700">
              メールの送受信やなりすまし対策に関する
              <br className="hidden min-[360px]:max-sm:block" />
              DNS設定を確認できます。
            </p>
          </div>

          <DomainForm>
            <section className="mt-8 text-left md:mt-12">
              <h2 className="text-xl font-bold md:text-2xl">確認できる項目</h2>
              <p className="mt-2 text-sm leading-relaxed text-balance text-neutral-600 md:text-base">
                ドメインとDKIMセレクタを入力すると、メール送受信に関係する主要なDNSレコードを確認できます。
              </p>
              <div className="mt-4 grid gap-3 md:mt-6 md:grid-cols-2 md:gap-5">
                {checks.map(({ name, title, description }) => (
                  <article
                    key={name}
                    className="rounded-xl border border-black/5 bg-white p-4 shadow-panel md:rounded-2xl md:px-7 md:py-5"
                  >
                    <h3 className="flex flex-wrap items-baseline gap-x-3 font-bold">
                      <span className="text-xl font-extrabold md:text-2xl">{name}</span>
                      <span className="text-sm text-brand md:text-base">{title}</span>
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-balance text-neutral-600 md:text-base">
                      {description}
                    </p>
                  </article>
                ))}
              </div>
            </section>
          </DomainForm>
        </section>

        <section className="page-width border-t border-brand/15 pt-6 md:pt-8">
          <h2 className="font-bold">ご利用にあたって</h2>
          <p className="mt-2 text-sm leading-7 text-neutral-600">
            本ツールの診断結果は参考情報です。実際にDNSやメール設定を変更する際は、
            ご利用中のサーバー会社やメールサービスの公式情報もご確認ください。
          </p>
        </section>
      </main>

      <footer className="px-4 py-7 text-center text-xs tracking-[0.08em] text-neutral-600">
        <p>© 2026 Mail Configuration Checker</p>
      </footer>
    </div>
  );
}
