import { useState } from 'react'
import { MapPin, Phone, Share2 } from 'lucide-react'
import { useLanguage } from '../lib/useLanguage'
import { useT } from '../lib/useT'
import {
  buildCardBody,
  buildEmergencyBody,
  buildSmsUrl,
  buildTelUrl,
  createDefaultEmergencyProfile,
  getPosition,
  normalizeEmergencyProfile,
} from '../lib/emergency'
import { readJSON, STORAGE_KEYS } from '../lib/storage'

async function shareText(text) {
  if (!navigator.share) return false
  try {
    await navigator.share({ text })
    return true
  } catch (error) {
    if (error?.name === 'AbortError') return 'cancelled'
    console.warn('Sharing failed.', error)
    return 'failed'
  }
}

async function copyText(text) {
  if (!navigator.clipboard) return false
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (error) {
    console.warn('Clipboard fallback failed.', error)
    return false
  }
}

export default function EmergencyPage() {
  const t = useT()
  const { language } = useLanguage()
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('')
  const [profile] = useState(() => normalizeEmergencyProfile(
    readJSON(STORAGE_KEYS.emergencyProfile, createDefaultEmergencyProfile()),
  ))

  const shareLocation = async () => {
    setLoading(true)
    setStatus('')
    const position = await getPosition()
    const body = buildEmergencyBody(profile, position, language)
    const contact = profile.contacts.find((item) => item.phone.trim())

    if (contact) {
      window.location.href = buildSmsUrl(contact.phone, body)
      setStatus(t('emergency.smsOpened', { contact: contact.name || contact.phone }))
    } else {
      const result = await shareText(body)
      if (result === true) {
        setStatus(t('emergency.sharedLocation'))
      } else if (result === 'cancelled') {
        setStatus(t('emergency.sharingCancelled'))
      } else if (result === 'failed') {
        setStatus(`${t('emergency.sharingFailed')}\n\n${body}`)
      } else if (await copyText(body)) {
        setStatus(t('emergency.copiedLocation'))
      } else {
        setStatus(body)
      }
    }
    setLoading(false)
  }

  const shareCard = async () => {
    const body = buildCardBody(profile, language)
    const result = await shareText(body)
    if (result === true) {
      setStatus(t('emergency.cardShared'))
    } else if (result === 'cancelled') {
      setStatus(t('emergency.sharingCancelled'))
    } else if (result === 'failed') {
      setStatus(`${t('emergency.cardSharingFailed')}\n\n${body}`)
    } else if (await copyText(body)) {
      setStatus(t('emergency.cardCopied'))
    } else {
      setStatus(body)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <section className="flex min-h-[21rem] flex-col justify-center rounded-[1.25rem] border border-[#ffd700] bg-[#060606] p-6 text-[#ffe500]" aria-labelledby="emergency-title">
        <p className="m-0 mb-[.85rem] text-[.78rem] font-[850] tracking-[.15em] text-accent">{t('emergency.kicker')}</p>
        <h1 className="mx-0 mt-2 mb-5 text-[clamp(2.5rem,11vw,4.5rem)] leading-[.95] font-bold tracking-[-.04em]" id="emergency-title">{t('emergency.titleLine1')}<br />{t('emergency.titleLine2')}</h1>
        <p className="my-[.35rem]">{t('emergency.nameLabel')}: <strong>{profile.name || t('emergency.notSet')}</strong></p>
        <p className="my-[.35rem]">{t('emergency.medicalLabel')}: <strong>{profile.medicalNote || t('emergency.notSet')}</strong></p>
      </section>
      <div className="grid grid-cols-2 gap-[.65rem]">
        <button className="col-span-2 flex min-h-16 flex-col items-center justify-center gap-[.35rem] rounded-2xl border-0 bg-danger p-[1px_6px] font-extrabold text-danger-contrast" onClick={shareLocation} disabled={loading} aria-busy={loading}>
          <MapPin size={22} /> {loading ? t('emergency.findingLocation') : t('emergency.sendLocation')}
        </button>
        <a className="flex min-h-16 flex-col items-center justify-center gap-[.35rem] rounded-2xl border border-border bg-surface text-text" href={buildTelUrl(profile.emergencyNumber)}>
          <Phone size={22} /> {t('emergency.callEmergency')}
        </a>
        <button className="flex min-h-16 flex-col items-center justify-center gap-[.35rem] rounded-2xl border border-border bg-surface p-[1px_6px] text-text" onClick={shareCard}><Share2 size={22} /> {t('emergency.shareCard')}</button>
      </div>
      {status && <p className="my-[1em] rounded-[.75rem] bg-surface p-4 wrap-anywhere whitespace-pre-wrap" role="status">{status}</p>}
    </div>
  )
}
