window.CompFaq = {
props: ['user', 'settings'],
emits: ['navigate'],
template: `
<div><q-card flat class="surface-card q-mb-md overflow-hidden"><div
class="row items-center justify-between q-pa-md q-pa-sm-lg q-col-gutter-md"
style="background: linear-gradient(135deg, var(--siwarga-primary, #0f766e) 0%, var(--siwarga-primary-darker, #134e4a) 100%); color: #fff;"
><div class="col-12 col-md"><div class="text-caption text-teal-2 text-uppercase text-weight-bold row items-center no-wrap q-gutter-xs"><q-icon name="help_center" size="16px" /><span>KHUSUS PENGURUS · PUSAT BANTUAN</span></div><div class="text-h5 text-weight-bold q-mt-xs">FAQ &amp; Panduan Operasional Pengurus</div><div class="text-body2 text-teal-1 q-mt-xs">
Rangkuman lengkap tanya-jawab seputar keuangan IPL, rekening lama, data warga, surat dinamis, program kerja, dan presensi petugas {{ settings.nama_rt || 'RT' }}.
</div></div><div class="col-12 col-md-auto row items-center q-gutter-xs"><q-chip dense color="white" text-color="teal-9" icon="quiz" class="text-weight-bold">
{{ visibleFaqItems.length }} Topik Panduan
</q-chip></div></div></q-card><q-card flat class="surface-card q-pa-md q-mb-md"><div class="row items-center q-col-gutter-sm"><div class="col-12 col-md-7"><q-input
v-model="search"
outlined dense clearable
placeholder="Cari pertanyaan... (misal: rekening lama, PDF, reset password, surat, proker, presensi)"
><template #prepend><q-icon name="search" color="teal-8" /></template></q-input></div><div class="col-12 col-md-5 row items-center justify-md-end q-gutter-xs"><q-btn outline dense no-caps size="sm" color="teal-8" icon="unfold_more" label="Buka Semua" class="q-px-sm" @click="setAllExpanded(true)" /><q-btn outline dense no-caps size="sm" color="grey-7" icon="unfold_less" label="Tutup Semua" class="q-px-sm" @click="setAllExpanded(false)" /></div></div><div class="row wrap items-center q-gutter-xs q-mt-sm"><q-chip
v-for="cat in visibleCategories"
:key="cat.key"
clickable
dense
:outline="selectedCategory !== cat.key"
:color="selectedCategory === cat.key ? 'teal-8' : 'grey-6'"
:text-color="selectedCategory === cat.key ? 'white' : 'grey-8'"
:icon="cat.icon"
class="q-px-sm"
@click="selectedCategory = cat.key"
>
{{ cat.label }} ({{ countByCategory(cat.key) }})
</q-chip></div></q-card><q-card v-if="!filteredFaqItems.length" flat class="surface-card q-pa-xl text-center"><q-icon name="search_off" size="48px" color="grey-5" /><div class="text-subtitle1 text-weight-bold text-grey-8 q-mt-sm">Topik tidak ditemukan</div><div class="text-caption text-grey-6 q-mb-md">Coba kata kunci lain atau pilih kategori "Semua Topik".</div><q-btn outline no-caps color="teal-8" label="Reset Pencarian" @click="search = ''; selectedCategory = 'all';" /></q-card><div v-else class="q-gutter-md"><div v-for="group in groupedFaqList" :key="group.key"><div class="row items-center q-gutter-xs q-mb-xs q-px-xs"><q-icon :name="group.icon" color="teal-8" size="20px" /><div class="text-subtitle2 text-weight-bold text-teal-10 text-uppercase" style="letter-spacing: 0.04em;">
{{ group.label }}
</div><q-badge color="teal-1" text-color="teal-9" class="text-weight-bold">{{ group.items.length }}</q-badge></div><q-list bordered separator class="rounded-borders bg-white overflow-hidden"><q-expansion-item
v-for="item in group.items"
:key="item.id"
v-model="expandedMap[item.id]"
header-class="q-py-sm"
expand-icon-class="text-teal-8"
><template #header><q-item-section avatar style="min-width: 36px;"><q-avatar size="30px" :color="item.superadminOnly ? 'deep-purple-1' : 'teal-1'" :text-color="item.superadminOnly ? 'deep-purple-8' : 'teal-9'" :icon="item.icon || group.icon" /></q-item-section><q-item-section><q-item-label class="text-weight-bold text-grey-9" style="line-height: 1.4;">
{{ item.q }}
</q-item-label><q-item-label v-if="item.roleTag" caption class="q-mt-xs"><q-badge :color="item.superadminOnly ? 'deep-purple-8' : 'teal-8'" outline style="font-size: 10px;">
{{ item.roleTag }}
</q-badge></q-item-label></q-item-section></template><q-card flat class="bg-grey-1"><q-card-section class="q-pt-sm q-pb-md q-px-md text-body2 text-grey-9" style="line-height: 1.65; border-top: 1px solid #e2e8f0;"><div v-if="item.summary" class="q-mb-sm">{{ item.summary }}</div><ol v-if="item.steps && item.steps.length" class="q-pl-md q-my-xs"><li v-for="(st, idx) in item.steps" :key="idx" class="q-mb-xs" v-html="st"></li></ol><div
v-if="item.tip"
class="q-mt-sm q-pa-sm rounded-borders text-caption text-teal-10"
style="background: var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-border, #99f6e4);"
><q-icon name="lightbulb" color="teal-8" size="15px" class="q-mr-xs" /><strong>Catatan:</strong> {{ item.tip }}
</div><div v-if="item.navTarget && canOpenShortcut(item.navTarget)" class="q-mt-sm"><q-btn
outline dense no-caps size="sm"
color="teal-8"
icon="open_in_new"
:label="item.navLabel || 'Buka Menu Terkait'"
class="q-px-sm"
@click="$emit('navigate', item.navTarget, item.navOpts || {})"
/></div></q-card-section></q-card></q-expansion-item></q-list></div></div></div>
`,
setup(props) {
const { ref, reactive, computed } = Vue;
const isSuperadmin = computed(() => Boolean(props.user && props.user.role === 'superadmin'));
const search = ref('');
const selectedCategory = ref('all');
const expandedMap = reactive({});
const categories = [
{ key: 'all', label: 'Semua Topik', icon: 'apps' },
{ key: 'keuangan', label: 'Keuangan & IPL', icon: 'account_balance_wallet' },
{ key: 'warga', label: 'Data Warga & Akun', icon: 'groups' },
{ key: 'surat_info', label: 'Surat & Pengumuman', icon: 'description' },
{ key: 'proker', label: 'Program Kerja', icon: 'assignment_turned_in' },
{ key: 'presensi', label: 'Presensi Petugas', icon: 'badge' }
];
const allFaqItems = [
{
id: 'faq-rek-lama',
category: 'keuangan',
icon: 'account_balance_wallet',
roleTag: 'Bendahara · Ketua RT · Superadmin',
q: 'Bagaimana cara memverifikasi warga yang transfer ke rekening lama agar lunas tanpa menambah saldo rekening aktif?',
summary: 'Gunakan opsi verifikasi Non-Kas (Rekening Lama) di menu Verifikasi Bendahara agar status IPL warga tetap Lunas tanpa mencampur saldo kas rekening baru:',
steps: [
'Buka menu <strong>Verifikasi Bendahara</strong> → klik tombol <strong>Setujui</strong> pada bukti bayar warga.',
'Pilih opsi <strong>Lunas — Transfer ke Rekening Lama (Tanpa Masuk Buku Kas)</strong>.',
'Isi keterangan rekening lama (opsional). Untuk Ketua RT &amp; Superadmin, Anda juga bisa mencentang opsi agar nominalnya otomatis ditambahkan ke <strong>Kolom Info Saldo Rekening Lama</strong> di Laporan Keuangan.',
'Klik <strong>Konfirmasi Lunas (Tanpa Kas)</strong>. Status warga menjadi <strong>Lunas</strong> &amp; kwitansi tetap terbit, sementara saldo rekening aktif tidak bertambah.'
],
navTarget: 'finance_verif',
navLabel: 'Buka Verifikasi Bendahara',
keywords: 'rekening lama skip kas non kas verifikasi bendahara saldo'
},
{
id: 'faq-kolom-rek-lama',
category: 'keuangan',
icon: 'view_column',
roleTag: 'Ketua RT · Superadmin',
q: 'Bagaimana cara menambah atau mengedit Kolom Info Saldo Rekening Lama di Laporan Keuangan?',
summary: 'Ketua RT dan Superadmin dapat menambahkan kartu informasi saldo tambahan (seperti saldo yang masih berada di rekening pengurus lama) tanpa mengganggu rumus Buku Kas aktif:',
steps: [
'Buka menu <strong>Buku Kas &amp; Laporan</strong>.',
'Klik tombol <strong>Kelola Info Saldo Tambahan / Rekening Lama</strong> di bagian atas ringkasan saldo.',
'Tambahkan judul kolom, nominal saldo, keterangan rekening, dan warna kartu lalu klik <strong>Simpan</strong>.'
],
navTarget: 'finance_report',
navLabel: 'Buka Buku Kas & Laporan',
keywords: 'kolom tambahan saldo rekening lama laporan keuangan'
},
{
id: 'faq-preview-pdf',
category: 'keuangan',
icon: 'picture_as_pdf',
roleTag: 'Bendahara · Ketua RT · Pengurus',
q: 'Bagaimana cara melihat pratinjau bukti IPL (termasuk file PDF) tanpa error cookie Google Drive?',
summary: 'Seluruh bukti pembayaran IPL & transaksi kas disimpan di folder Google Drive Private dan dibuka melalui proxy terenkripsi server:',
steps: [
'Klik tombol <strong>Preview Bukti</strong> di menu Verifikasi Bendahara, Tagihan IPL, atau Arus Kas.',
'Tunggu sesaat saat sistem mengambil file dari Drive Private melalui server — gambar tampil dengan fitur <strong>Zoom &amp; Putar</strong>, sedangkan file <strong>PDF</strong> langsung tampil di viewer lokal tanpa meminta login/cookie Google.',
'Gunakan tombol <strong>Unduh</strong> atau <strong>Buka Tab Baru</strong> di kanan atas dialog preview jika ingin menyimpan atau melihat layar penuh.'
],
tip: 'Sebelum warga mengirim bukti IPL, warga juga sudah melihat pratinjau gambar langsung + konfirmasi pengecekan data agar meminimalkan salah kirim file.',
navTarget: 'finance_verif',
navLabel: 'Buka Verifikasi Bendahara',
keywords: 'preview bukti ipl pdf cookie google drive error gagal muat'
},
{
id: 'faq-hapus-bukti',
category: 'keuangan',
icon: 'delete_forever',
roleTag: 'Bendahara · Ketua RT · Superadmin',
q: 'Bagaimana cara menghapus bukti pembayaran jika statusnya Ditolak atau Revisi (termasuk file di Google Drive)?',
summary: 'Untuk mencegah penumpukan file bukti yang salah atau buram di Google Drive, sistem menyediakan penghapusan sekaligus ke Trash Drive:',
steps: [
'Saat klik <strong>Tolak</strong> atau <strong>Revisi</strong> di Verifikasi Bendahara, centang opsi <strong>Sekalian hapus file gambar bukti dari aplikasi &amp; Google Drive</strong>.',
'Atau pada tagihan yang sudah berstatus Ditolak / Belum Bayar, klik tombol <strong>Hapus Bukti</strong> (merah) di tabel Tagihan IPL atau di dalam dialog Preview Bukti.',
'File asli di Google Drive otomatis dipindahkan ke Sampah (Trash) agar kuota Drive tetap hemat.'
],
navTarget: 'finance_ipl',
navLabel: 'Buka Tagihan IPL',
keywords: 'hapus bukti ditolak revisi drive trash sampah'
},
{
id: 'faq-kolektibilitas',
category: 'keuangan',
icon: 'donut_large',
roleTag: 'Semua Pengurus',
q: 'Mengapa jumlah rumah di Kolektibilitas IPL Dashboard berbeda dengan total seluruh baris di sheet Keluarga?',
summary: 'Perhitungan <strong>Kolektibilitas IPL</strong> dan <strong>Total Rumah Aktif</strong> di Dashboard serta tab Akun Pengguna sengaja hanya menghitung rumah berpenghuni yang benar-benar aktif:',
steps: [
'Rumah berstatus <strong>Aktif</strong> dan hunian <strong>Tetap / Kontrak</strong> dihitung.',
'Rumah berstatus <strong>Kosong</strong>, <strong>Nonaktif</strong>, <strong>SEKRETARIAT</strong>, <strong>PETUGAS</strong>, dan rumah yang seluruh akun loginnya dinonaktifkan <strong>tidak ikut dihitung</strong> agar persentase kolektibilitas akurat.'
],
navTarget: 'dashboard',
navLabel: 'Lihat Dashboard Utama',
keywords: 'kolektibilitas ipl jumlah warga rumah aktif dashboard akun pengguna'
},
{
id: 'faq-revisi-verif',
category: 'keuangan',
icon: 'history',
roleTag: 'Bendahara · Ketua RT · Superadmin',
q: 'Bagaimana jika Bendahara salah klik Setujui atau Tolak pada bukti pembayaran warga?',
summary: 'Gunakan fitur <strong>Revisi Verifikasi</strong> di menu Verifikasi Bendahara:',
steps: [
'Buka menu <strong>Verifikasi Bendahara</strong> → pindah ke tab <strong>Riwayat Verifikasi</strong>.',
'Cari rumah/periode yang salah klik → tekan tombol <strong>Revisi</strong>.',
'Pilih apakah dikembalikan ke <strong>Menunggu Verifikasi</strong> (bukti lama tetap ada) atau <strong>Belum Bayar</strong> (warga unggah ulang), lalu isi alasan revisi.',
'Jika status <strong>Lunas</strong> dibatalkan, transaksi Kas Masuk IPL terkait di Buku Kas akan <strong>otomatis dihapus</strong> agar saldo tetap klop.'
],
navTarget: 'finance_verif',
navLabel: 'Buka Riwayat Verifikasi',
keywords: 'revisi salah klik batalkan lunas riwayat verifikasi'
},
{
id: 'faq-username-kapital',
category: 'warga',
icon: 'text_fields',
roleTag: 'Semua Pengurus',
q: 'Mengapa username warga selalu diubah menjadi huruf kapital (misal C20, H01)?',
summary: 'Format username rumah warga distandarkan menggunakan <strong>huruf kapital</strong> tanpa spasi agar konsisten dengan data blok &amp; nomor rumah di Google Sheets:',
steps: [
'Saat mengetik username berpola nomor rumah (seperti <code>a05</code> atau <code>c20</code>) di layar Login maupun form Akun Pengguna, sistem otomatis mengubahnya menjadi <strong>A05</strong> / <strong>C20</strong>.',
'Untuk nomor rumah 1 sampai 9, gunakan awalan angka 0 (contoh: Blok H No. 1 → <code>H01</code>).',
'Login tetap tidak membedakan huruf besar/kecil di server sehingga warga tetap mudah masuk.'
],
keywords: 'username huruf kapital besar kecil login nomor rumah'
},
{
id: 'faq-ganti-pwd-default',
category: 'warga',
icon: 'lock_reset',
roleTag: 'Semua Pengurus',
q: 'Apa yang terjadi setelah warga/pengurus mengganti password bawaan pertama kali?',
summary: 'Demi keamanan sesi, setelah password bawaan berhasil diganti di menu Profil &amp; Password:',
steps: [
'Muncul dialog notifikasi hitungan mundur (5 detik) yang menginformasikan bahwa password baru sudah tersimpan.',
'Sesi lama otomatis dicabut dan layar diarahkan kembali ke halaman Login dengan username sudah terisi otomatis.',
'Pengguna langsung masuk ulang menggunakan <strong>password yang baru dibuat</strong>.'
],
keywords: 'ganti password default bawaan hitungan mundur login ulang'
},
{
id: 'faq-reset-pwd-mata',
category: 'warga',
icon: 'visibility',
roleTag: 'Ketua RT · Sekretaris · Superadmin',
q: 'Bagaimana cara mereset password warga yang lupa dan melihat isi password barunya sebelum dikirim?',
summary: 'Di tab <strong>Akun Pengguna</strong> (menu Pengaturan RT):',
steps: [
'Cari nama atau nomor rumah warga → klik tombol <strong>Edit (ikon pensil)</strong>.',
'Ketik password baru di kolom <strong>Password Baru</strong> atau klik tombol <strong>Acak Kuat</strong> untuk membuat password acak 10 karakter yang aman.',
'Klik <strong>ikon mata</strong> di dalam kolom password untuk melihat/menyalin password tersebut sebelum klik <strong>Simpan Akun</strong> dan mengirimkannya ke warga via WhatsApp.'
],
navTarget: 'settings',
navLabel: 'Buka Pengaturan & Akun',
keywords: 'reset password ikon mata lihat acak kuat lupa sandi'
},
{
id: 'faq-kartu-warga',
category: 'warga',
icon: 'badge',
roleTag: 'Ketua RT · Pengurus · Superadmin',
q: 'Siapa saja yang bisa mencetak Kartu Data Keluarga Warga dan kapan tombolnya muncul?',
summary: '<strong>Kartu Data Keluarga Warga</strong> dapat dicetak begitu data profil keluarga (biodata, email, HP, anggota, serta unggahan KK &amp; KTP) sudah berstatus <strong>Lengkap</strong>:',
steps: [
'<strong>Superadmin, Ketua RT, &amp; Pengurus</strong> dapat mencetak dari menu <strong>Data Warga &amp; Keluarga</strong> (kolom Kartu Warga).',
'<strong>Warga bersangkutan</strong> (termasuk pengurus) dapat melihat &amp; mencetak kartunya sendiri dari menu <strong>Profil &amp; Password</strong> begitu statusnya Lengkap.',
'Kolom opsional seperti <em>Jumlah Kendaraan</em>, <em>Kontak Darurat</em>, dan <em>Catatan Keluarga</em> di form Profil &amp; Edit KK akan otomatis terisi ke Bagian 03 kartu.'
],
navTarget: 'warga',
navLabel: 'Buka Data Warga & Keluarga',
keywords: 'kartu warga cetak kartu keluarga lengkap profil'
},
{
id: 'faq-rumah-baru',
category: 'warga',
icon: 'person_add',
roleTag: 'Ketua RT · Pengurus · Superadmin',
q: 'Bagaimana alur pendaftaran bagi rumah yang baru selesai dibangun dan belum masuk database?',
summary: 'Warga baru dapat mendaftar mandiri langsung dari layar Login tanpa perlu input manual satu per satu oleh pengurus:',
steps: [
'Di halaman Login, warga mengklik <strong>Daftar Warga Baru</strong>, mengisi data KK, anggota keluarga, password, serta mengunggah foto KK &amp; KTP.',
'Di Dashboard &amp; sidebar pengurus muncul notifikasi angka pengajuan baru pada menu <strong>Data Warga &amp; Keluarga</strong>.',
'Buka tab <strong>Pendaftaran Warga Baru</strong> → periksa dokumen → klik <strong>Setujui</strong>. Data KK, Warga, dan akun login otomatis dibuat &amp; aktif.'
],
navTarget: 'warga',
navOpts: { tab: 'pendaftaran' },
navLabel: 'Buka Tab Pendaftaran Warga',
keywords: 'daftar warga baru rumah baru dibangun persetujuan pendaftaran'
},
{
id: 'faq-surat-dinamis',
category: 'surat_info',
icon: 'description',
roleTag: 'Ketua RT · Sekretaris · Superadmin',
q: 'Apakah format surat (Pengantar / Domisili) dan nama Ketua RT / Ketua RW bisa diubah tanpa edit kode?',
summary: 'Ya — seluruh template format surat bersifat <strong>dinamis</strong> dan tersimpan di database:',
steps: [
'Buka menu <strong>Administrasi Surat</strong> → tombol <strong>Kelola Format Surat</strong> (untuk menambah jenis surat baru atau mengubah isi template yang sudah ada).',
'Nama <strong>Ketua RT</strong>, <strong>Ketua RW</strong>, <strong>Alamat Sekretariat</strong>, dan <strong>Kode Pos</strong> diambil otomatis dari menu <strong>Pengaturan RT → Identitas RT &amp; Keuangan</strong>.',
'Saat periode kepengurusan RT atau RW berganti, cukup ubah nama di Pengaturan RT maka seluruh kop &amp; tanda tangan surat otomatis menyesuaikan.'
],
navTarget: 'surat',
navLabel: 'Buka Administrasi Surat',
keywords: 'format surat dinamis template ketua rt ketua rw domisili pengantar'
},
{
id: 'faq-popup-ketua',
category: 'surat_info',
icon: 'campaign',
roleTag: 'Ketua RT · Superadmin',
q: 'Bagaimana cara membuat Pop-Up Informasi Ketua RT yang langsung muncul setelah warga login?',
summary: 'Fitur <strong>Pop-Up Informasi Ketua RT</strong> cocok untuk himbauan mendesak, jadwal kerja bakti, atau info penting iuran:',
steps: [
'Buka menu <strong>Informasi &amp; Pengumuman</strong> → klik tombol <strong>Atur Pop-Up Info</strong> (khusus Ketua RT &amp; Superadmin).',
'Aktifkan toggle Pop-Up, isi judul, pesan, pilih warna tema, tanggal mulai/berakhir, dan frekuensi tampil (<em>Setiap Login</em>, <em>Sekali Sehari</em>, atau <em>Sekali per Update</em>).',
'Klik <strong>Pratinjau</strong> untuk mengecek tampilan, lalu klik <strong>Simpan</strong>. Setiap warga/pengurus yang login akan langsung melihat pop-up tersebut.'
],
navTarget: 'info',
navLabel: 'Buka Informasi & Pengumuman',
keywords: 'pop up popup informasi ketua rt login himbauan'
},
{
id: 'faq-proker-akses',
category: 'proker',
icon: 'assignment_turned_in',
roleTag: 'Semua Pengurus Divisi · Bendahara · Ketua RT',
q: 'Siapa saja yang bisa melihat, mengedit, dan mengekspor Program Kerja Divisi?',
summary: 'Hak akses Program Kerja diatur otomatis berdasarkan jabatan pengurus:',
steps: [
'<strong>Masing-masing Divisi</strong> (Keamanan, Sarana &amp; Lingkungan, Sosial, Humas, Pemuda, Kerohanian, dll.): dapat melihat, menambah, dan mengedit <strong>program kerja divisinya sendiri</strong> (termasuk tanggal kegiatan &amp; ajuan anggaran).',
'<strong>Ketua RT &amp; Superadmin</strong>: dapat melihat, mengedit, memberi catatan, dan menyetujui program kerja <strong>seluruh divisi</strong>.',
'<strong>Bendahara</strong>: otomatis dapat <strong>melihat seluruh ajuan anggaran semua divisi</strong> (mode baca saja, tidak bisa mengedit divisi lain).',
'Tersedia tombol <strong>Export Excel (.xlsx)</strong> 2 sheet lengkap dan <strong>Export PDF Landscape A4</strong> untuk bahan rapat pengurus.'
],
tip: 'Angka notifikasi berwarna oranye di menu Program Kerja menghitung program yang belum Selesai — otomatis berkurang saat status diubah ke "Selesai".',
navTarget: 'kegiatan',
navOpts: { tab: 'proker' },
navLabel: 'Buka Program Kerja Divisi',
keywords: 'program kerja divisi anggaran bendahara excel pdf notif selesai'
},
{
id: 'faq-presensi-cara',
category: 'presensi',
icon: 'photo_camera',
roleTag: 'Semua Pengurus',
q: 'Bagaimana sistem Presensi Selfie & GPS Security dan Petugas Kebersihan bekerja?',
summary: 'Dirancang sangat mudah dipakai petugas lapangan namun tetap aman dari kecurangan dan kebocoran data:',
steps: [
'Petugas login memakai username singkat (misal <code>SEC01</code> / <code>KBR01</code>) dan <strong>PIN 6 digit acak</strong> (PIN lemah seperti <code>123456</code> otomatis ditolak).',
'Saat absen Masuk/Pulang, petugas memilih shift (<strong>Shift Reguler</strong>, <strong>Shift Pagi</strong>, atau <strong>Shift Malam</strong>) lalu wajib ambil <strong>foto selfie kamera langsung</strong>.',
'Foto otomatis diberi watermark waktu &amp; lokasi lalu dikompres di HP hingga <strong>&lt; 1 MB</strong> (divalidasi ulang di server), jam absen diambil dari server <strong>WIB resmi</strong>, dan jarak GPS dihitung di server terhadap titik radius perumahan.',
'Akun petugas <strong>terisolasi penuh</strong> — tidak bisa mengakses data warga, surat, ataupun keuangan. Sebaliknya, seluruh pengurus &amp; warga dapat memantau rekap kehadiran serta ekspor Excel/PDF.'
],
navTarget: 'presensi',
navLabel: 'Buka Monitoring Presensi',
keywords: 'presensi security kebersihan selfie gps shift reguler pagi malam pin'
}
];
const visibleCategories = computed(() =>
categories.filter(c => !c.superadminOnly || isSuperadmin.value)
);
const visibleFaqItems = computed(() =>
allFaqItems.filter(it => !it.superadminOnly || isSuperadmin.value)
);
const filteredFaqItems = computed(() => {
const q = String(search.value || '').trim().toLowerCase();
return visibleFaqItems.value.filter(it => {
if (selectedCategory.value !== 'all' && it.category !== selectedCategory.value) return false;
if (!q) return true;
const haystack = [
it.q,
it.summary || '',
(it.steps || []).join(' '),
it.tip || '',
it.keywords || '',
it.roleTag || ''
].join(' ').toLowerCase();
return q.split(/\s+/).every(word => haystack.indexOf(word) !== -1);
});
});
const groupedFaqList = computed(() => {
const cats = visibleCategories.value.filter(c => c.key !== 'all');
return cats
.map(c => ({
key: c.key,
label: c.label,
icon: c.icon,
items: filteredFaqItems.value.filter(it => it.category === c.key)
}))
.filter(g => g.items.length > 0);
});
function countByCategory(catKey) {
if (catKey === 'all') return visibleFaqItems.value.length;
return visibleFaqItems.value.filter(it => it.category === catKey).length;
}
function setAllExpanded(open) {
filteredFaqItems.value.forEach(it => {
expandedMap[it.id] = Boolean(open);
});
}
function canOpenShortcut(target) {
if (!target) return false;
if (target === 'settings') return SiwargaAPI.isAdminRole(props.user, props.settings);
if (target === 'presensi') return SiwargaAPI.isFeatureEnabled('presensi', props.settings);
return SiwargaAPI.canAccessMenu(target, props.user, props.settings);
}
if (allFaqItems.length) {
expandedMap[allFaqItems[0].id] = true;
}
return {
isSuperadmin,
search,
selectedCategory,
expandedMap,
visibleCategories,
visibleFaqItems,
filteredFaqItems,
groupedFaqList,
countByCategory,
setAllExpanded,
canOpenShortcut
};
}
};