import type { IconName } from '../components/atoms'
import type { Locale } from './i18n'

type Localised = Record<Locale, string>

export const EMAIL = 'repiyan@r3p.dev'

export type Social = {
  href: string
  label: Localised
  icon: IconName
  me?: boolean
}

export const CV_URL = 'https://r3p.dev/cv.pdf'

export const socials: Social[] = [
  {
    href: 'https://linkedin.com/in/muhamad-repiyan',
    label: { en: 'LinkedIn', id: 'LinkedIn' },
    icon: 'brand-linkedin',
    me: true,
  },
  {
    href: CV_URL,
    label: { en: 'Download CV', id: 'Unduh CV' },
    icon: 'file-type-pdf',
  },
  {
    href: 'https://github.com/r3p-dev',
    label: { en: 'GitHub', id: 'GitHub' },
    icon: 'brand-github',
    me: true,
  },
]

export const services: { title: Localised; body: Localised }[] = [
  {
    title: { en: 'A website for your business', id: 'Website untuk bisnis Anda' },
    body: {
      en: 'A clear page that explains what you offer, looks right on a phone, and makes it simple for customers to order or get in touch.',
      id: 'Halaman yang menjelaskan layanan Anda dengan jelas, nyaman dibuka di HP, dan memudahkan pelanggan memesan atau menghubungi Anda.',
    },
  },
  {
    title: { en: 'A system for daily work', id: 'Sistem untuk pekerjaan harian' },
    body: {
      en: 'Orders, payments, and staff tasks in one place, where each person sees only what they need. No more searching through chats and notebooks.',
      id: 'Pesanan, pembayaran, dan tugas tim di satu tempat, dan setiap orang hanya melihat yang mereka perlukan. Tidak perlu lagi mencari di chat dan buku catatan.',
    },
  },
  {
    title: { en: 'Improving what you have', id: 'Memperbaiki yang sudah ada' },
    body: {
      en: 'An existing website that is confusing, untidy, or awkward on a phone, made consistent and comfortable to use again.',
      id: 'Website lama yang membingungkan, kurang rapi, atau sulit dipakai di HP, dibuat konsisten dan nyaman digunakan lagi.',
    },
  },
]

export const skills: { category: Localised; items: string[] }[] = [
  { category: { en: 'Languages', id: 'Bahasa pemrograman' }, items: ['TypeScript', 'PHP'] },
  {
    category: { en: 'Frontend', id: 'Frontend' },
    items: ['React', 'Svelte', 'Tailwind CSS'],
  },
  {
    category: { en: 'Backend', id: 'Backend' },
    items: ['ExpressJS', 'AdonisJS', 'Laravel', 'PostgreSQL'],
  },
  {
    category: { en: 'Tools', id: 'Alat kerja' },
    items: ['Git', 'Docker', 'Podman', 'GitHub Actions'],
  },
]

export const experiences: {
  role: Localised
  company: Localised
  start: string
  end: string
  contributions: Localised
}[] = [
  {
    role: { en: 'Fullstack Developer Intern', id: 'Fullstack Developer (Magang)' },
    company: { en: 'PT. Sumapala Integrasi Solusi', id: 'PT. Sumapala Integrasi Solusi' },
    start: '2025-04',
    end: '2025-07',
    contributions: {
      en: 'Built access controls for internal web applications, so each person only sees what their role allows, and put location data for Kabupaten Bandung on an interactive map (deck.gl).',
      id: 'Membangun pengaturan hak akses untuk aplikasi internal, sehingga setiap orang hanya melihat data sesuai perannya, dan menampilkan data lokasi Kabupaten Bandung pada peta interaktif (deck.gl).',
    },
  },
  {
    role: { en: 'Frontend Developer', id: 'Frontend Developer' },
    company: { en: 'Freelance', id: 'Pekerja lepas' },
    start: '2024-06',
    end: '2024-07',
    contributions: {
      en: 'Reworked existing pages to be easier to use on any screen size, connected them to live data, and fixed parts that looked different from one device to another.',
      id: 'Merapikan halaman yang sudah ada agar lebih mudah dipakai di semua ukuran layar, menghubungkannya dengan data dari server, dan memperbaiki tampilan yang berbeda-beda antarperangkat.',
    },
  },
  {
    role: { en: 'Fullstack Developer Intern', id: 'Fullstack Developer (Magang)' },
    company: { en: 'Infinite Learning Indonesia', id: 'Infinite Learning Indonesia' },
    start: '2024-02',
    end: '2024-07',
    contributions: {
      en: 'Built an online flower shop with a team during the MSIB internship program, from the pages customers see to the product data behind them.',
      id: 'Membangun toko bunga online bersama tim dalam program magang MSIB, dari halaman yang dilihat pelanggan sampai pengelolaan data di baliknya.',
    },
  },
]
