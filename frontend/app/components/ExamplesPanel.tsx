import { CollapsibleCard } from "@chatacadien/ui";
import { BookImage, Search } from "lucide-react";
import { useMemo, useState } from "react";
import type { PatrimoineStrings } from "../i18n";

export interface TopicExamples {
  topic: string;
  questions: string[];
}

interface ExamplesPanelProps {
  topics: TopicExamples[];
  strings: PatrimoineStrings;
  onSelectQuestion: (question: string) => void;
}

export function ExamplesPanel({
  topics,
  strings,
  onSelectQuestion,
}: ExamplesPanelProps) {
  const [query, setQuery] = useState("");
  const [activeTopic, setActiveTopic] = useState<string>("all");

  const effectiveTopic =
    activeTopic === "all" || topics.some((g) => g.topic === activeTopic)
      ? activeTopic
      : "all";

  const filteredQuestions = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return topics
      .filter(
        (group) => effectiveTopic === "all" || group.topic === effectiveTopic,
      )
      .flatMap((group) =>
        group.questions
          .filter((q) => !normalized || q.toLowerCase().includes(normalized))
          .map((q) => ({ topic: group.topic, question: q })),
      );
  }, [topics, effectiveTopic, query]);

  return (
    <CollapsibleCard
      title={strings.browseExamples}
      icon={<BookImage className="h-4 w-4" />}
      defaultOpen
      bodyClassName="space-y-2.5 border-t border-[var(--border-subtle)] p-3"
    >
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={strings.filterExamples}
          aria-label={strings.filterExamples}
          className="w-full rounded border border-[var(--border-strong)] bg-[var(--bg-page)] py-1.5 pr-2.5 pl-8 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
        />
      </div>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setActiveTopic("all")}
          className={`rounded px-2.5 py-1 text-[0.7rem] font-medium transition-[background-color,color] duration-150 ${
            effectiveTopic === "all"
              ? "bg-[var(--accent)] text-white"
              : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          }`}
        >
          {strings.allTopics}
        </button>
        {topics.map((group) => (
          <button
            key={group.topic}
            type="button"
            onClick={() => setActiveTopic(group.topic)}
            className={`rounded px-2.5 py-1 text-[0.7rem] font-medium transition-[background-color,color] duration-150 ${
              effectiveTopic === group.topic
                ? "bg-[var(--accent)] text-white"
                : "bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            {group.topic}
          </button>
        ))}
      </div>

      <div className="max-h-60 space-y-1.5 overflow-y-auto pr-0.5">
        {filteredQuestions.length === 0 ? (
          <p className="py-2 text-xs text-[var(--text-muted)]">
            {strings.noExamplesMatch}
          </p>
        ) : (
          filteredQuestions.map((entry) => (
            <button
              key={entry.question}
              type="button"
              onClick={() => onSelectQuestion(entry.question)}
              className="w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-page)] px-2.5 py-2 text-left text-xs leading-snug text-[var(--text-primary)] transition-[border-color,background-color] duration-150 hover:border-[var(--accent-border)] hover:bg-[var(--accent-soft)]"
            >
              {entry.question}
            </button>
          ))
        )}
      </div>
    </CollapsibleCard>
  );
}
