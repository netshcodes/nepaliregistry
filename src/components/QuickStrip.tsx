import * as m from 'motion/react-m'
import { useApp } from '../state'
import { tasks } from '../data/tasks'
import { hostOf, portalById } from '../data/portals'
import { Icon } from './Icons'
import { spring } from '../lib/motion'

export function QuickStrip() {
  const { t, lang } = useApp()
  return (
    <section className="section tasks" id="tasks" aria-labelledby="tasks-title">
      <div className="section-head" data-reveal>
        <h2 id="tasks-title" className="display-sm">{t('needTo')}</h2>
        <p className="section-sub">{t('needToSub')}</p>
      </div>
      <ul className="task-strip" role="list">
        {tasks.map((task) => {
          const p = portalById.get(task.portalId)!
          const label = lang === 'ne' ? task.ne : task.en
          const alt = lang === 'ne' ? task.en : task.ne
          return (
            <li key={task.id}>
              <m.a
                className="task"
                href={p.url}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.97 }}
                transition={spring.snappy}
              >
                <span className="task-icon" aria-hidden="true">
                  <Icon name={task.icon} size={22} />
                </span>
                <span className="task-label">{label}</span>
                <span className="sr-only">: {lang === 'ne' ? p.nameNe : p.nameEn},</span>
                <span className={`task-alt ${lang === 'ne' ? '' : 'ne'}`} aria-hidden="true">{alt}</span>
                <span className="task-foot">
                  <span className="task-host">{hostOf(p.url)}</span>
                  <span className="sr-only"> ({t('opensNewTab')})</span>
                  <Icon name="arrowUpRight" size={18} className="task-arrow" />
                </span>
              </m.a>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
