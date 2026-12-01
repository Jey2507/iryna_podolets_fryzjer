import { useCallback, useState } from 'react'
import { errorMessage } from '../../adminConfig'
import { fetchBookingsInRange } from '../../api/bookingsApi'
import {
  addTimeOff,
  fetchDayHours,
  fetchScheduleSettings,
  fetchTimeOff,
  removeDayHours,
  removeTimeOff,
  saveDayHours,
  saveScheduleSettings,
} from '../../api/scheduleApi'
import useAdminQuery from '../../hooks/useAdminQuery'
import DayPanel from './DayPanel'
import MonthCalendar from './MonthCalendar'
import ScheduleSettingsCard from './ScheduleSettingsCard'
import { monthRange, toISODate } from './calendarUtils'
import { describeDay } from './scheduleUtils'
import './SchedulePage.css'

const EMPTY_MONTH = { dayHours: {}, timeOff: [], bookings: [] }

export default function SchedulePage() {
  const settings = useAdminQuery(fetchScheduleSettings)
  const [month, setMonth] = useState(() => {
    const now = new Date()
    return new Date(now.getFullYear(), now.getMonth(), 1)
  })
  const [selectedDay, setSelectedDay] = useState(() => toISODate(new Date()))
  const [actionError, setActionError] = useState('')
  const [isBusy, setIsBusy] = useState(false)

  // Дані беремо для видимого місяця і для обраного дня (він може бути в іншому місяці).
  const { from: monthFrom, to: monthTo } = monthRange(month)
  const from = selectedDay < monthFrom ? selectedDay : monthFrom
  const to = selectedDay > monthTo ? selectedDay : monthTo
  const fetchMonth = useCallback(
    () =>
      Promise.all([
        fetchDayHours(from, to),
        fetchTimeOff(from, to),
        fetchBookingsInRange(from, to),
      ]).then(([dayHours, timeOff, bookings]) => ({ dayHours, timeOff, bookings })),
    [from, to],
  )
  const monthData = useAdminQuery(fetchMonth)
  const data = monthData.data ?? EMPTY_MONTH

  const describe = (day) => describeDay(day, { settings: settings.data, ...data })

  /** Короткий статус дня для клітинки календаря. */
  const getDayInfo = (day) => {
    const info = describe(day)
    return {
      isClosed: info.isClosed,
      hasBlockedSlots: info.partialOff.length > 0,
      hasCustomHours: Boolean(info.customHours),
      confirmed: info.bookings.filter((b) => b.status !== 'new').length,
      pending: info.bookings.filter((b) => b.status === 'new').length,
    }
  }

  const runAction = async (action) => {
    setActionError('')
    setIsBusy(true)
    try {
      await action()
      await monthData.reload()
      return true
    } catch (error) {
      setActionError(errorMessage(error))
      return false
    } finally {
      setIsBusy(false)
    }
  }

  const handleSaveSettings = async (values) => {
    const saved = await saveScheduleSettings(values)
    settings.setData(saved)
  }

  return (
    <>
      <header className="a-page-head">
        <div>
          <h1 className="a-title">Розклад</h1>
          <p className="a-subtitle">
            Робочі години, свій графік окремих днів, вихідні, відпустки й закриті години. Закритий час і візити на сайті
            обрати не можна: форма запису показує лише вільні години з урахуванням тривалості послуги.
          </p>
        </div>
      </header>

      {settings.error && <p className="a-error">{errorMessage(settings.error)}</p>}
      {monthData.error && <p className="a-error">{errorMessage(monthData.error)}</p>}
      {actionError && (
        <p className="a-error schedule__error" role="alert">
          {actionError}
        </p>
      )}

      {settings.data && (
        <div className="schedule">
          <div className="schedule__calendar a-card">
            <MonthCalendar
              month={month}
              onMonthChange={setMonth}
              selectedDay={selectedDay}
              onSelectDay={setSelectedDay}
              getDayInfo={getDayInfo}
            />
          </div>

          <div className="schedule__day a-card">
            {/* key = день: при виборі іншого дня панель плавно з'являється заново */}
            <div key={selectedDay} className="a-fade">
              <DayPanel
                day={selectedDay}
                info={describe(selectedDay)}
                isBusy={isBusy || monthData.isLoading}
                onAddTimeOff={(entry) => runAction(() => addTimeOff(entry))}
                onRemoveTimeOff={(id) => runAction(() => removeTimeOff(id))}
                onSaveDayHours={(start, end) => runAction(() => saveDayHours(selectedDay, start, end))}
                onResetDayHours={() => runAction(() => removeDayHours(selectedDay))}
              />
            </div>
          </div>

          <ScheduleSettingsCard
            key={JSON.stringify(settings.data)}
            initial={settings.data}
            onSave={handleSaveSettings}
          />
        </div>
      )}
    </>
  )
}
