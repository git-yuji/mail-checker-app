import DomainForm from "./components/DomainForm";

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
        <section className="page-width pb-12 text-center sm:pb-16">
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

          <div className="rounded-2xl border border-black/5 bg-white p-4 shadow-panel sm:p-6">
            <DomainForm />

            <p className="mt-4 text-left text-sm text-slate-500">
              URLではなく、example.comのようにドメインのみ入力してください。
            </p>
          </div>
        </section>

        <section className="page-width pb-20">
          <div className="mx-auto max-w-5xl">
            <div className="mb-10 text-center">
              <h2 className="text-2xl font-bold">確認できる項目</h2>

              <p className="mt-3 text-balance text-slate-600">
                ドメインとDKIMセレクタを入力すると、メール送受信に関係する主要なDNSレコードを確認できます。
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-bold text-brand">SPF</p>

                <h3 className="mt-2 text-lg font-bold">送信元サーバーの確認</h3>

                <p className="mt-3 leading-7 text-slate-600">
                  メールを送信できるサーバーが正しく設定されているか確認します。
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-bold text-brand">DMARC</p>

                <h3 className="mt-2 text-lg font-bold">なりすまし対策の確認</h3>

                <p className="mt-3 leading-7 text-slate-600">
                  SPFやDKIMの認証に失敗したメールの扱いを確認します。
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-bold text-brand">MX</p>

                <h3 className="mt-2 text-lg font-bold">受信サーバーの確認</h3>

                <p className="mt-3 leading-7 text-slate-600">
                  メールを受信するサーバーが設定されているか確認します。
                </p>
              </article>

              <article className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <p className="text-sm font-bold text-brand">DKIM</p>

                <h3 className="mt-2 text-lg font-bold">署名鍵の確認</h3>

                <p className="mt-3 leading-7 text-slate-600">
                  指定したセレクタの公開鍵がDNSに設定されているか確認します。
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="border-t border-slate-200 bg-white py-10">
          <div className="page-width">
            <h2 className="font-bold">ご利用にあたって</h2>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              本ツールの診断結果は参考情報です。実際にDNSやメール設定を変更する際は、
              ご利用中のサーバー会社やメールサービスの公式情報もご確認ください。
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-slate-900 px-6 py-6 text-center text-sm text-slate-400">
        <p>© 2026 Mail Configuration Checker</p>
      </footer>
    </div>
  );
}
