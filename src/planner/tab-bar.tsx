import type { JSX, KeyboardEvent, ReactNode } from 'react';

export type TabItem<K extends string> = { readonly key: K; readonly label: string };

type TabBarProps<K extends string> = {
  readonly tabs: readonly TabItem<K>[];
  readonly current: K;
  readonly onSelect: (key: K) => void;
  // Controls at the end of the row that are not tabs, such as Reset.
  readonly end?: ReactNode;
};

const tabId = (key: string): string => `tab-${key}`;
const panelId = (key: string): string => `panel-${key}`;
const ARROW_STEP: Readonly<Record<string, number>> = { ArrowRight: 1, ArrowLeft: -1 };

// The row of tabs over the planner card. The arrow keys move between tabs, as a tab list does.
export function TabBar<K extends string>({
  tabs,
  current,
  onSelect,
  end,
}: TabBarProps<K>): JSX.Element {
  const move = (event: KeyboardEvent, from: number): void => {
    const by = ARROW_STEP[event.key];
    if (by === undefined) return;
    const next = tabs[(from + by + tabs.length) % tabs.length];
    if (next === undefined) return;
    event.preventDefault();
    onSelect(next.key);
    document.getElementById(tabId(next.key))?.focus();
  };
  return (
    <div className="tab-bar">
      <div className="tabs" role="tablist" aria-label="Planner">
        {tabs.map((tab, index) => {
          const selected = tab.key === current;
          return (
            <button
              key={tab.key}
              id={tabId(tab.key)}
              type="button"
              role="tab"
              className="tab"
              aria-selected={selected}
              aria-controls={panelId(tab.key)}
              tabIndex={selected ? 0 : -1}
              onClick={() => {
                onSelect(tab.key);
              }}
              onKeyDown={(event) => {
                move(event, index);
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
      {end}
    </div>
  );
}

// The content of the selected tab, labelled by its tab.
export function TabPanel({
  tab,
  children,
}: {
  readonly tab: string;
  readonly children: ReactNode;
}): JSX.Element {
  return (
    <div id={panelId(tab)} className="tab-panel" role="tabpanel" aria-labelledby={tabId(tab)}>
      {children}
    </div>
  );
}
