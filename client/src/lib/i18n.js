import { readStorage, STORAGE_KEYS } from './storage'

export const LANGUAGES = ['en']

export const translations = {
  en: {
    app: {
      skipToMain: 'Skip to main content',
      brandHome: 'EarSight home',
      primaryNav: 'Primary navigation',
      nav: {
        home: 'Home',
        captions: 'Captions',
        phrases: 'Phrases',
        learn: 'Learn',
        sos: 'SOS',
        settings: 'Open settings',
        admin: 'Users',
      },
      logout: 'Log out',
    },
    home: {
      eyebrow: 'TOOLS FOR CLEARER COMMUNICATION',
      titleLine1: 'Communicate',
      titleLine2: 'with confidence.',
      heroCopy: 'EarSight helps Deaf and hard-of-hearing people communicate with live speech captions, ready-to-share phrases, ASL lessons and an emergency card.',
      captionsKicker: 'LIVE CAPTIONS',
      captionsTitleLine1: 'Keep up',
      captionsTitleLine2: 'with every word.',
      captionsButton: 'Start a conversation',
      captionsNote: 'Internet required · Transcripts are never saved',
      previewText: 'Hello, how can I help you?',
      phrasesTitle: 'Say it with a tap',
      quickPhrases: 'Quick phrases',
      browsePhrases: 'Browse phrases',
      learnTitle: 'Learn ASL',
      learnButton: 'Start lessons',
    },
    auth: {
      loginTitle: 'Log in',
      registerTitle: 'Create account',
      email: 'Email',
      password: 'Password',
      login: 'Log in',
      register: 'Create account',
      wait: 'Please wait…',
      newHere: 'New to EarSight?',
      existingAccount: 'Already have an account?',
      switchToRegister: 'Create an account',
      switchToLogin: 'Log in',
      checking: 'Checking your sign-in…',
    },
    admin: {
      eyebrow: 'ADMINISTRATION',
      title: 'Users',
      intro: 'All registered accounts and their current sign-in status.',
      refresh: 'Refresh users',
      userSummary: '{count} registered · {active} active',
      updated: 'Updated {time}',
      loading: 'Loading users…',
      empty: 'No accounts have been created yet.',
      noMatches: 'No users match the current search and role filter.',
      searchLabel: 'Search users',
      searchPlaceholder: 'Search by email',
      roleFilterLabel: 'Role',
      allRoles: 'All roles',
      createdAt: 'Created {time}',
      lastActive: 'Last active {time}',
      online: 'online',
      offline: 'offline',
      adminRole: 'admin',
      userRole: 'user',
    },
    categories: {
      General: 'General',
      Pharmacy: 'Pharmacy',
      Doctor: 'Doctor',
      Bank: 'Bank',
      Transport: 'Transport',
    },
    captions: {
      eyebrow: 'LIVE CAPTIONS',
      title: 'Captions',
      clear: 'Clear transcript',
      listening: 'Listening...',
      ready: 'Ready to listen',
      unavailable: 'Speech recognition unavailable',
      empty: 'Start listening to see captions here.',
      transcript: 'Transcript',
      fontSize: 'Text size',
      start: 'Start listening',
      stop: 'Stop listening',
      fallback: 'Speech recognition is unavailable. Use typed mode below.',
      typedLabel: 'Typed mode',
      typedPlaceholder: 'Type what someone says...',
      add: 'Add',
    },
    speechErrors: {
      'not-allowed': 'Microphone access was blocked. Allow microphone access in browser settings, or use typed mode.',
      'service-not-allowed': 'Speech recognition is blocked by this browser. Use typed mode instead.',
      'language-not-supported': 'This language is not supported for speech recognition. Use typed mode or change the browser language.',
      network: 'Speech recognition could not reach its browser service. Check your connection or use typed mode.',
      'audio-capture': 'No microphone was found or it is unavailable. Check your microphone or use typed mode.',
      'start-failed': 'Speech recognition could not start. Use typed mode.',
      'restart-failed': 'Speech recognition could not restart. Use typed mode.',
      unavailable: 'Speech recognition is unavailable in this browser. Use typed mode.',
    },
    phrases: {
      eyebrow: 'QUICK RESPONSES',
      title: 'Phrases',
      filters: 'Phrase filters',
      favorites: 'Favorites',
      emptyFavorites: 'No favorite phrases yet.',
      emptyCategory: 'No phrases in this category yet.',
      editPhrase: 'Edit phrase',
      save: 'Save',
      favoriteAdd: 'Add {text} to favorites',
      favoriteRemove: 'Remove {text} from favorites',
      edit: 'Edit {text}',
      delete: 'Delete {text}',
      deleteConfirm: 'Delete this custom phrase?',
      cancel: 'Cancel',
      deleteButton: 'Delete',
      addLabel: 'Add a custom phrase to {category}',
      placeholder: 'Write a phrase...',
      add: 'Add',
      unavailable: 'Read aloud is unavailable in this browser.',
      failed: 'Read aloud failed. The phrase is still visible.',
      close: 'Close',
      rotate: 'Rotate',
      readAloud: 'Read aloud',
      packs: {
        General: [
          'Please wait a moment.',
          'I am deaf or hard of hearing.',
          'Please write or type to me.',
          'I need a little more time.',
        ],
        Pharmacy: [
          'Do I need a prescription?',
          'Are there side effects?',
          'How many times should I take this?',
          'I am allergic to penicillin.',
        ],
        Doctor: [
          'Please explain that again.',
          'Where does it hurt?',
          'Please speak slowly.',
          'I need an interpreter.',
        ],
        Bank: [
          'I would like to open an account.',
          'Please explain this fee.',
          'I need a statement.',
          'Could you write that down?',
        ],
        Transport: [
          'Where does this bus go?',
          'Which platform should I use?',
          'Please let me know when we arrive.',
          'I need help with directions.',
        ],
      },
    },
    learn: {
      eyebrow: 'SHORT LESSONS',
      title: 'Learn signs',
      intro: 'Choose a lesson, then move through each ASL sign one at a time.',
      back: 'Back to lessons',
      signCount: '{count} signs',
      previous: 'Previous',
      next: 'Next',
      progress: 'Sign {current} of {total}',
      photoComingSoon: 'Photo coming soon',
      photoHint: 'Add the photo to the matching media folder.',
      photoAlt: 'ASL sign for',
      lessonNavigation: 'Lesson navigation',
    },
    emergency: {
      kicker: 'EMERGENCY CARD',
      titleLine1: 'I AM DEAF.',
      titleLine2: 'PLEASE WRITE OR TYPE TO ME.',
      nameLabel: 'My name',
      medicalLabel: 'Medical note',
      notSet: 'Not set',
      sendLocation: 'Send my location',
      findingLocation: 'Finding location...',
      callEmergency: 'Call emergency',
      shareCard: 'Share card',
      smsMessage: 'I am deaf or hard of hearing. Please write or type to me.',
      locationUnavailable: 'My location is unavailable.',
      locationLabel: 'My location',
      accuracy: 'accuracy',
      sharedLocation: 'Location and emergency message shared.',
      sharingCancelled: 'Sharing was canceled.',
      sharingFailed: 'Sharing failed. The message is shown below.',
      copiedLocation: 'Emergency message copied to the clipboard.',
      cardShared: 'Emergency card shared.',
      cardSharingFailed: 'Sharing failed. The card text is shown below.',
      cardCopied: 'Emergency card copied to the clipboard.',
      smsOpened: 'SMS app opened for {contact}.',
    },
    settings: {
      eyebrow: 'PREFERENCES',
      title: 'Settings',
      theme: 'Theme',
      dark: 'Dark',
      light: 'Light',
      fontSize: 'Text size',
      emergencyTitle: 'Emergency profile',
      emergencyCopy: 'Saved only on this device. It is used by the emergency card and SMS sharing.',
      name: 'My name',
      medicalNote: 'Medical note',
      medicalPlaceholder: 'Medication, allergy or other important note',
      emergencyNumber: 'Local emergency number',
      contactsTitle: 'Trusted contacts',
      contactsCopy: 'Location sharing uses the first contact with a phone number.',
      contact: 'Contact {number}',
      contactName: 'Name',
      contactPhone: 'Phone',
      saveEmergency: 'Save emergency profile',
      privacyTitle: 'Privacy',
      privacyCopy: 'Personal phrases and emergency settings stay on this device. Live speech may be processed by your browser provider.',
      deleteData: 'Delete my data',
      saved: 'Emergency profile saved on this device.',
      saveFailed: 'Emergency profile could not be saved.',
      deleted: 'EarSight data was deleted.',
      deleteFailed: 'Some EarSight data could not be deleted.',
    },
  },
}

export function normalizeLanguage(value) {
  return LANGUAGES.includes(value) ? value : 'en'
}

export function getStoredLanguage() {
  return normalizeLanguage(readStorage(STORAGE_KEYS.language, 'en'))
}

export function translate(language, key, values = {}) {
  const normalized = normalizeLanguage(language)
  const parts = key.split('.')
  let value = translations[normalized]

  for (const part of parts) {
    if (!value || typeof value !== 'object' || !(part in value)) {
      value = translations.en
      for (const fallbackPart of parts) {
        if (!value || typeof value !== 'object' || !(fallbackPart in value)) return key
        value = value[fallbackPart]
      }
      break
    }
    value = value[part]
  }

  if (typeof value !== 'string') return value
  return Object.entries(values).reduce(
    (result, [name, replacement]) => result.replaceAll(`{${name}}`, String(replacement)),
    value,
  )
}
