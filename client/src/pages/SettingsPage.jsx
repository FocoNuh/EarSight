import { useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import {
  createDefaultEmergencyProfile,
  normalizeEmergencyProfile,
} from '../lib/emergency'
import {
  readJSON,
  readNumber,
  removeByPrefix,
  STORAGE_KEYS,
  writeJSON,
  writeStorage,
} from '../lib/storage'
import { LANGUAGES } from '../lib/i18n.js'
import { useLanguage } from '../lib/useLanguage'
import { useT } from '../lib/useT'
import { applyTheme, getStoredTheme, saveTheme, THEMES } from '../lib/theme'

export default function SettingsPage() {
  const t = useT()
  const { language, changeLanguage, resetLanguage } = useLanguage()
  const [fontScale, setFontScale] = useState(() => readNumber(STORAGE_KEYS.fontScale, 1))
  const [theme, setTheme] = useState(() => getStoredTheme())
  const [profile, setProfile] = useState(() => normalizeEmergencyProfile(
    readJSON(STORAGE_KEYS.emergencyProfile, createDefaultEmergencyProfile()),
  ))
  const [status, setStatus] = useState('')

  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', fontScale)
  }, [fontScale])

  const changeFontScale = (event) => {
    const next = Number(event.target.value)
    setFontScale(next)
    writeStorage(STORAGE_KEYS.fontScale, next)
  }

  const changeTheme = (event) => {
    const next = saveTheme(event.target.value)
    setTheme(next)
  }

  const changeLanguageSetting = (event) => {
    changeLanguage(event.target.value)
  }

  const updateProfile = (field, value) => {
    setProfile((current) => ({ ...current, [field]: value }))
  }

  const updateContact = (index, field, value) => {
    setProfile((current) => ({
      ...current,
      contacts: current.contacts.map((contact, contactIndex) => (
        contactIndex === index ? { ...contact, [field]: value } : contact
      )),
    }))
  }

  const saveProfile = (event) => {
    event.preventDefault()
    const saved = writeJSON(STORAGE_KEYS.emergencyProfile, profile)
    setStatus(saved ? t('settings.saved') : t('settings.saveFailed'))
  }

  const deleteData = () => {
    const cleared = removeByPrefix('earsight:v1:')
    setFontScale(1)
    setTheme(applyTheme('dark'))
    resetLanguage()
    setProfile(createDefaultEmergencyProfile())
    document.documentElement.style.setProperty('--font-scale', 1)
    setStatus(cleared ? t('settings.deleted') : t('settings.deleteFailed'))
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex min-w-0 items-center justify-between pt-[.35rem]"><div className="min-w-0 wrap-anywhere"><p className="m-0 mb-[.85rem] text-[.78rem] font-[850] tracking-[.15em] text-accent">{t('settings.eyebrow')}</p><h1 className="min-w-0 m-0 text-[2.35rem] font-bold tracking-[-.04em] wrap-anywhere">{t('settings.title')}</h1></div></div>
      <section className="flex min-w-0 flex-col gap-5 rounded-[1.35rem] border border-border bg-surface p-4 wrap-anywhere">
        <label className="flex min-w-0 flex-col gap-[.55rem] font-bold text-muted" htmlFor="theme">
          {t('settings.theme')}
          <select className="min-h-12 w-full min-w-0 flex-1 rounded-[.75rem] border border-border bg-input-bg p-3 text-text" id="theme" value={theme} onChange={changeTheme}>
            {THEMES.map((item) => (
              <option key={item} value={item}>{t(`settings.${item}`)}</option>
            ))}
          </select>
        </label>
        <label className="flex min-w-0 flex-col gap-[.55rem] font-bold text-muted" htmlFor="language">
          {t('settings.language')}
          <select className="min-h-12 w-full min-w-0 flex-1 rounded-[.75rem] border border-border bg-input-bg p-3 text-text" id="language" value={language} onChange={changeLanguageSetting}>
            {LANGUAGES.map((item) => (
              <option key={item} value={item}>{t(`settings.${item === 'en' ? 'english' : 'bosnian'}`)}</option>
            ))}
          </select>
        </label>
        <label className="grid grid-cols-[1fr_auto] gap-[.55rem] text-muted" htmlFor="font-scale">
          <span>{t('settings.fontSize')}</span><strong>{Math.round(fontScale * 100)}%</strong>
          <input
            className="col-span-full w-full accent-accent"
            id="font-scale"
            type="range"
            min="1"
            max="2.5"
            step=".1"
            value={fontScale}
            onChange={changeFontScale}
          />
        </label>
      </section>

      <form className="flex min-w-0 flex-col gap-5 rounded-[1.35rem] border border-border bg-surface p-4 wrap-anywhere" onSubmit={saveProfile}>
        <h2 className="m-0 font-bold">{t('settings.emergencyTitle')}</h2>
        <p className="m-0 text-muted">{t('settings.emergencyCopy')}</p>
        <div className="grid min-w-0 grid-cols-1 gap-3">
          <label className="flex min-w-0 flex-col gap-[.55rem] font-bold text-muted" htmlFor="profile-name">{t('settings.name')}
            <input
              className="min-h-12 min-w-0 w-full rounded-[.75rem] border border-border bg-input-bg p-3 text-text"
              id="profile-name"
              value={profile.name}
              maxLength={80}
              onChange={(event) => updateProfile('name', event.target.value)}
              autoComplete="name"
            />
          </label>
          <label className="flex min-w-0 flex-col gap-[.55rem] font-bold text-muted" htmlFor="medical-note">{t('settings.medicalNote')}
            <input
              className="min-h-12 min-w-0 w-full rounded-[.75rem] border border-border bg-input-bg p-3 text-text"
              id="medical-note"
              value={profile.medicalNote}
              maxLength={160}
              onChange={(event) => updateProfile('medicalNote', event.target.value)}
              placeholder={t('settings.medicalPlaceholder')}
            />
          </label>
          <label className="flex min-w-0 flex-col gap-[.55rem] font-bold text-muted" htmlFor="emergency-number">{t('settings.emergencyNumber')}
            <input
              className="min-h-12 min-w-0 w-full rounded-[.75rem] border border-border bg-input-bg p-3 text-text"
              id="emergency-number"
              value={profile.emergencyNumber}
              maxLength={20}
              inputMode="tel"
              onChange={(event) => updateProfile('emergencyNumber', event.target.value)}
              required
            />
          </label>
        </div>

        <h3 className="m-0 font-bold">{t('settings.contactsTitle')}</h3>
        <p className="m-0 text-muted">{t('settings.contactsCopy')}</p>
        <div className="grid min-w-0 grid-cols-1 gap-3">
          {profile.contacts.map((contact, index) => (
            <fieldset className="m-[0_2px] grid min-w-0 grid-cols-1 gap-3 rounded-[.75rem] border border-border p-3" key={index}>
              <legend className="px-[.35rem] text-muted">{t('settings.contact', { number: index + 1 })}</legend>
              <label className="flex min-w-0 flex-col gap-[.55rem] font-bold text-muted" htmlFor={`contact-name-${index}`}>{t('settings.contactName')}
                <input
                  className="min-h-12 min-w-0 w-full rounded-[.75rem] border border-border bg-input-bg p-3 text-text"
                  id={`contact-name-${index}`}
                  value={contact.name}
                  maxLength={80}
                  onChange={(event) => updateContact(index, 'name', event.target.value)}
                  autoComplete="off"
                />
              </label>
              <label className="flex min-w-0 flex-col gap-[.55rem] font-bold text-muted" htmlFor={`contact-phone-${index}`}>{t('settings.contactPhone')}
                <input
                  className="min-h-12 min-w-0 w-full rounded-[.75rem] border border-border bg-input-bg p-3 text-text"
                  id={`contact-phone-${index}`}
                  value={contact.phone}
                  maxLength={30}
                  inputMode="tel"
                  onChange={(event) => updateContact(index, 'phone', event.target.value)}
                  autoComplete="off"
                />
              </label>
            </fieldset>
          ))}
        </div>
        <button className="min-h-[3.25rem] max-w-full rounded-[.85rem] border-0 bg-accent p-[1px_6px] font-extrabold text-accent-contrast wrap-anywhere" type="submit">{t('settings.saveEmergency')}</button>
      </form>

      <section className="flex min-w-0 flex-col gap-5 rounded-[1.35rem] border border-border bg-surface p-4 wrap-anywhere">
        <h2 className="m-0 mb-[.35rem] font-bold">{t('settings.privacyTitle')}</h2>
        <p className="m-0 leading-[1.6] text-muted">{t('settings.privacyCopy')}</p>
      </section>
      <button className="flex min-h-[3.25rem] items-center justify-center gap-[.45rem] rounded-[.85rem] border border-[rgba(238,70,70,.5)] bg-transparent p-[1px_6px] font-extrabold text-[#ff7676]" onClick={deleteData}><Trash2 size={20} /> {t('settings.deleteData')}</button>
      {status && <p className="m-0 rounded-[.75rem] bg-surface p-4" role="status">{status}</p>}
    </div>
  )
}
