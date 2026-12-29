import type { Locale } from '@lib/locales'

type Experience = {
  place: string
  period: string
  summary: string
}

export const LINKS = {
  email: 'repiyan@r3p.dev',
  linkedin: 'https://linkedin.com/in/muhamad-repiyan',
  github: 'https://github.com/r3p-dev',
  cv: 'https://r3p.dev/cv.pdf',
}

export const EXPERIENCES: Record<Locale, Experience[]> = {
  en: [
    {
      place: 'PT. Sumapala Integrasi Solusi',
      period: 'Internship, Apr to Jul 2025',
      summary:
        'Set up access rights in internal apps and showed location data for Kabupaten Bandung on a map.',
    },
    {
      place: 'Freelance',
      period: 'Jun to Jul 2024',
      summary: 'Tidied up the look of existing websites.',
    },
    {
      place: 'Infinite Learning Indonesia',
      period: 'Internship, Feb to Jul 2024',
      summary: 'Built an online flower shop with a team.',
    },
  ],
  id: [
    {
      place: 'PT. Sumapala Integrasi Solusi',
      period: 'Magang, Apr sampai Jul 2025',
      summary:
        'Mengatur hak akses di aplikasi internal dan menampilkan data lokasi Kabupaten Bandung di peta.',
    },
    {
      place: 'Pekerja lepas',
      period: 'Jun sampai Jul 2024',
      summary: 'Merapikan tampilan website yang sudah ada.',
    },
    {
      place: 'Infinite Learning Indonesia',
      period: 'Magang, Feb sampai Jul 2024',
      summary: 'Membuat toko bunga online bersama tim.',
    },
  ],
}
