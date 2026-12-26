export function createDefaultEmergencyProfile() {
  return {
    name: '',
    medicalNote: '',
    emergencyNumber: '122',
    contacts: [
      { name: '', phone: '' },
      { name: '', phone: '' },
    ],
  }
}

export function normalizeEmergencyProfile(value) {
  const fallback = createDefaultEmergencyProfile()
  if (!value || typeof value !== 'object') return fallback

  const contacts = Array.isArray(value.contacts)
    ? value.contacts.slice(0, 2).map((contact) => ({
      name: typeof contact?.name === 'string' ? contact.name : '',
      phone: typeof contact?.phone === 'string' ? contact.phone : '',
    }))
    : []

  while (contacts.length < 2) contacts.push({ name: '', phone: '' })

  const emergencyNumber = typeof value.emergencyNumber === 'string' && value.emergencyNumber.trim()
    ? value.emergencyNumber
    : fallback.emergencyNumber

  return {
    name: typeof value.name === 'string' ? value.name : '',
    medicalNote: typeof value.medicalNote === 'string' ? value.medicalNote : '',
    emergencyNumber: emergencyNumber === '112' ? fallback.emergencyNumber : emergencyNumber,
    contacts,
  }
}

export function getPosition({ timeout = 8000 } = {}) {
  if (!('geolocation' in navigator)) return Promise.resolve(null)

  return new Promise((resolve) => {
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve({
        lat: coords.latitude,
        lng: coords.longitude,
        accuracy: Math.round(coords.accuracy),
      }),
      () => resolve(null),
      { enableHighAccuracy: true, timeout, maximumAge: 60_000 },
    )
  })
}

export function mapsLink(position) {
  return `https://maps.google.com/?q=${position.lat.toFixed(5)},${position.lng.toFixed(5)}`
}

export function cleanPhone(phone) {
  return String(phone || '').replace(/[^\d+]/g, '')
}

export function buildSmsUrl(phone, body, userAgent = navigator.userAgent) {
  const separator = /iPhone|iPad|iPod/i.test(userAgent) ? '&' : '?'
  return `sms:${cleanPhone(phone)}${separator}body=${encodeURIComponent(body)}`
}

export function buildTelUrl(number) {
  return `tel:${cleanPhone(number)}`
}

export function buildEmergencyBody(profile, position, language = 'en') {
  const t = (key, values) => translate(language, key, values)
  const lines = [
    t('emergency.smsMessage'),
    profile.name ? `${t('emergency.nameLabel')}: ${profile.name}` : '',
    profile.medicalNote ? `${t('emergency.medicalLabel')}: ${profile.medicalNote}` : '',
    position
      ? `${t('emergency.locationLabel')}: ${mapsLink(position)} (${t('emergency.accuracy')} ±${position.accuracy} m)`
      : t('emergency.locationUnavailable'),
  ]
  return lines.filter(Boolean).join('\n')
}

export function buildCardBody(profile, language = 'en') {
  const t = (key) => translate(language, key)
  const lines = [
    t('emergency.smsMessage'),
    profile.name ? `${t('emergency.nameLabel')}: ${profile.name}` : '',
    profile.medicalNote ? `${t('emergency.medicalLabel')}: ${profile.medicalNote}` : '',
  ]
  return lines.filter(Boolean).join('\n')
}
import { translate } from './i18n.js'

