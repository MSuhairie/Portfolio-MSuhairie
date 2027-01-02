/* =====================================================
   PENGATURAN SUMBER DATA PORTOFOLIO
   Hanya file ini yang perlu kamu ubah untuk menyambungkan Google Sheets.
   Panduan lengkap: PANDUAN-SPREADSHEET.md
   ===================================================== */
window.PORTFOLIO_CONFIG = {

  // ID Google Sheets kamu.
  // Ada di link spreadsheet: https://docs.google.com/spreadsheets/d/ <ID ADA DI SINI> /edit
  //
  // Kalau dikosongkan (''), website memakai file cadangan di folder assets/data/
  // (isinya sama dengan data awal), jadi website tetap tampil normal.
  sheetId: '1UiTGe4wizVrso670pBEgJcZB4NY0LQ1sYX3yHPGkwoA',

  // Opsional: kalau nama tab di spreadsheet kamu berbeda dari bawaan,
  // tulis di sini. Contoh: { projects: 'Project Saya', skills: 'Skill' }
  tabs: {},

  // Folder file CSV cadangan (dipakai kalau sheetId kosong atau Google Sheets gagal dimuat)
  localPath: 'assets/data/',

  // Batas waktu menunggu Google Sheets (milidetik) sebelum memakai cadangan
  timeout: 8000
};
