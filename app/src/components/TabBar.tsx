import { Icon, type IconName } from './Icon'

export type Tab = 'home' | 'learn' | 'setup' | 'readiness'

const TABS: [Tab, string, IconName][] = [
  ['home', 'בית', 'home'],
  ['learn', 'מסלול', 'route'],
  ['setup', 'תרגול', 'cards'],
  ['readiness', 'מוכנות', 'gauge'],
]

export const TabBar = ({ current, onTab }: { current: Tab; onTab: (t: Tab) => void }) => (
  <nav className="tabs" aria-label="ניווט ראשי">
    {TABS.map(([tab, label, icon]) => (
      <button key={tab} data-tour={tab} aria-current={tab === current ? 'page' : undefined} onClick={() => onTab(tab)}>
        <span className="tab-icon">
          <Icon name={icon} />
        </span>
        {label}
      </button>
    ))}
  </nav>
)
