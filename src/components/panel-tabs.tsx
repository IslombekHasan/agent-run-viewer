"use client";

type Props<Tab extends string> = {
  label: string;
  tabs: readonly { id: Tab; label: string }[];
  selectedTab: Tab;
  onSelectTab: (tab: Tab) => void;
};

export function PanelTabs<Tab extends string>({ label, tabs, selectedTab, onSelectTab }: Props<Tab>) {
  return (
    <div role="tablist" aria-label={label} className="flex gap-1 border-b border-zinc-800 px-2">
      {tabs.map(tab => {
        const isSelected = tab.id === selectedTab;

        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            id={`tab-${tab.id}`}
            aria-selected={isSelected}
            onClick={() => onSelectTab(tab.id)}
            className={`-mb-px border-b-2 px-3 py-2.5 text-sm transition-colors ${
              isSelected ? "border-sky-400 text-zinc-50" : "border-transparent text-zinc-400 hover:text-zinc-100"
            }`}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
