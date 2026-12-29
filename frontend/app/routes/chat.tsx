import { useSearchParams } from "react-router";
import {
  APP_ICONS,
  AppShell,
  COMMON_UI_COPY,
  Composer,
  ComposerNoticeBar,
  ConfirmButton,
  type Language,
  LanguageToggle,
  NEW_CHAT_COPY,
  RelatedAppsPanel,
  type StarterItem,
  Transcript,
  WelcomeView,
  buildTranscriptLabels,
  useChat,
} from "@chatacadien/ui";
import { useEffect, useState } from "react";
import { ExamplesPanel, type TopicExamples } from "../components/ExamplesPanel";
import { GalleryGrid } from "../components/GalleryGrid";
import { STRINGS } from "../i18n";

interface ExamplesPayload {
  starters: StarterItem[];
  topics: TopicExamples[];
}

export default function ChatRoute() {
  const [params, setParams] = useSearchParams();
  const language: Language = params.get("lang") === "en" ? "en" : "fr";
  const updateParam = (key: string, value: string) => {
    const updated = new URLSearchParams(params);
    if (value) updated.set(key, value);
    else updated.delete(key);
    setParams(updated, { preventScrollReset: true });
  };
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);
  const [examples, setExamples] = useState<ExamplesPayload>({
    starters: [],
    topics: [],
  });

  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">(
    "loading",
  );
  const [attempt, retry] = useState(0);
  const strings = STRINGS[language];
  const common = COMMON_UI_COPY[language];

  useEffect(() => {
    setLoadState("loading");
    let cancelled = false;
    fetch(`/api/examples?lang=${language}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: ExamplesPayload | null) => {
        if (cancelled) return;
        if (!data) throw new Error("Missing data");
        setExamples(data);
        setLoadState("ready");
      })
      .catch(() => {
        if (!cancelled) setLoadState("error");
      });
    return () => {
      cancelled = true;
    };
  }, [language, attempt]);

  const {
    messages,
    draft,
    setDraft,
    phase,
    isStreaming,
    sendMessage,
    stop,
    regenerate,
    reviseLastFailed,
    reset,
  } = useChat({ endpoint: "/api/chat" });

  const insertQuestion = (question: string) => {
    setDraft((current) =>
      current.trim() ? current + "\n" + question : question,
    );
  };

  return (
    <AppShell
      brandTitle={strings.title}
      logoSrc={APP_ICONS.patrimoine}
      openMenuLabel={common.openMenu}
      closeMenuLabel={common.close}
      storageKey="chatpatrimoine.sidebarWidth"
      headerRight={
        <LanguageToggle
          language={language}
          onChange={(next) => updateParam("lang", next)}
        />
      }
      sidebarContent={(closeMobile) => (
        <div className="space-y-4">
          <ConfirmButton
            {...NEW_CHAT_COPY[language]}
            disabled={messages.length === 0}
            onConfirm={() => {
              reset();
              closeMobile();
            }}
          />

          <hr className="border-[var(--border-subtle)]" />

          {loadState === "loading" ? (
            <p role="status">
              {language === "fr" ? "Chargement…" : "Loading…"}
            </p>
          ) : loadState === "error" ? (
            <div role="alert" className="text-sm">
              {language === "fr"
                ? "Chargement impossible. "
                : "Could not load questions. "}
              <button
                className="underline hover:text-[var(--accent)]"
                onClick={() => retry(attempt + 1)}
              >
                {language === "fr" ? "Réessayer" : "Retry"}
              </button>
            </div>
          ) : (
            <ExamplesPanel
              topics={examples.topics}
              strings={strings}
              onSelectQuestion={(question) => {
                insertQuestion(question);
                closeMobile();
              }}
            />
          )}

          <RelatedAppsPanel currentApp="patrimoine" language={language} />
        </div>
      )}
      sidebarFooter={strings.footerAttribution}
      footer={
        <div className="mx-auto max-w-5xl space-y-2">
          <ComposerNoticeBar language={language} />
          <Composer
            value={draft}
            onChange={setDraft}
            onSubmit={sendMessage}
            onStop={stop}
            isStreaming={isStreaming}
            placeholder={strings.placeholder}
            sendLabel={common.send}
            stopLabel={common.stop}
            language={language}
          />
        </div>
      }
    >
      {messages.length === 0 ? (
        <WelcomeView
          title={strings.title}
          logoSrc={APP_ICONS.patrimoine}
          intro={strings.intro}
          starterPrompt={common.starterPrompt}
          starters={loadState === "ready" ? examples.starters : []}
          onSelectStarter={insertQuestion}
        />
      ) : (
        <Transcript
          messages={messages}
          phase={phase}
          isStreaming={isStreaming}
          containerClassName="max-w-5xl"
          assistantAvatarSrc={APP_ICONS.patrimoine}
          userAvatarSrc={APP_ICONS.user}
          assistantName={strings.title}
          labels={buildTranscriptLabels(language, {
            thinking: strings.thinking,
            retrieval: strings.retrieval,
            writing: strings.writing,
            retry: strings.retry,
            revise: strings.revise,
            responseEmpty: strings.responseEmpty,
            responseFailed: strings.responseFailed,
            interrupted: strings.interrupted,
          })}
          onRetry={regenerate}
          onRevise={reviseLastFailed}
          renderMessageExtras={(msg) => {
            if (msg.pending || msg.error) return null;
            const items = msg.gallery ?? [];
            const showEmptyNotice = msg.content.trim().length > 0;
            if (items.length === 0 && !showEmptyNotice) return null;
            return (
              <GalleryGrid
                items={items}
                strings={strings}
                showEmptyNotice={showEmptyNotice}
              />
            );
          }}
        />
      )}
    </AppShell>
  );
}
