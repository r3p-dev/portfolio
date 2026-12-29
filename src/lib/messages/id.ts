import type { en } from './en'

export const id: Record<keyof typeof en, string> = {
  nav_home: 'Beranda',
  nav_projects: 'Proyek',
  nav_notes: 'Catatan',
  nav_primary: 'Utama',
  a11y_skip_to_content: 'Lewati ke konten',
  settings_theme_light: 'Mode terang',
  settings_theme_dark: 'Mode gelap',
  settings_language: 'Bahasa',
  settings_language_en: 'English',
  settings_language_id: 'Bahasa Indonesia',
  footer_rights: 'Seluruh hak cipta dilindungi.',
  notes_toc: 'Di halaman ini',
  notes_toc_contents: 'Daftar isi',
  error_404_heading: 'Halaman tidak ditemukan',
  error_404_body:
    'URL itu tidak menuju ke mana pun. Mungkin sudah dipindahkan, atau memang tidak pernah ada.',
  error_back_home: 'Kembali ke beranda',
  error_read_notes: 'Baca catatan',
  home_role: 'Fullstack Developer',
  notes_lead: 'Saya menulis supaya tidak lupa caranya. Isinya kebanyakan teknis.',
  series_vps_setup_title: 'Cara Menyiapkan VPS untuk Pemula, dari Seorang Pemula',
  series_vps_setup_lead:
    'Seri lima bagian. VPS adalah komputer sewaan yang menyala terus di internet.',
  projects_lead: 'Yang sudah saya buat, termasuk yang belum selesai.',
  home_heading: 'Halo, saya Repiyan.',
  home_intro:
    'Saya membuat website dan aplikasi, dan masih terus belajar. Sekarang saya sedang menyelesaikan skripsi: <a href="{project}">sistem pesanan</a> untuk jasa cuci sepatu di Bandung.',
  home_contact:
    'Saya terbuka untuk pekerjaan. Kirim saja email ke <a href="mailto:{email}">{email}</a>, atau lihat <a href="{linkedin}" rel="me">LinkedIn</a>, <a href="{github}" rel="me">GitHub</a>, dan <a href="{cv}">CV</a> saya.',
  home_experience_heading: 'Pengalaman',
  projects_all: 'Semua proyek',
  projects_open: 'Buka {name}',
  projects_source: 'Kode sumber',
  notes_all: 'Semua catatan',
  notes_updated: 'diperbarui',
  notes_next: 'Lanjut ke',
  image_view_full: 'lihat ukuran penuh',
  image_zoom_in: 'Perbesar',
  image_zoom_out: 'Perkecil',
  image_close: 'Tutup',
  image_previous: 'Gambar sebelumnya',
  image_next: 'Gambar berikutnya',
  image_counter: 'Gambar {current} dari {total}',
  code_copy: 'Salin kode',
  code_copied: 'Tersalin',
  page_projects_title: 'Proyek',
  page_notes_title: 'Catatan',
  seo_home_description:
    'Portofolio {author}: proyek, tulisan tentang infrastruktur dan pengembangan web, serta kontak.',
  seo_notes_description:
    'Tulisan tentang infrastruktur, kontainer, server Linux, dan pengembangan web, berisi catatan dari membangun dan menjalankan berbagai hal di produksi.',
  seo_projects_description:
    'Hal-hal yang saya rancang, bangun, dan rilis: aplikasi web, platform operasional, dan infrastruktur yang menjalankannya.',
}
