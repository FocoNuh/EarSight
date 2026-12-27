const toPhotoName = (label) => label.toLowerCase().replaceAll(' ', '-')

const createItems = (labels, folder, description, extension = 'jpg', version = '') => labels.map((label) => ({
  label,
  photoUrl: `/media/${folder}/${toPhotoName(label)}.${extension}${version ? `?v=${version}` : ''}`,
  description: description(label),
}))

export const ASL_LESSONS = [
  {
    id: 'asl-alphabet',
    title: 'ASL alphabet',
    description: 'Practice the ASL handshape for each letter from A to Z.',
    items: createItems(
      'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
      'asl-alphabet',
      (letter) => `ASL handshape for the letter ${letter}.`,
      'png',
      '1',
    ),
  },
  {
    id: 'numbers-0-10',
    title: 'Numbers 0–10',
    description: 'Learn the ASL signs for the numbers zero through ten.',
    items: createItems(
      Array.from({ length: 11 }, (_, index) => String(index)),
      'numbers-0-10',
      (number) => `ASL sign for the number ${number}.`,
      'png',
      '1',
    ),
  },
  {
    id: 'greetings',
    title: 'Greetings',
    description: 'Practice common greeting signs for everyday conversations.',
    items: createItems(
      ['Hello', 'Goodbye', 'Thank you', 'Please', 'Sorry'],
      'greetings',
      (sign) => `ASL sign for "${sign}".`,
    ),
  },
  {
    id: 'everyday-signs',
    title: 'Useful everyday signs',
    description: 'Practice useful signs for health, waiting, and simple answers.',
    items: createItems(
      ['Doctor', 'Pharmacy', 'Wait', 'Yes', 'No'],
      'everyday-signs',
      (sign) => `ASL sign for "${sign}".`,
    ),
  },
  {
    id: 'emergency-signs',
    title: 'Emergency and help signs',
    description: 'Practice signs that can help you request urgent assistance.',
    items: createItems(
      ['Help', 'Emergency'],
      'emergency-signs',
      (sign) => `ASL sign for "${sign}".`,
    ),
  },
]
