(function () {
function showFatalError(title, detail) {
var root = document.getElementById('q-app');
if (!root) return;
root.innerHTML =
'<div style="min-height:100vh;display:flex;align-items:center;justify-content:center;padding:24px;background:#f8fafc;">' +
'<div style="max-width:540px;width:100%;background:#fff;border:1px solid #fecaca;border-radius:14px;padding:24px;box-shadow:0 8px 24px rgba(15,23,42,0.08);">' +
'<div style="font-weight:800;font-size:17px;color:#b91c1c;margin-bottom:8px;">' + title + '</div>' +
'<div style="font-size:13px;color:#334155;line-height:1.5;white-space:pre-wrap;">' + detail + '</div>' +
'</div>' +
'</div>';
}
if (typeof window.Vue === 'undefined' || typeof window.Quasar === 'undefined') {
showFatalError(
'Gagal Memuat Library Vue 3 / Quasar Framework',
'Pastikan koneksi internet aktif dan akses ke https://cdn.jsdelivr.net tidak diblokir browser/jaringan Anda, lalu muat ulang halaman.'
);
return;
}
const { createApp, ref, reactive, computed, watch, onMounted, onUnmounted } = Vue;
const MENU_TITLES = {
dashboard: 'Dashboard Utama',
warga: 'Data Warga & Keluarga',
surat: 'Administrasi Surat',
info: 'Informasi & Pengumuman',
kegiatan: 'Kegiatan & Pengaduan',
presensi: 'Presensi Petugas',
finance_ipl: 'SIWARGA Finance — Tagihan IPL',
finance_verif: 'SIWARGA Finance — Verifikasi Bendahara',
finance_kas: 'SIWARGA Finance — Kas Masuk & Keluar',
finance_report: 'SIWARGA Finance — Buku Kas & Laporan',
donasi: 'Donasi & Sumbangan Warga',
settings: 'Pengaturan RT & Akun',
profile: 'Profil Saya & Ubah Password',
faq: 'FAQ & Panduan Pengurus',
faq_warga: 'FAQ Warga'
};
const ROOT_TEMPLATE = `

<div v-if="!appReady" class="siwarga-splash"><div class="siwarga-splash-card"><div class="siwarga-splash-logo-wrap"><div class="siwarga-splash-ring-outer"></div><div class="siwarga-splash-ring"></div><siwarga-logo :src="settings.logo_url" :size="62" variant="color" class="siwarga-splash-emblem" /></div><div class="siwarga-splash-title">SIWARGA GKA</div><div class="siwarga-splash-sub-brand">Sistem Informasi Warga GKA</div><div class="siwarga-splash-sub">{{ settings.nama_lingkungan || 'Perumahan Griya Kedaung Asri' }}</div><div class="siwarga-splash-bar"><div class="siwarga-splash-bar-fill"></div></div><div class="siwarga-splash-status">Menyiapkan aplikasi...</div></div></div><div v-else-if="!currentUser" class="login-screen row items-center justify-center q-pa-md"><div class="login-shell row"><div class="col-12 col-md-5 login-brand-panel q-pa-lg q-pa-md-xl column justify-between"><div style="position: relative; z-index: 1;"><div class="row items-center no-wrap" style="gap: 14px;"><siwarga-logo :src="settings.logo_url" :size="54" variant="light" /><div style="min-width: 0;"><div class="text-h6 text-weight-bolder leading-tight" style="letter-spacing: 0.03em;">SIWARGA GKA</div><div class="text-body2 text-weight-medium text-teal-1 leading-tight" style="opacity: 0.96;">Sistem Informasi Warga GKA</div><div class="text-caption text-teal-2 q-mt-xs" style="opacity: 0.86; line-height: 1.3;">
{{ settings.nama_rt }} · {{ settings.nama_lingkungan }}
</div></div></div><div class="q-mt-sm" v-if="isMockMode"><q-badge color="amber-8" text-color="white" class="q-px-sm q-py-xs" rounded><q-icon name="science" size="13px" class="q-mr-xs" /> Mode Preview Lokal
</q-badge></div><div class="gt-sm q-mt-lg q-mb-md" style="display: flex; flex-direction: column; gap: 10px;"><div class="login-feature-item row items-center no-wrap"><div class="login-feature-icon"><q-icon name="receipt_long" size="19px" color="amber-3" /></div><div style="min-width: 0;"><div class="text-body2 text-weight-bold leading-tight">Iuran IPL Digital</div><div class="text-caption text-teal-1" style="opacity: 0.9;">Cek tagihan &amp; unggah bukti bayar langsung</div></div></div><div class="login-feature-item row items-center no-wrap"><div class="login-feature-icon"><q-icon name="account_balance" size="19px" color="teal-2" /></div><div style="min-width: 0;"><div class="text-body2 text-weight-bold leading-tight">Transparansi Kas RT</div><div class="text-caption text-teal-1" style="opacity: 0.9;">Pantau arus kas &amp; laporan keuangan lingkungan</div></div></div><div class="login-feature-item row items-center no-wrap"><div class="login-feature-icon"><q-icon name="description" size="19px" color="light-blue-2" /></div><div style="min-width: 0;"><div class="text-body2 text-weight-bold leading-tight">Pengajuan Surat RT</div><div class="text-caption text-teal-1" style="opacity: 0.9;">Ajukan surat domisili, pengantar &amp; keterangan resmi</div></div></div><div class="login-feature-item row items-center no-wrap"><div class="login-feature-icon"><q-icon name="forum" size="19px" color="orange-3" /></div><div style="min-width: 0;"><div class="text-body2 text-weight-bold leading-tight">Pengaduan &amp; Aspirasi</div><div class="text-caption text-teal-1" style="opacity: 0.9;">Sampaikan laporan lingkungan &amp; pantau tindak lanjut</div></div></div></div></div><div class="gt-sm q-pt-lg" style="position: relative; z-index: 1; border-top: 1px solid rgba(255,255,255,0.16);"><div class="row items-center q-gutter-xs text-caption text-teal-1" v-if="settings.kelurahan || settings.kota"><q-icon name="place" size="15px" /><span>{{ [settings.kelurahan, settings.kota].filter(Boolean).join(', ') }}</span></div><div class="row items-center q-gutter-xs text-caption text-teal-1 q-mt-xs" v-if="settings.kontak_darurat"><q-icon name="support_agent" size="15px" /><span>Kontak RT: {{ settings.kontak_darurat }}</span></div></div></div><div class="col-12 col-md-7 login-form-panel q-pa-lg q-pa-md-xl column justify-center"><div><div class="login-greeting-pill q-mb-md"><q-icon :name="greetingIcon" size="15px" /><span>{{ greetingText }}</span></div><div class="text-h5 text-weight-bolder text-grey-9 leading-tight">Masuk ke Akun Anda</div><div class="text-body2 text-grey-6 q-mt-xs q-mb-md">
Format Username: <strong>&lt;Blok&gt;&lt;Nomor Rumah&gt;</strong> tanpa spasi (contoh: <strong>C20</strong>).
<div class="text-caption text-teal-9 q-mt-xs" style="background: var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-soft2, #ccfbf1); border-radius: 8px; padding: 6px 10px; line-height: 1.4;"><q-icon name="info" size="14px" class="q-mr-xs" style="vertical-align: -2px;" />
Gabungkan <strong>Blok + Nomor Rumah</strong> (contoh: <strong>Z20</strong>). Jika nomor rumah <strong>1 sampai 9</strong>, tambahkan angka <strong>0</strong> di awal (contoh: Blok H No. 1 → <strong>H01</strong>).
</div></div><q-form @submit.prevent="handleLogin" class="q-gutter-md"><div><div class="text-caption text-weight-bold text-grey-8 q-mb-xs">Username (&lt;Blok&gt;&lt;Nomor Rumah&gt;)</div><q-input
:model-value="loginForm.username"
@update:model-value="onLoginUsernameInput"
placeholder="Contoh: C20 atau H01"
outlined
clearable
bg-color="grey-1"
class="login-input"
autocomplete="username"
autocapitalize="characters"
:rules="[v => !!v || 'Username (<Blok><Nomor Rumah>) wajib diisi']"
><template #prepend><q-icon name="person_outline" color="teal-8" /></template></q-input></div><div><div class="text-caption text-weight-bold text-grey-8 q-mb-xs">Password</div><q-input
v-model="loginForm.password"
:type="showPassword ? 'text' : 'password'"
placeholder="Masukkan password Anda"
outlined
bg-color="grey-1"
class="login-input"
autocomplete="current-password"
:rules="[v => !!v || 'Password wajib diisi']"
><template #prepend><q-icon name="lock_outline" color="teal-8" /></template><template #append><q-btn
flat
round
dense
:icon="showPassword ? 'visibility_off' : 'visibility'"
color="grey-7"
@click="showPassword = !showPassword"
/></template></q-input></div><div class="row items-center justify-between q-mt-xs"><q-checkbox v-model="rememberUsername" dense size="sm" color="teal-8" label="Ingat nomor rumah saya" class="text-caption text-grey-8" /><q-btn flat dense no-caps size="sm" color="teal-9" icon="help_outline" label="Butuh bantuan?" @click="loginHelpDialog = true" /></div><input v-model="captchaHoneypot" type="text" name="website_url" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp-trap-field" /><div class="q-mt-sm"><div
role="checkbox"
:aria-checked="captchaState === 'verified' ? 'true' : 'false'"
tabindex="0"
class="human-captcha-box"
:class="{
'is-verified': captchaState === 'verified',
'is-error': captchaState === 'error'
}"
@click="onClickHumanCaptcha($event)"
@keydown.enter.prevent="onClickHumanCaptcha($event)"
@keydown.space.prevent="onClickHumanCaptcha($event)"
><div class="row items-center no-wrap q-gutter-sm"><div class="human-captcha-check"><q-spinner v-if="captchaState === 'verifying'" color="teal-8" size="16px" :thickness="4" /><q-icon v-else-if="captchaState === 'verified'" name="check" color="white" size="17px" /></div><div><div class="text-body2 text-weight-medium" :class="captchaState === 'verified' ? 'text-green-9' : (captchaState === 'error' ? 'text-negative' : 'text-grey-9')">
{{ captchaState === 'verifying' ? 'Memverifikasi...' : 'Saya bukan robot' }}
</div><div v-if="captchaState === 'verified'" class="text-caption text-green-8" style="font-size: 11px; line-height: 1.2;">
Verifikasi berhasil · siap masuk
</div><div v-else-if="captchaState === 'error'" class="text-caption text-negative" style="font-size: 11px; line-height: 1.2;">
{{ captchaErrorMsg || 'Centang kotak ini terlebih dahulu' }}
</div></div></div><div class="column items-center text-center" style="min-width: 62px;"><q-icon :name="captchaState === 'verified' ? 'verified_user' : 'shield'" :color="captchaState === 'verified' ? 'green-7' : 'teal-8'" size="22px" /><span class="text-grey-6 text-weight-medium" style="font-size: 9.5px; line-height: 1.15;">Anti-Bot<br>SIWARGA</span></div></div></div><q-btn
type="submit"
color="teal-8"
label="Masuk ke SIWARGA"
icon-right="arrow_forward"
class="full-width text-weight-bold login-submit-btn q-mt-sm"
unelevated
no-caps
:loading="loginLoading"
/></q-form><div class="q-mt-md q-pa-sm rounded-borders" style="background: var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-border, #99f6e4);"><div class="text-caption text-teal-10 text-weight-bold text-center q-mb-xs">
Rumah Anda baru selesai dibangun dan belum masuk ke database SIWARGA?
</div><div class="row q-col-gutter-xs"><div class="col-12 col-sm-7"><q-btn
outline
no-caps
color="teal-9"
icon="person_add_alt_1"
label="Daftar Warga Baru"
class="full-width text-weight-bold bg-white"
@click="openRegDialog()"
/></div><div class="col-12 col-sm-5"><q-btn
flat
no-caps
color="teal-9"
icon="fact_check"
label="Cek Status"
class="full-width text-weight-medium"
@click="openRegStatusDialog()"
/></div></div><div class="text-center text-grey-7 q-mt-xs" style="font-size: 11px; line-height: 1.35;">
Pengajuan pendaftaran warga baru <strong>wajib disetujui Ketua RT</strong> sebelum akun aktif.
</div></div><div class="text-center text-caption text-grey-5 q-mt-lg">
{{ settings.nama_rt }} · {{ settings.nama_lingkungan }}
</div></div></div></div><q-dialog v-model="regDialog" persistent maximized-mobile><q-card style="width: 680px; max-width: 96vw; max-height: 92vh; border-radius: 16px;" class="column no-wrap"><q-card-section class="bg-teal-9 text-white row items-center justify-between q-py-sm col-auto"><div><div class="text-subtitle1 text-weight-bold row items-center q-gutter-xs"><q-icon name="person_add_alt_1" size="22px" /><span>Pendaftaran Warga Baru</span></div><div class="text-caption text-teal-2">{{ settings.nama_rt }} · {{ settings.nama_lingkungan }}</div></div><q-btn flat round dense icon="close" :disable="regSubmitting" v-close-popup /></q-card-section><q-card-section v-if="regResult" class="col scroll q-pa-md"><div class="text-center q-py-sm"><q-icon name="task_alt" color="teal-7" size="64px" /><div class="text-h6 text-weight-bold text-teal-10 q-mt-sm">Pengajuan Pendaftaran Terkirim!</div><div class="text-body2 text-grey-8 q-mt-xs">
Data Anda telah diterima dan sedang menunggu verifikasi serta <strong>persetujuan Ketua RT</strong>.
</div></div><div class="q-pa-md rounded-borders q-mt-md" style="background: var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-border, #99f6e4);"><div class="row q-col-gutter-sm text-body2"><div class="col-5 text-grey-7">No. Pendaftaran</div><div class="col-7 text-weight-bold mono-num text-teal-10">{{ regResult.id }}</div><div class="col-5 text-grey-7">Username Login</div><div class="col-7"><q-badge color="teal-8" class="text-weight-bold q-px-sm">{{ regResult.no_rumah }}</q-badge></div><div class="col-5 text-grey-7">Nama Kepala Keluarga</div><div class="col-7 text-weight-bold text-grey-9">{{ regResult.nama_lengkap }}</div><div class="col-5 text-grey-7">Status Pengajuan</div><div class="col-7"><q-badge color="amber-9" class="text-weight-bold">{{ regResult.status || 'Menunggu Persetujuan' }}</q-badge></div></div></div><q-banner rounded dense class="bg-amber-1 text-amber-10 q-mt-md" style="border: 1px solid #fcd34d;"><template #avatar><q-icon name="verified_user" color="amber-9" /></template><div class="text-caption">
Akun Anda <strong>belum bisa digunakan login</strong> sebelum disetujui oleh Ketua RT. Setelah disetujui, silakan masuk menggunakan <strong>Username ({{ regResult.no_rumah }})</strong> dan password yang Anda buat.
</div></q-banner></q-card-section><q-card-actions v-if="regResult" align="right" class="q-px-md q-py-sm bg-grey-1 col-auto" style="border-top: 1px solid #e2e8f0;"><q-btn outline no-caps color="teal-9" icon="fact_check" label="Cek Status Pendaftaran" @click="openStatusFromRegResult" /><q-btn unelevated no-caps color="teal-8" label="Selesai" v-close-popup /></q-card-actions><template v-else><q-card-section class="col scroll q-pa-md"><q-banner rounded dense class="bg-teal-1 text-teal-10 q-mb-md" style="border: 1px solid var(--siwarga-primary-border, #99f6e4);"><template #avatar><q-icon name="admin_panel_settings" color="teal-8" /></template><div class="text-caption">
Formulir ini untuk warga yang belum terdaftar di database RT. Pengajuan <strong>wajib disetujui oleh Ketua RT</strong> terlebih dahulu. Kolom bertanda <strong>*</strong> (termasuk <strong>No. HP, Email, Upload KK, dan Upload KTP</strong>) wajib dilengkapi.
</div></q-banner><q-form id="regWargaForm" @submit.prevent="submitRegForm" class="q-gutter-sm"><div class="text-subtitle2 text-weight-bold text-teal-9">1. Identitas &amp; Alamat Rumah</div><div class="row q-col-gutter-sm"><div class="col-5 col-sm-3"><q-input
v-model.trim="regForm.blok"
@update:model-value="onRegBlokChange"
outlined dense
maxlength="3"
label="Blok *"
placeholder="Contoh: G / C"
hint="Huruf blok"
:rules="[v => !!(v && /^[A-Za-z]{1,3}$/.test(String(v).trim())) || 'Isi huruf blok']"
/></div><div class="col-7 col-sm-5"><q-input
v-model.trim="regForm.no_rumah"
@update:model-value="onRegNomorChange"
@blur="onRegNomorBlur"
outlined dense
label="Nomor Rumah (<Blok><No. Rumah>) *"
placeholder="Contoh: G05, G12A, C20"
hint="Format <Blok><Nomor> (1–9 otomatis diawali 0)"
:rules="[v => !!regComputedUsername || 'Format harus <Blok><Nomor>, misal G05 / G12A / C20']"
/></div><div class="col-12 col-sm-4"><q-select v-model="regForm.status_hunian" :options="['Tetap', 'Kontrak']" outlined dense label="Status Hunian *" /></div><div class="col-12"><div class="q-pa-xs q-px-sm rounded-borders row items-center justify-between" style="background: var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-border, #99f6e4);"><div class="text-caption text-teal-10"><q-icon name="person_outline" size="16px" class="q-mr-xs" />
Username &amp; Kolom <code>no_rumah</code> (sheet Users &amp; Keluarga):
</div><q-badge :color="regComputedUsername ? 'teal-8' : 'grey-6'" class="text-subtitle2 text-weight-bold q-px-sm mono-num">
{{ regComputedUsername || 'Belum lengkap' }}
</q-badge></div></div><div class="col-12 col-sm-8"><q-input
v-model.trim="regForm.nama_lengkap"
outlined dense
label="Nama Lengkap Kepala Keluarga *"
placeholder="Sesuai KTP / KK"
:rules="[v => !!(v && String(v).trim()) || 'Nama lengkap wajib diisi']"
/></div><div class="col-12 col-sm-4"><q-select
v-model="regForm.jenis_kelamin"
:options="[{ label: 'Laki-laki', value: 'L' }, { label: 'Perempuan', value: 'P' }]"
emit-value map-options outlined dense
label="Jenis Kelamin"
/></div><div class="col-12 col-sm-6"><q-input v-model.trim="regForm.no_kk" outlined dense label="Nomor KK (16 digit)" placeholder="3674xxxxxxxxxxxx" /></div><div class="col-12 col-sm-6"><q-input v-model.trim="regForm.nik" outlined dense label="NIK Kepala Keluarga (16 digit)" placeholder="3674xxxxxxxxxxxx" /></div><div class="col-12"><q-input v-model.trim="regForm.alamat" outlined dense label="Alamat Lengkap" placeholder="Perumahan Griya Kedaung Asri Blok ... No. ..." /></div></div><q-separator class="q-my-sm" /><div class="text-subtitle2 text-weight-bold text-teal-9">2. Kontak Wajib</div><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><q-input
v-model.trim="regForm.no_hp"
outlined dense
label="Nomor WhatsApp / HP *"
placeholder="0812xxxxxxxx"
hint="Wajib — dipakai cek status & info persetujuan"
:rules="[
v => !!(v && String(v).trim()) || 'Nomor HP wajib diisi',
v => String(v || '').replace(/[^0-9]/g, '').length >= 8 || 'Nomor HP minimal 8 digit'
]"
><template #prepend><q-icon name="chat" color="green-7" /></template></q-input></div><div class="col-12 col-sm-6"><q-input
v-model.trim="regForm.email"
type="email"
outlined dense
label="Alamat Email *"
placeholder="nama@gmail.com"
hint="Wajib — notifikasi persetujuan & bukti IPL"
:rules="[
v => !!(v && String(v).trim()) || 'Email wajib diisi',
v => isValidEmail(v) || 'Format email tidak valid'
]"
><template #prepend><q-icon name="mail" color="teal-8" /></template></q-input></div></div><q-separator class="q-my-sm" /><div class="text-subtitle2 text-weight-bold text-teal-9">3. Upload Dokumen Wajib (KK &amp; KTP)</div><input ref="regKkCameraInput" type="file" accept="image/*" capture="environment" style="display:none" @change="onRegDocSelected('kk', $event)" /><input ref="regKkFileInput" type="file" accept="image/*,.pdf,application/pdf" style="display:none" @change="onRegDocSelected('kk', $event)" /><input ref="regKtpCameraInput" type="file" accept="image/*" capture="environment" style="display:none" @change="onRegDocSelected('ktp', $event)" /><input ref="regKtpFileInput" type="file" accept="image/*,.pdf,application/pdf" style="display:none" @change="onRegDocSelected('ktp', $event)" /><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><div class="q-pa-sm rounded-borders full-height" :style="regKkPayload ? 'background:var(--siwarga-primary-soft, #f0fdfa); border:1px solid #5eead4;' : 'background:#fff7ed; border:1px dashed #fb923c;'"><div class="row items-center justify-between q-mb-xs"><div class="text-caption text-weight-bold text-grey-9">Kartu Keluarga (KK) *</div><q-badge :color="regKkPayload ? 'teal-8' : 'deep-orange-7'">{{ regKkPayload ? 'Siap Diunggah' : 'Wajib' }}</q-badge></div><div v-if="regKkPreview" class="q-mb-xs text-center"><img :src="regKkPreview" alt="Pratinjau KK" style="max-height: 110px; max-width: 100%; border-radius: 8px; object-fit: contain; border: 1px solid #cbd5e1;" /></div><div v-if="regKkPayload" class="text-caption text-teal-9 ellipsis q-mb-xs"><q-icon name="attach_file" size="14px" /> {{ regKkPayload.fileName }}
</div><div class="row q-gutter-xs"><q-btn outline dense no-caps size="sm" color="teal-9" icon="photo_camera" label="Kamera" :loading="regDocBusy === 'kk'" @click="triggerRegDoc('kk', true)" /><q-btn unelevated dense no-caps size="sm" color="teal-8" icon="upload_file" label="Pilih File" :loading="regDocBusy === 'kk'" @click="triggerRegDoc('kk', false)" /><q-btn v-if="regKkPayload" flat dense round size="sm" color="negative" icon="close" @click="clearRegDoc('kk')" /></div></div></div><div class="col-12 col-sm-6"><div class="q-pa-sm rounded-borders full-height" :style="regKtpPayload ? 'background:var(--siwarga-primary-soft, #f0fdfa); border:1px solid #5eead4;' : 'background:#fff7ed; border:1px dashed #fb923c;'"><div class="row items-center justify-between q-mb-xs"><div class="text-caption text-weight-bold text-grey-9">KTP Kepala Keluarga *</div><q-badge :color="regKtpPayload ? 'teal-8' : 'deep-orange-7'">{{ regKtpPayload ? 'Siap Diunggah' : 'Wajib' }}</q-badge></div><div v-if="regKtpPreview" class="q-mb-xs text-center"><img :src="regKtpPreview" alt="Pratinjau KTP" style="max-height: 110px; max-width: 100%; border-radius: 8px; object-fit: contain; border: 1px solid #cbd5e1;" /></div><div v-if="regKtpPayload" class="text-caption text-teal-9 ellipsis q-mb-xs"><q-icon name="attach_file" size="14px" /> {{ regKtpPayload.fileName }}
</div><div class="row q-gutter-xs"><q-btn outline dense no-caps size="sm" color="teal-9" icon="photo_camera" label="Kamera" :loading="regDocBusy === 'ktp'" @click="triggerRegDoc('ktp', true)" /><q-btn unelevated dense no-caps size="sm" color="teal-8" icon="upload_file" label="Pilih File" :loading="regDocBusy === 'ktp'" @click="triggerRegDoc('ktp', false)" /><q-btn v-if="regKtpPayload" flat dense round size="sm" color="negative" icon="close" @click="clearRegDoc('ktp')" /></div></div></div></div><q-separator class="q-my-sm" /><div class="row items-center justify-between"><div class="text-subtitle2 text-weight-bold text-teal-9">4. Anggota Keluarga Lainnya (Opsional)</div><q-btn outline dense no-caps size="sm" color="teal-8" icon="add" label="Tambah Anggota" @click="addRegAnggota" /></div><div v-if="regForm.anggota.length" class="q-gutter-xs"><div v-for="(ag, idx) in regForm.anggota" :key="idx" class="row q-col-gutter-xs items-center q-pa-xs rounded-borders bg-grey-1" style="border: 1px solid #e2e8f0;"><div class="col-12 col-sm-4"><q-input v-model.trim="ag.nama_lengkap" outlined dense bg-color="white" label="Nama Anggota" /></div><div class="col-6 col-sm-3"><q-select v-model="ag.hubungan_keluarga" :options="['Istri', 'Suami', 'Anak', 'Orang Tua', 'Kerabat', 'Anggota']" outlined dense bg-color="white" label="Hubungan" /></div><div class="col-4 col-sm-2"><q-select v-model="ag.jenis_kelamin" :options="['L', 'P']" outlined dense bg-color="white" label="L/P" /></div><div class="col-10 col-sm-2"><q-input v-model.trim="ag.nik" outlined dense bg-color="white" label="NIK" /></div><div class="col-2 col-sm-1 text-right"><q-btn flat dense round size="sm" icon="delete" color="negative" @click="removeRegAnggota(idx)" /></div></div></div><div v-else class="text-caption text-grey-6">Anda juga dapat menambahkan anggota keluarga lainnya setelah akun disetujui di menu Profil.</div><q-separator class="q-my-sm" /><div class="text-subtitle2 text-weight-bold text-teal-9">5. Password Login Akun Anda</div><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><q-input
v-model="regForm.password"
:type="regShowPwd ? 'text' : 'password'"
outlined dense
label="Buat Password Login *"
hint="Minimal 8 karakter (hindari password umum seperti 12345678)"
:rules="[v => String(v || '').length >= 8 || 'Password minimal 8 karakter']"
><template #append><q-icon :name="regShowPwd ? 'visibility_off' : 'visibility'" class="cursor-pointer" @click="regShowPwd = !regShowPwd" /></template></q-input></div><div class="col-12 col-sm-6"><q-input
v-model="regForm.confirm_password"
:type="regShowPwd ? 'text' : 'password'"
outlined dense
label="Ulangi Password *"
:rules="[v => v === regForm.password || 'Konfirmasi password tidak cocok']"
/></div><div class="col-12"><q-input v-model.trim="regForm.catatan_warga" outlined dense type="textarea" rows="2" label="Catatan Tambahan untuk Ketua RT (Opsional)" placeholder="Misal: Warga baru pindahan sejak bulan ini..." /></div></div><input v-model="regCaptchaHoneypot" type="text" name="reg_website_url" tabindex="-1" autocomplete="off" aria-hidden="true" class="hp-trap-field" /><div class="q-mt-sm"><div
role="checkbox"
:aria-checked="regCaptchaState === 'verified' ? 'true' : 'false'"
tabindex="0"
class="human-captcha-box"
:class="{
'is-verified': regCaptchaState === 'verified',
'is-error': regCaptchaState === 'error'
}"
@click="onClickRegCaptcha($event)"
@keydown.enter.prevent="onClickRegCaptcha($event)"
@keydown.space.prevent="onClickRegCaptcha($event)"
><div class="row items-center no-wrap q-gutter-sm"><div class="human-captcha-check"><q-spinner v-if="regCaptchaState === 'verifying'" color="teal-8" size="16px" :thickness="4" /><q-icon v-else-if="regCaptchaState === 'verified'" name="check" color="white" size="17px" /></div><div><div class="text-body2 text-weight-medium" :class="regCaptchaState === 'verified' ? 'text-green-9' : (regCaptchaState === 'error' ? 'text-negative' : 'text-grey-9')">
{{ regCaptchaState === 'verifying' ? 'Memverifikasi...' : 'Saya bukan robot' }}
</div><div v-if="regCaptchaState === 'verified'" class="text-caption text-green-8" style="font-size: 11px; line-height: 1.2;">
Verifikasi berhasil · siap kirim pendaftaran
</div><div v-else-if="regCaptchaState === 'error'" class="text-caption text-negative" style="font-size: 11px; line-height: 1.2;">
{{ regCaptchaErrorMsg || 'Centang kotak ini terlebih dahulu' }}
</div></div></div><div class="column items-center text-center" style="min-width: 62px;"><q-icon :name="regCaptchaState === 'verified' ? 'verified_user' : 'shield'" :color="regCaptchaState === 'verified' ? 'green-7' : 'teal-8'" size="22px" /><span class="text-grey-6 text-weight-medium" style="font-size: 9.5px; line-height: 1.15;">Anti-Bot<br>SIWARGA</span></div></div></div><q-banner v-if="regMissingRequired.length > 0" rounded dense class="bg-red-1 text-red-10 q-mt-sm" style="border: 1px solid #fecaca;"><template #avatar><q-icon name="error_outline" color="negative" /></template><div class="text-caption"><strong>Belum lengkap:</strong> {{ regMissingRequired.join(', ') }}
</div></q-banner></q-form></q-card-section><q-card-actions align="right" class="q-px-md q-py-sm bg-grey-1 col-auto" style="border-top: 1px solid #e2e8f0;"><q-btn flat no-caps color="grey-8" label="Batal" :disable="regSubmitting" v-close-popup /><q-btn
type="submit"
form="regWargaForm"
unelevated
no-caps
color="teal-8"
icon="send"
label="Kirim Pendaftaran"
:loading="regSubmitting"
:disable="regMissingRequired.length > 0 || regSubmitting"
/></q-card-actions></template></q-card></q-dialog><q-dialog v-model="regStatusDialog"><q-card style="width: 460px; max-width: 94vw; border-radius: 16px;"><q-card-section class="bg-teal-9 text-white row items-center justify-between q-py-sm"><div class="text-subtitle1 text-weight-bold row items-center q-gutter-xs"><q-icon name="fact_check" size="20px" /><span>Cek Status Pendaftaran Warga</span></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="q-gutter-sm"><div class="text-caption text-grey-7">
Masukkan <strong>Username (&lt;Blok&gt;&lt;Nomor Rumah&gt;)</strong> dan <strong>4 digit terakhir Nomor HP</strong> yang Anda daftarkan untuk mengecek persetujuan Ketua RT.
</div><q-form @submit.prevent="submitCheckRegStatus" class="q-gutter-sm"><div class="row q-col-gutter-sm"><div class="col-7"><q-input v-model.trim="regStatusForm.no_rumah" outlined dense label="Username (<Blok><No. Rumah>) *" placeholder="Contoh: C20 / H01" /></div><div class="col-5"><q-input v-model.trim="regStatusForm.no_hp_last4" outlined dense maxlength="4" label="4 Digit Akhir HP *" placeholder="1234" /></div></div><q-btn type="submit" unelevated no-caps color="teal-8" icon="search" label="Cek Status Sekarang" class="full-width" :loading="regStatusLoading" /></q-form><div v-if="regStatusResult" class="q-mt-md q-pa-md rounded-borders" :style="regStatusResult.status === 'Disetujui' ? 'background:#f0fdf4; border:1px solid #86efac;' : (regStatusResult.status === 'Ditolak' ? 'background:#fef2f2; border:1px solid #fca5a5;' : 'background:#fffbeb; border:1px solid #fcd34d;')"><div class="row items-center justify-between q-mb-xs"><div class="text-caption text-grey-7 mono-num">{{ regStatusResult.id }}</div><q-badge :color="regStatusResult.status === 'Disetujui' ? 'positive' : (regStatusResult.status === 'Ditolak' ? 'negative' : 'amber-9')" class="text-weight-bold">
{{ regStatusResult.status }}
</q-badge></div><div class="text-subtitle2 text-weight-bold text-grey-9">
Rumah {{ regStatusResult.no_rumah }} — {{ regStatusResult.nama_lengkap }}
</div><div v-if="regStatusResult.diproses_oleh" class="text-caption text-grey-7 q-mt-xs">
Diproses oleh: <strong>{{ regStatusResult.diproses_oleh }}</strong></div><div v-if="regStatusResult.catatan_ketua_rt" class="text-caption text-grey-9 q-mt-xs q-pa-xs rounded-borders bg-white" style="border: 1px solid #e2e8f0;"><strong>Catatan Ketua RT:</strong> {{ regStatusResult.catatan_ketua_rt }}
</div><div v-else-if="regStatusResult.status === 'Menunggu Persetujuan'" class="text-caption text-amber-10 q-mt-xs">
Pengajuan Anda masih dalam antrean persetujuan Ketua RT. Mohon tunggu atau hubungi Ketua RT setempat.
</div><div class="q-mt-sm row q-gutter-xs" v-if="regStatusResult.status === 'Disetujui'"><q-btn unelevated dense no-caps color="teal-8" icon="login" label="Masuk Sekarang" @click="useApprovedLogin" /></div><div class="q-mt-sm row q-gutter-xs" v-else-if="regStatusResult.status === 'Ditolak'"><q-btn outline dense no-caps color="deep-orange-8" icon="refresh" label="Daftar Ulang" @click="reregisterFromStatus" /></div></div></q-card-section><q-card-actions align="right" class="q-px-md q-pb-md"><q-btn flat no-caps label="Tutup" v-close-popup /></q-card-actions></q-card></q-dialog><q-dialog v-model="loginHelpDialog"><q-card style="width: 440px; max-width: 94vw; border-radius: 16px;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold">Panduan Masuk Warga</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="q-gutter-sm text-body2 text-grey-8"><div class="row items-start no-wrap q-gutter-sm"><q-icon name="looks_one" color="teal-8" size="22px" /><div><strong>Username Warga:</strong> format <code>&lt;Blok&gt;&lt;Nomor Rumah&gt;</code> tanpa spasi (contoh: <code>C20</code> atau <code>Z20</code>). Jika nomor rumah <strong>1 sampai 9</strong>, tambahkan angka <strong>0</strong> di awal (contoh: Blok H No. 1 → <code>H01</code>).</div></div><div class="row items-start no-wrap q-gutter-sm"><q-icon name="looks_two" color="teal-8" size="22px" /><div><strong>Ubah Password &amp; Biodata:</strong> setelah berhasil masuk, buka menu <strong>Profil &amp; Password</strong> di sidebar untuk mengganti password dan memperbarui nomor WhatsApp keluarga.</div></div><div class="row items-start no-wrap q-gutter-sm"><q-icon name="looks_3" color="teal-8" size="22px" /><div><strong>Lupa Password / Belum Terdaftar?</strong> Hubungi Pengurus {{ settings.nama_rt }}:
<div class="text-teal-9 text-weight-bold q-mt-xs">{{ settings.kontak_darurat || 'Pengurus RT setempat' }}</div></div></div></q-card-section><q-card-actions align="right" class="q-px-md q-pb-md"><q-btn unelevated color="teal-8" label="Mengerti" v-close-popup /></q-card-actions></q-card></q-dialog></div><q-layout v-else view="lHh LpR lFf" class="bg-slate-50"><q-header elevated class="bg-white text-grey-9 header-border no-print"><q-toolbar class="q-px-md"><q-btn flat dense round icon="menu" color="teal-9" @click="leftDrawerOpen = !leftDrawerOpen" /><div class="q-ml-sm"><div class="text-subtitle1 text-weight-bold text-grey-9 leading-tight">{{ activeMenuTitle }}</div><div class="text-caption text-grey-6 gt-xs">{{ settings.nama_rt }} · {{ settings.nama_lingkungan }}</div></div><q-space /><q-chip v-if="isMockMode" dense color="amber-2" text-color="amber-10" icon="science" class="gt-xs">
Preview Lokal
</q-chip><q-btn
v-if="pushConfigured"
flat
round
dense
:icon="pushSubscribed ? 'notifications_active' : 'notifications_none'"
:color="pushSubscribed ? 'teal-8' : 'amber-9'"
:loading="pushBusy"
@click="togglePushSubscription"
><q-badge v-if="!pushSubscribed" color="red" rounded floating /><q-tooltip>{{ pushSubscribed ? 'Notifikasi HP aktif (klik untuk pengaturan)' : 'Aktifkan Notifikasi HP untuk Pengumuman & Kegiatan RT' }}</q-tooltip></q-btn><q-btn
v-if="pendingProkerCount > 0 && canAccessProgramKerja"
flat
round
dense
icon="assignment_turned_in"
color="indigo-8"
@click="openProgramKerjaPage"
><q-badge color="deep-orange-7" floating>{{ pendingProkerCount }}</q-badge><q-tooltip>{{ pendingProkerCount }} program kerja divisi belum selesai</q-tooltip></q-btn><q-btn
v-if="pendingVerifCount > 0 && canManageFinance && isMenuVisible('finance_verif')"
flat
round
dense
icon="fact_check"
color="deep-orange-7"
@click="navigate('finance_verif')"
><q-badge color="red" floating>{{ pendingVerifCount }}</q-badge><q-tooltip>{{ pendingVerifCount }} bukti IPL menunggu verifikasi</q-tooltip></q-btn><q-btn flat no-caps class="q-ml-xs" rounded><q-avatar size="34px" :color="isSuperadmin ? 'deep-purple-8' : 'teal-8'" text-color="white" class="q-mr-sm text-weight-bold overflow-hidden"><img
v-if="currentUser.foto_url && !headerAvatarError"
:src="currentUser.foto_url"
alt="Foto Profil"
style="width: 100%; height: 100%; object-fit: cover;"
@error="headerAvatarError = true"
/><span v-else>{{ userInitials }}</span></q-avatar><div class="text-left gt-xs"><div class="text-body2 text-weight-bold leading-tight">{{ currentUser.nama }}</div><div class="text-caption text-uppercase" :class="isSuperadmin ? 'text-deep-purple-8' : 'text-teal-8'" style="font-size:10px">{{ roleLabel(currentUser.role) }}</div></div><q-menu><q-list style="min-width: 210px"><q-item-label header class="text-grey-8"><div class="text-weight-bold">{{ currentUser.nama }}</div><div class="text-caption">Rumah: {{ currentUser.no_rumah || '-' }} · {{ roleLabel(currentUser.role) }}</div></q-item-label><q-separator /><q-item clickable v-close-popup @click="navigate('profile')"><q-item-section avatar><q-icon name="account_circle" color="teal-8" /></q-item-section><q-item-section>Profil &amp; Ubah Password</q-item-section></q-item><q-item v-if="canAccessSettings" clickable v-close-popup @click="navigate('settings')"><q-item-section avatar><q-icon name="settings" color="teal-8" /></q-item-section><q-item-section>{{ isSuperadmin ? 'Pengaturan & Kontrol Menu' : 'Pengaturan RT & Akun' }}</q-item-section></q-item><q-item clickable v-close-popup @click="confirmLogout" class="text-negative"><q-item-section avatar><q-icon name="logout" color="negative" /></q-item-section><q-item-section>Keluar</q-item-section></q-item></q-list></q-menu></q-btn></q-toolbar></q-header><q-drawer
v-model="leftDrawerOpen"
show-if-above
bordered
:width="264"
class="sidebar-drawer no-print"
><div class="sidebar-brand q-pa-md"><div class="row items-center no-wrap" style="gap: 12px;"><siwarga-logo :src="settings.logo_url" :size="44" variant="color" /><div style="min-width: 0;"><div class="text-subtitle1 text-weight-bolder text-teal-10 leading-tight">SIWARGA GKA</div><div class="text-caption text-teal-9 text-weight-medium leading-tight">Sistem Informasi Warga GKA</div><div class="text-caption text-grey-6 ellipsis" style="font-size: 11px;">{{ settings.nama_rt }} · {{ settings.nama_lingkungan }}</div></div></div></div><q-scroll-area style="height: calc(100% - 76px)"><q-list padding class="q-px-sm"><q-item
v-if="!isPetugas"
clickable
v-ripple
:active="activePage === 'dashboard'"
active-class="nav-active"
class="nav-item q-mb-xs"
@click="navigate('dashboard')"
><q-item-section avatar><q-icon name="dashboard" /></q-item-section><q-item-section>{{ menuLabel('dashboard') }}</q-item-section></q-item><template v-if="isPetugas"><q-item-label header class="nav-section-title">PRESENSI PETUGAS</q-item-label><q-item clickable v-ripple :active="activePage === 'presensi'" active-class="nav-active" class="nav-item" @click="navigate('presensi')"><q-item-section avatar><q-icon name="badge" /></q-item-section><q-item-section>Absen Masuk / Pulang</q-item-section></q-item></template><template v-if="!isPetugas && hasAnyPortalMenu"><q-item-label header class="nav-section-title">{{ groupLabel('portal') }}</q-item-label><q-item v-if="isMenuVisible('warga')" clickable v-ripple :active="activePage === 'warga'" active-class="nav-active" class="nav-item" @click="navigate('warga')"><q-item-section avatar><q-icon name="groups" /></q-item-section><q-item-section>{{ menuLabel('warga') }}</q-item-section><q-item-section side v-if="pendingRegCount > 0"><q-badge color="deep-orange-7" rounded>{{ pendingRegCount }}</q-badge></q-item-section></q-item><q-item v-if="isMenuVisible('surat')" clickable v-ripple :active="activePage === 'surat'" active-class="nav-active" class="nav-item" @click="navigate('surat')"><q-item-section avatar><q-icon name="description" /></q-item-section><q-item-section>{{ menuLabel('surat') }}</q-item-section></q-item><q-item v-if="isMenuVisible('info')" clickable v-ripple :active="activePage === 'info'" active-class="nav-active" class="nav-item" @click="navigate('info')"><q-item-section avatar><q-icon name="campaign" /></q-item-section><q-item-section>{{ menuLabel('info') }}</q-item-section></q-item><q-item v-if="isMenuVisible('kegiatan')" clickable v-ripple :active="activePage === 'kegiatan' && kegiatanInitialTab !== 'proker'" active-class="nav-active" class="nav-item" @click="navigate('kegiatan')"><q-item-section avatar><q-icon name="event_note" /></q-item-section><q-item-section>{{ menuLabel('kegiatan') }}</q-item-section></q-item><q-item v-if="canAccessProgramKerja" clickable v-ripple :active="activePage === 'kegiatan' && kegiatanInitialTab === 'proker'" active-class="nav-active" class="nav-item" @click="openProgramKerjaPage"><q-item-section avatar><q-icon name="assignment_turned_in" /></q-item-section><q-item-section>Program Kerja Divisi</q-item-section><q-item-section side v-if="pendingProkerCount > 0"><q-badge color="deep-orange-7" rounded>{{ pendingProkerCount }}</q-badge></q-item-section></q-item><q-item v-if="isFeatureEnabled('presensi')" clickable v-ripple :active="activePage === 'presensi'" active-class="nav-active" class="nav-item" @click="navigate('presensi')"><q-item-section avatar><q-icon name="badge" /></q-item-section><q-item-section>Presensi Petugas</q-item-section></q-item><q-item v-if="canAccessFaqWarga" clickable v-ripple :active="activePage === 'faq_warga'" active-class="nav-active" class="nav-item" @click="navigate('faq_warga')"><q-item-section avatar><q-icon name="live_help" /></q-item-section><q-item-section>FAQ Warga</q-item-section></q-item><q-item v-if="canAccessFaqPengurus" clickable v-ripple :active="activePage === 'faq'" active-class="nav-active" class="nav-item" @click="navigate('faq')"><q-item-section avatar><q-icon name="help_center" /></q-item-section><q-item-section>FAQ &amp; Panduan Pengurus</q-item-section></q-item></template><template v-if="!isPetugas && hasAnyFinanceMenu"><q-item-label header class="nav-section-title q-mt-sm">{{ groupLabel('finance') }}</q-item-label><q-item v-if="isMenuVisible('finance_ipl')" clickable v-ripple :active="activePage === 'finance_ipl'" active-class="nav-active" class="nav-item" @click="navigate('finance_ipl')"><q-item-section avatar><q-icon name="receipt_long" /></q-item-section><q-item-section>{{ menuLabel('finance_ipl') }}</q-item-section></q-item><q-item
v-if="canManageFinance && isMenuVisible('finance_verif')"
clickable
v-ripple
:active="activePage === 'finance_verif'"
active-class="nav-active"
class="nav-item"
@click="navigate('finance_verif')"
><q-item-section avatar><q-icon name="verified" /></q-item-section><q-item-section>{{ menuLabel('finance_verif') }}</q-item-section><q-item-section side v-if="pendingVerifCount > 0"><q-badge color="deep-orange-7" rounded>{{ pendingVerifCount }}</q-badge></q-item-section></q-item><q-item v-if="isMenuVisible('finance_kas')" clickable v-ripple :active="activePage === 'finance_kas'" active-class="nav-active" class="nav-item" @click="navigate('finance_kas')"><q-item-section avatar><q-icon name="swap_vert" /></q-item-section><q-item-section>{{ menuLabel('finance_kas') }}</q-item-section></q-item><q-item v-if="isMenuVisible('finance_report')" clickable v-ripple :active="activePage === 'finance_report'" active-class="nav-active" class="nav-item" @click="navigate('finance_report')"><q-item-section avatar><q-icon name="account_balance" /></q-item-section><q-item-section>{{ menuLabel('finance_report') }}</q-item-section></q-item><q-item v-if="canAccessDonasi" clickable v-ripple :active="activePage === 'donasi'" active-class="nav-active" class="nav-item" @click="navigate('donasi')"><q-item-section avatar><q-icon name="volunteer_activism" /></q-item-section><q-item-section>Donasi &amp; Sumbangan</q-item-section><q-item-section side v-if="pendingDonasiCount > 0"><q-badge color="deep-orange-7" rounded>{{ pendingDonasiCount }}</q-badge></q-item-section></q-item></template><template v-if="canAccessSettings"><q-item-label header class="nav-section-title q-mt-sm">ADMINISTRASI SISTEM</q-item-label><q-item clickable v-ripple :active="activePage === 'settings'" active-class="nav-active" class="nav-item" @click="navigate('settings')"><q-item-section avatar><q-icon :name="isSuperadmin ? 'admin_panel_settings' : 'tune'" /></q-item-section><q-item-section>{{ isSuperadmin ? 'Pengaturan & Kontrol Menu' : 'Pengaturan & Akun' }}</q-item-section></q-item></template><q-separator class="q-my-sm" /><q-item clickable v-ripple :active="activePage === 'profile'" active-class="nav-active" class="nav-item" @click="navigate('profile')"><q-item-section avatar><q-icon name="account_circle" /></q-item-section><q-item-section>Profil &amp; Password</q-item-section></q-item><q-item clickable v-ripple class="nav-item text-negative" @click="confirmLogout"><q-item-section avatar><q-icon name="logout" color="negative" /></q-item-section><q-item-section class="text-weight-medium">Keluar (Logout)</q-item-section></q-item></q-list></q-scroll-area></q-drawer><q-page-container><q-page class="q-pa-sm q-pa-md-md"><div class="page-wrapper"><q-banner
v-if="currentUser && currentUser.impersonated_by"
rounded
dense
class="bg-deep-purple-9 text-white q-mb-md no-print shadow-2"
><template #avatar><q-icon name="switch_account" color="amber-3" size="26px" /></template><div class="text-body2 text-weight-bold">
Mode Login As: Sedang melihat sebagai {{ currentUser.nama }} ({{ currentUser.username }} · {{ roleLabel(currentUser.role) }})
</div><div class="text-caption text-deep-purple-2">
Sesi asli Anda: {{ currentUser.impersonated_by.nama }} ({{ roleLabel(currentUser.impersonated_by.role) }})
</div><template #action><q-btn
unelevated
dense
size="sm"
color="white"
text-color="deep-purple-10"
icon="keyboard_return"
label="Kembali ke Akun Admin"
:loading="stoppingImpersonate"
@click="handleStopImpersonate"
/></template></q-banner><q-banner
v-if="pushConfigured && !pushSubscribed && !pushBannerDismissed"
rounded
dense
class="bg-teal-1 text-teal-10 q-mb-md no-print"
style="border: 1px solid var(--siwarga-primary-border, #99f6e4);"
><template #avatar><q-icon name="notifications_active" color="teal-8" size="24px" /></template><div class="text-body2 text-weight-bold">Aktifkan Notifikasi HP SIWARGA GKA</div><div class="text-caption">Terima pemberitahuan langsung di HP saat ada <strong>Pengumuman RT</strong> atau <strong>Agenda Kegiatan</strong> baru walaupun aplikasi sedang ditutup.</div><template #action><q-btn flat dense no-caps size="sm" color="grey-7" label="Nanti" @click="dismissPushBanner" /><q-btn unelevated dense no-caps size="sm" color="teal-8" icon="notifications" label="Aktifkan" :loading="pushBusy" @click="togglePushSubscription" /></template></q-banner><q-banner
v-if="currentUser && currentUser.must_change_password && activePage !== 'profile'"
rounded
dense
class="bg-amber-1 text-amber-10 q-mb-md no-print"
style="border: 1px solid #fcd34d;"
><template #avatar><q-icon name="gpp_maybe" color="amber-9" size="26px" /></template><div class="text-body2 text-weight-bold">Keamanan Akun: Anda masih menggunakan password bawaan.</div><div class="text-caption">Demi keamanan data keluarga &amp; akun Anda, segera ganti password bawaan sekarang.</div><template #action><q-btn unelevated dense size="sm" color="amber-9" text-color="white" icon="lock_reset" label="Ganti Password" @click="openChangePassword" /></template></q-banner><comp-dashboard
v-if="activePage === 'dashboard'"
:user="currentUser"
:settings="settings"
@navigate="navigate"
@pay-bill="openIplWithBill"
@update-badges="onUpdateBadges"
/><comp-warga
v-else-if="activePage === 'warga'"
:user="currentUser"
:settings="settings"
:initial-tab="wargaInitialTab"
@clear-initial-tab="wargaInitialTab = ''"
@refresh-badges="refreshBadgeCounts"
/><comp-surat
v-else-if="activePage === 'surat'"
:user="currentUser"
:settings="settings"
@settings-updated="onSettingsUpdated"
/><comp-info
v-else-if="activePage === 'info'"
:user="currentUser"
:settings="settings"
:open-popup-editor="openInfoPopupEditor"
@settings-updated="onSettingsUpdated"
@preview-popup="openKetuaPopupPreview"
@clear-open-popup-editor="openInfoPopupEditor = false"
/><comp-kegiatan
v-else-if="activePage === 'kegiatan'"
:user="currentUser"
:settings="settings"
:initial-tab="kegiatanInitialTab"
@clear-initial-tab="kegiatanInitialTab = ''"
@navigate="navigate"
@update-badges="onUpdateBadges"
/><comp-presensi
v-else-if="activePage === 'presensi'"
:user="currentUser"
:settings="settings"
@navigate="navigate"
/><comp-finance-ipl
v-else-if="activePage === 'finance_ipl'"
:user="currentUser"
:settings="settings"
:auto-open-bill-id="pendingPayBillId"
@clear-auto-open="pendingPayBillId = ''"
@refresh-badges="refreshBadgeCounts"
/><comp-finance-verif
v-else-if="activePage === 'finance_verif'"
:user="currentUser"
:settings="settings"
@refresh-badges="refreshBadgeCounts"
@settings-updated="onSettingsUpdated"
/><comp-finance-kas
v-else-if="activePage === 'finance_kas'"
:user="currentUser"
:settings="settings"
@settings-updated="onSettingsUpdated"
/><comp-finance-report
v-else-if="activePage === 'finance_report'"
:user="currentUser"
:settings="settings"
@settings-updated="onSettingsUpdated"
/><comp-donasi
v-else-if="activePage === 'donasi' && canAccessDonasi"
:user="currentUser"
:settings="settings"
@settings-updated="onSettingsUpdated"
@refresh-badges="refreshBadgeCounts"
/><comp-settings
v-else-if="activePage === 'settings'"
:user="currentUser"
:settings="settings"
@settings-updated="onSettingsUpdated"
@impersonate-started="onImpersonateStarted"
/><comp-profile
v-else-if="activePage === 'profile'"
:user="currentUser"
:settings="settings"
:initial-tab="profileInitialTab"
@user-updated="onUserUpdated"
@password-changed="onPasswordChanged"
/><comp-faq
v-else-if="activePage === 'faq' && canAccessFaqPengurus"
:user="currentUser"
:settings="settings"
@navigate="navigate"
/><comp-faq-warga
v-else-if="activePage === 'faq_warga' && canAccessFaqWarga"
:user="currentUser"
:settings="settings"
/></div></q-page></q-page-container><q-dialog v-model="ketuaPopupDialog" @hide="onCloseKetuaPopup"><q-card
class="column no-wrap"
:style="(ketuaPopupData.image_url
? 'width: 980px; max-width: 94vw;'
: 'width: 720px; max-width: 94vw;') + ' max-height: 92vh; border-radius: 16px; overflow: hidden;'"
><q-card-section :class="ketuaPopupHeaderClass" class="q-py-md col-auto"><div class="row items-start justify-between no-wrap q-gutter-sm"><div class="row items-start no-wrap q-gutter-sm"><q-avatar size="42px" color="white" :text-color="ketuaPopupAccentColor" class="shadow-1" style="flex-shrink: 0;"><q-icon :name="ketuaPopupIcon" size="23px" /></q-avatar><div><div class="row items-center q-gutter-xs q-mb-xs"><q-badge color="white" :text-color="ketuaPopupAccentColor" class="text-weight-bold">
{{ ketuaPopupData.badge || 'Informasi Ketua RT' }}
</q-badge><q-badge v-if="ketuaPopupPreviewMode" color="dark" text-color="white" class="text-weight-bold">
PRATINJAU
</q-badge></div><div class="text-h6 text-weight-bolder" style="line-height: 1.28; font-size: 18px;">
{{ ketuaPopupData.title || 'Informasi dari Ketua RT' }}
</div></div></div><q-btn flat round dense icon="close" color="white" @click="closeKetuaPopup" /></div></q-card-section><q-card-section class="col scroll q-pa-md q-pa-md-lg"><div class="row q-col-gutter-lg items-start"><div
v-if="ketuaPopupData.image_url"
:class="ketuaPopupData.content ? 'col-12 col-md-6' : 'col-12'"
><div
class="q-pa-sm rounded-borders text-center cursor-pointer relative-position"
style="background: #f8fafc; border: 1.5px solid #e2e8f0;"
@click="openKetuaPopupImageLightbox"
><img
:src="ketuaPopupData.image_url"
alt="Lampiran Informasi Ketua RT"
:style="($q.screen.gt.sm
? 'max-width: 100%; max-height: 58vh;'
: 'max-width: 100%; max-height: 320px;') + ' object-fit: contain; border-radius: 8px; display: block; margin: 0 auto;'"
/><div class="row items-center justify-center q-gutter-xs q-mt-sm"><q-btn
outline dense no-caps size="sm"
:color="ketuaPopupAccentColor"
icon="zoom_in"
label="Lihat Gambar Lebih Besar"
class="q-px-sm bg-white"
@click.stop="openKetuaPopupImageLightbox"
/></div></div></div><div
v-if="ketuaPopupData.content"
:class="ketuaPopupData.image_url ? 'col-12 col-md-6' : 'col-12'"
><div class="text-body1 text-grey-9" style="white-space: pre-line; line-height: 1.72; font-size: 15px;">
{{ ketuaPopupData.content }}
</div></div></div><div class="q-mt-md q-pt-sm row items-center justify-between text-caption text-grey-6 q-gutter-y-xs" style="border-top: 1px dashed #cbd5e1;"><div><q-icon name="person" size="14px" class="q-mr-xs" /><span>Disampaikan oleh <strong>{{ ketuaPopupData.updated_by || settings.ketua_rt || 'Ketua RT' }}</strong></span></div><div v-if="ketuaPopupData.updated_at">
{{ formatPopupDateID(ketuaPopupData.updated_at) }}
</div></div><div v-if="ketuaPopupData.display_mode === 'once_per_update' && !ketuaPopupPreviewMode" class="q-mt-sm"><q-checkbox
v-model="ketuaPopupDontShowAgain"
dense
size="sm"
color="teal-8"
label="Jangan tampilkan lagi untuk informasi ini"
class="text-caption text-grey-7"
/></div></q-card-section><q-separator class="col-auto" /><q-card-actions class="q-pa-md row items-center justify-between q-gutter-xs col-auto bg-grey-1"><div><q-btn
v-if="canEditKetuaPopup && !ketuaPopupPreviewMode"
flat dense no-caps size="sm"
color="teal-9" icon="edit" label="Edit Pop-Up"
@click="editKetuaPopupFromModal"
/></div><div class="row items-center q-gutter-xs"><q-btn
v-if="ketuaPopupData.link_menu && !ketuaPopupPreviewMode && (ketuaPopupData.link_menu === 'dashboard' || ketuaPopupData.link_menu === 'profile' || isMenuVisible(ketuaPopupData.link_menu))"
outline no-caps
:color="ketuaPopupAccentColor"
icon="open_in_new"
:label="ketuaPopupData.link_label || 'Buka Menu Terkait'"
@click="goKetuaPopupLink"
/><q-btn
unelevated no-caps
:color="ketuaPopupAccentColor"
icon="check"
label="Mengerti & Tutup"
class="q-px-md text-weight-bold"
@click="closeKetuaPopup"
/></div></q-card-actions></q-card></q-dialog><q-dialog v-model="ketuaPopupImageLightbox" maximized><q-card class="column no-wrap bg-grey-10 text-white" style="height: 100vh; width: 100vw;"><q-card-section class="row items-center justify-between q-py-sm q-px-md col-auto" style="background: rgba(15, 23, 42, 0.96); border-bottom: 1px solid rgba(255,255,255,0.12);"><div class="row items-center no-wrap q-gutter-sm" style="min-width: 0;"><q-icon name="image" color="teal-3" size="22px" /><div class="text-subtitle2 text-weight-bold ellipsis">{{ ketuaPopupData.title || 'Pratinjau Gambar Informasi' }}</div></div><div class="row items-center no-wrap q-gutter-xs"><q-btn flat round dense icon="zoom_out" color="white" :disable="ketuaPopupImageZoom <= 0.75" @click="adjustKetuaPopupZoom(-0.25)"><q-tooltip>Perkecil</q-tooltip></q-btn><q-badge color="teal-8" text-color="white" class="q-px-sm text-weight-bold" style="cursor: pointer;" @click="ketuaPopupImageZoom = 1">
{{ Math.round(ketuaPopupImageZoom * 100) }}%
</q-badge><q-btn flat round dense icon="zoom_in" color="white" :disable="ketuaPopupImageZoom >= 3" @click="adjustKetuaPopupZoom(0.25)"><q-tooltip>Perbesar</q-tooltip></q-btn><q-btn flat round dense icon="restart_alt" color="white" @click="ketuaPopupImageZoom = 1"><q-tooltip>Reset Zoom 100%</q-tooltip></q-btn><q-btn flat round dense icon="open_in_new" color="teal-3" @click="openKetuaPopupImageNewTab"><q-tooltip>Buka di Tab Baru</q-tooltip></q-btn><q-btn flat round dense icon="close" color="white" v-close-popup><q-tooltip>Tutup Pratinjau</q-tooltip></q-btn></div></q-card-section><q-card-section class="col scroll flex flex-center q-pa-md" style="background: #0f172a;" @click.self="ketuaPopupImageLightbox = false"><img
v-if="ketuaPopupData.image_url"
:src="ketuaPopupData.image_url"
alt="Pratinjau Besar Lampiran Informasi"
:style="{
width: (ketuaPopupImageZoom === 1 ? 'auto' : (Math.round(ketuaPopupImageZoom * 100) + '%')),
maxWidth: (ketuaPopupImageZoom === 1 ? '96vw' : 'none'),
maxHeight: (ketuaPopupImageZoom === 1 ? '86vh' : 'none'),
objectFit: 'contain',
borderRadius: '10px',
background: '#ffffff',
boxShadow: '0 12px 36px rgba(0,0,0,0.45)',
transition: 'width 0.15s ease'
}"
/></q-card-section></q-card></q-dialog><q-dialog v-model="pwdReloginDialog" persistent><q-card style="width: 430px; max-width: 94vw; border-radius: 14px;"><q-card-section class="bg-teal-8 text-white row items-center no-wrap q-gutter-sm"><q-icon name="verified_user" size="30px" /><div><div class="text-subtitle1 text-weight-bold">Password Berhasil Diperbarui!</div><div class="text-caption text-teal-1">Wajib login ulang demi keamanan akun Anda</div></div></q-card-section><q-card-section class="q-pt-md"><div class="text-body2 text-grey-9 q-mb-sm" style="line-height: 1.6;">
Password baru Anda sudah tersimpan dengan aman. Untuk memverifikasi sesi baru, Anda akan dialihkan ke halaman login dalam:
</div><div class="text-center q-my-md"><q-badge color="teal-9" class="text-h5 text-weight-bolder q-px-lg q-py-sm mono-num" style="border-radius: 10px;">
{{ pwdReloginCountdownSec }} detik
</q-badge></div><q-linear-progress
:value="Math.max(0, Math.min(1, pwdReloginCountdownSec / 5))"
color="teal-8"
track-color="grey-3"
rounded
size="8px"
class="q-mb-sm"
/><div class="text-caption text-grey-7 text-center">
Silakan masuk kembali menggunakan <strong>password baru</strong> Anda.
</div></q-card-section><q-separator /><q-card-actions align="right" class="q-pa-md"><q-btn
unelevated
no-caps
color="teal-8"
icon="login"
label="Login Ulang Sekarang"
class="full-width text-weight-bold"
@click="completePasswordRelogin"
/></q-card-actions></q-card></q-dialog><q-dialog v-model="idleWarningDialog" persistent><q-card style="width: 420px; max-width: 94vw; border-radius: 14px;"><q-card-section class="bg-amber-9 text-white row items-center no-wrap q-gutter-sm"><q-icon name="lock_clock" size="28px" /><div><div class="text-subtitle1 text-weight-bold">Sesi Akan Berakhir Otomatis</div><div class="text-caption text-amber-1">Perlindungan keamanan data SIWARGA GKA</div></div></q-card-section><q-card-section class="q-pt-md"><div class="text-body2 text-grey-9 q-mb-sm" style="line-height: 1.55;">
Tidak terdeteksi aktivitas selama hampir <strong>{{ idleTimeoutMinutes }} menit</strong>.
Demi keamanan data warga, sesi Anda akan dikeluarkan otomatis dalam:
</div><div class="text-center q-my-sm"><q-badge color="negative" class="text-h6 text-weight-bolder q-px-md q-py-xs mono-num">
{{ idleCountdownSec }} detik
</q-badge></div><q-linear-progress
:value="Math.max(0, Math.min(1, idleCountdownSec / 30))"
color="amber-9"
track-color="grey-3"
rounded
size="8px"
class="q-mt-sm"
/></q-card-section><q-separator /><q-card-actions align="right" class="q-pa-md q-gutter-xs"><q-btn flat no-caps color="grey-8" label="Keluar Sekarang" @click="handleLogout" /><q-btn unelevated no-caps color="teal-8" icon="refresh" label="Tetap Masuk (Lanjutkan)" @click="keepSessionAlive" /></q-card-actions></q-card></q-dialog><q-footer v-if="$q.screen.lt.md" elevated class="mobile-bottom-nav bg-white text-grey-7 no-print"><div class="row no-wrap items-stretch justify-around full-width"><button
v-for="tab in mobileNavItems"
:key="tab.key"
type="button"
class="mobile-nav-btn col"
:class="{ 'is-active': activePage === tab.key }"
@click="onMobileNavClick(tab.key)"
><div class="mobile-nav-icon-wrap"><q-icon :name="tab.icon" size="22px" /><span v-if="tab.badge > 0" class="mobile-nav-badge">{{ tab.badge > 99 ? '99+' : tab.badge }}</span></div><div class="mobile-nav-label ellipsis">{{ tab.label }}</div></button></div></q-footer></q-layout>
`;
try {
const app = createApp({
template: ROOT_TEMPLATE,
setup() {
const $q = Quasar.useQuasar();
const appReady = ref(false);
const currentUser = ref(null);
const leftDrawerOpen = ref(false);
const activePage = ref('dashboard');
const profileInitialTab = ref('data');
const wargaInitialTab = ref('');
const kegiatanInitialTab = ref('');
const pendingPayBillId = ref('');
const pendingVerifCount = ref(0);
const pendingRegCount = ref(0);
const pendingProkerCount = ref(0);
const pendingDonasiCount = ref(0);
const showPassword = ref(false);
const loginLoading = ref(false);
const stoppingImpersonate = ref(false);
const loginHelpDialog = ref(false);
const regDialog = ref(false);
const regSubmitting = ref(false);
const regShowPwd = ref(false);
const regResult = ref(null);
const regDocBusy = ref('');
const regKkCameraInput = ref(null);
const regKkFileInput = ref(null);
const regKtpCameraInput = ref(null);
const regKtpFileInput = ref(null);
const regKkPayload = ref(null);
const regKkPreview = ref('');
const regKtpPayload = ref(null);
const regKtpPreview = ref('');
const regForm = reactive({
no_rumah: '',
blok: '',
nomor_angka: '',
no_kk: '',
nik: '',
nama_lengkap: '',
jenis_kelamin: 'L',
status_hunian: 'Tetap',
alamat: 'Perumahan Griya Kedaung Asri',
no_hp: '',
email: '',
password: '',
confirm_password: '',
catatan_warga: '',
anggota: []
});
const regStatusDialog = ref(false);
const regStatusLoading = ref(false);
const regStatusResult = ref(null);
const regStatusForm = reactive({ no_rumah: '', no_hp_last4: '' });
function isValidEmail(v) {
return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());
}
function formatBlokNomorUsername(blokRaw, nomorRaw) {
let blok = String(blokRaw || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
let num = String(nomorRaw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const combinedMatch = num.match(/^([A-Z]{1,3})([0-9]{1,4}[A-Z]?)$/);
if (combinedMatch) {
if (!blok || blok === combinedMatch[1]) blok = combinedMatch[1];
num = combinedMatch[2];
}
if (!blok || !num) return '';
const digMatch = num.match(/^([0-9]+)([A-Z]?)$/);
if (!digMatch) return '';
let digits = digMatch[1];
const suffix = digMatch[2] || '';
if (digits.length === 1) digits = '0' + digits;
return blok + digits + suffix;
}
const regComputedUsername = computed(() =>
formatBlokNomorUsername(regForm.blok, regForm.no_rumah)
);
const regMissingRequired = computed(() => {
const miss = [];
if (!regComputedUsername.value) miss.push('Blok & Nomor Rumah (format <Blok><Nomor>, misal C20 / H01)');
if (!String(regForm.nama_lengkap || '').trim()) miss.push('Nama Lengkap');
const hpDigits = String(regForm.no_hp || '').replace(/[^0-9]/g, '');
if (!hpDigits || hpDigits.length < 8) miss.push('No. HP / WhatsApp (min 8 digit)');
const emailVal = String(regForm.email || '').trim();
if (!emailVal || !isValidEmail(emailVal)) miss.push('Email valid');
if (!regKkPayload.value) miss.push('Upload Kartu Keluarga (KK)');
if (!regKtpPayload.value) miss.push('Upload KTP');
if (!regForm.password || String(regForm.password).length < 8) miss.push('Password (min 8 karakter)');
else if (regForm.password !== regForm.confirm_password) miss.push('Konfirmasi Password cocok');
return miss;
});
function resetRegForm(prefillRumah) {
regResult.value = null;
regShowPwd.value = false;
regKkPayload.value = null;
regKkPreview.value = '';
regKtpPayload.value = null;
regKtpPreview.value = '';
const normRumah = String(prefillRumah || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
const m = normRumah.match(/^([A-Z]{1,3})([0-9]{1,4}[A-Z]?)$/);
const inferredBlok = m ? m[1] : '';
const inferredNum = m ? m[2] : '';
Object.assign(regForm, {
no_rumah: m ? formatBlokNomorUsername(inferredBlok, inferredNum) : '',
blok: inferredBlok,
nomor_angka: inferredNum,
no_kk: '',
nik: '',
nama_lengkap: '',
jenis_kelamin: 'L',
status_hunian: 'Tetap',
alamat: settings.nama_lingkungan ? (settings.nama_lingkungan + (m ? (' Blok ' + inferredBlok + ' No. ' + formatBlokNomorUsername(inferredBlok, inferredNum)) : '')) : 'Perumahan Griya Kedaung Asri',
no_hp: '',
email: '',
password: '',
confirm_password: '',
catatan_warga: '',
anggota: []
});
}
const regCaptchaState = ref('idle');
const regCaptchaErrorMsg = ref('');
const regCaptchaHoneypot = ref('');
const regCaptchaSolved = reactive({ challenge_id: '', nonce: '' });
function resetRegCaptcha() {
regCaptchaState.value = 'idle';
regCaptchaErrorMsg.value = '';
regCaptchaHoneypot.value = '';
regCaptchaSolved.challenge_id = '';
regCaptchaSolved.nonce = '';
}
async function onClickRegCaptcha(evt) {
if (regCaptchaState.value === 'verifying' || regCaptchaState.value === 'verified') return;
if (evt && evt.isTrusted === false) {
regCaptchaState.value = 'error';
regCaptchaErrorMsg.value = 'Klik manual diperlukan untuk verifikasi.';
return;
}
regCaptchaState.value = 'verifying';
regCaptchaErrorMsg.value = '';
const startedAt = Date.now();
try {
const ch = await SiwargaAPI.call('getLoginChallenge');
if (!ch || !ch.challenge_id || !ch.salt) {
throw new Error('Gagal terhubung ke server verifikasi. Coba klik lagi.');
}
const prefix = String(ch.prefix || '00');
let foundNonce = '';
const baseSeed = 'reg_' + Date.now().toString(36) + '_';
for (let i = 0; i < 60000; i++) {
const cand = baseSeed + i;
if (sha256HexFast(ch.salt + ':' + cand).indexOf(prefix) === 0) {
foundNonce = cand;
break;
}
}
if (!foundNonce) throw new Error('Verifikasi gagal. Silakan klik ulang.');
const elapsed = Date.now() - startedAt;
if (elapsed < 350) {
await new Promise(resolve => setTimeout(resolve, 350 - elapsed));
}
regCaptchaSolved.challenge_id = ch.challenge_id;
regCaptchaSolved.nonce = foundNonce;
regCaptchaState.value = 'verified';
} catch (err) {
regCaptchaState.value = 'error';
regCaptchaErrorMsg.value = (err && err.message) || 'Verifikasi gagal, klik untuk coba lagi.';
}
}
function openRegDialog(prefillRumah) {
resetRegForm(prefillRumah);
resetRegCaptcha();
regDialog.value = true;
}
function syncRegAlamatAuto() {
const uname = regComputedUsername.value;
const baseEnv = settings.nama_lingkungan || 'Perumahan Griya Kedaung Asri';
if (uname && (!regForm.alamat || regForm.alamat.indexOf(baseEnv) === 0)) {
const blokLbl = regForm.blok || (uname.match(/^([A-Z]{1,3})/) || ['', ''])[1];
regForm.alamat = baseEnv + ' Blok ' + blokLbl + ' No. ' + uname;
}
}
function onRegBlokChange(val) {
const newBlok = String(val || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
regForm.blok = newBlok;
const curClean = String(regForm.no_rumah || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const existingNum = curClean.match(/^[A-Z]*([0-9]+[A-Z]?)$/);
if (existingNum) {
regForm.no_rumah = newBlok + existingNum[1];
} else {
regForm.no_rumah = newBlok;
}
syncRegAlamatAuto();
}
function onRegNomorChange(val) {
const clean = String(val || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
if (!clean) {
regForm.no_rumah = '';
return;
}
const m = clean.match(/^([A-Z]{1,3})([0-9]{1,4}[A-Z]?)$/);
if (m) {
regForm.blok = m[1];
regForm.no_rumah = m[1] + m[2];
} else if (/^[0-9]{1,4}[A-Z]?$/.test(clean)) {
regForm.no_rumah = (regForm.blok ? regForm.blok : '') + clean;
} else if (/^[A-Z]{1,3}$/.test(clean)) {
regForm.blok = clean;
regForm.no_rumah = clean;
} else {
regForm.no_rumah = clean.slice(0, 8);
}
syncRegAlamatAuto();
}
function onRegNomorBlur() {
const formatted = formatBlokNomorUsername(regForm.blok, regForm.no_rumah);
if (formatted) {
regForm.no_rumah = formatted;
const bm = formatted.match(/^([A-Z]{1,3})/);
if (bm) regForm.blok = bm[1];
syncRegAlamatAuto();
}
}
function triggerRegDoc(kind, useCamera) {
const targetRef = kind === 'kk'
? (useCamera ? regKkCameraInput : regKkFileInput)
: (useCamera ? regKtpCameraInput : regKtpFileInput);
if (targetRef.value) {
targetRef.value.value = '';
targetRef.value.click();
}
}
async function onRegDocSelected(kind, evt) {
const file = evt && evt.target && evt.target.files && evt.target.files[0];
if (!file) return;
const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name || '');
const isImg = String(file.type || '').startsWith('image/');
if (!isPdf && !isImg) {
$q.notify({ type: 'warning', message: 'Format dokumen harus gambar (JPG/PNG) atau PDF.' });
return;
}
if (isPdf && file.size > 5 * 1024 * 1024) {
$q.notify({ type: 'warning', message: 'Ukuran file PDF maksimal 5 MB.' });
return;
}
regDocBusy.value = kind;
try {
const payload = await SiwargaAPI.readFileAsPayload(file, { maxBytes: 950 * 1024, maxDim: 1600 });
const previewUrl = isImg ? (payload.base64Data || '') : '';
if (kind === 'kk') {
regKkPayload.value = payload;
regKkPreview.value = previewUrl;
} else {
regKtpPayload.value = payload;
regKtpPreview.value = previewUrl;
}
} catch (err) {
$q.notify({ type: 'negative', message: err.message || 'Gagal membaca file dokumen.' });
} finally {
regDocBusy.value = '';
}
}
function clearRegDoc(kind) {
if (kind === 'kk') {
regKkPayload.value = null;
regKkPreview.value = '';
} else {
regKtpPayload.value = null;
regKtpPreview.value = '';
}
}
function addRegAnggota() {
regForm.anggota.push({ nama_lengkap: '', hubungan_keluarga: 'Istri', jenis_kelamin: 'P', nik: '' });
}
function removeRegAnggota(idx) {
regForm.anggota.splice(idx, 1);
}
async function submitRegForm() {
if (regMissingRequired.value.length > 0) {
$q.notify({ type: 'warning', message: 'Mohon lengkapi: ' + regMissingRequired.value.join(', ') });
return;
}
if (regCaptchaState.value !== 'verified' || !regCaptchaSolved.challenge_id || !regCaptchaSolved.nonce) {
regCaptchaState.value = 'error';
regCaptchaErrorMsg.value = 'Silakan centang kotak ini terlebih dahulu.';
$q.notify({ type: 'warning', icon: 'verified_user', message: 'Silakan centang verifikasi "Saya bukan robot" terlebih dahulu.' });
return;
}
regSubmitting.value = true;
try {
const finalUsername = regComputedUsername.value;
const payload = {
no_rumah: finalUsername,
blok: regForm.blok,
no_kk: regForm.no_kk,
nik: regForm.nik,
nama_lengkap: regForm.nama_lengkap,
jenis_kelamin: regForm.jenis_kelamin,
status_hunian: regForm.status_hunian,
alamat: regForm.alamat,
no_hp: regForm.no_hp,
email: regForm.email,
password: regForm.password,
confirm_password: regForm.confirm_password,
catatan_warga: regForm.catatan_warga,
anggota: (regForm.anggota || []).filter(a => String(a.nama_lengkap || '').trim()),
kkFilePayload: regKkPayload.value,
ktpFilePayload: regKtpPayload.value,
captcha: {
challenge_id: regCaptchaSolved.challenge_id,
nonce: regCaptchaSolved.nonce,
hp: regCaptchaHoneypot.value
}
};
const res = await SiwargaAPI.call('submitPendaftaranWarga', payload);
resetRegCaptcha();
regResult.value = res;
$q.notify({ type: 'positive', timeout: 6000, message: res.message || 'Pendaftaran berhasil dikirim dan menunggu persetujuan Ketua RT.' });
} catch (err) {
resetRegCaptcha();
$q.notify({ type: 'negative', timeout: 6000, message: err.message || 'Gagal mengirim pendaftaran.' });
} finally {
regSubmitting.value = false;
}
}
function openRegStatusDialog(prefillRumah, prefillLast4) {
regStatusResult.value = null;
regStatusForm.no_rumah = prefillRumah || '';
regStatusForm.no_hp_last4 = prefillLast4 || '';
regStatusDialog.value = true;
}
function openStatusFromRegResult() {
const rm = (regResult.value && regResult.value.no_rumah) || regForm.no_rumah || '';
const last4 = String(regForm.no_hp || '').replace(/[^0-9]/g, '').slice(-4);
regDialog.value = false;
openRegStatusDialog(rm, last4);
if (rm && last4.length === 4) {
submitCheckRegStatus();
}
}
async function submitCheckRegStatus() {
if (!String(regStatusForm.no_rumah || '').trim() || String(regStatusForm.no_hp_last4 || '').replace(/[^0-9]/g, '').length < 4) {
$q.notify({ type: 'warning', message: 'Masukkan Nomor Rumah dan 4 digit terakhir Nomor HP.' });
return;
}
regStatusLoading.value = true;
try {
regStatusResult.value = await SiwargaAPI.call('checkPendaftaranStatus', {
no_rumah: regStatusForm.no_rumah,
no_hp_last4: regStatusForm.no_hp_last4
});
} catch (err) {
regStatusResult.value = null;
$q.notify({ type: 'negative', message: err.message });
} finally {
regStatusLoading.value = false;
}
}
function useApprovedLogin() {
if (regStatusResult.value && regStatusResult.value.no_rumah) {
loginForm.username = regStatusResult.value.no_rumah;
}
regStatusDialog.value = false;
$q.notify({ type: 'positive', message: 'Silakan masukkan password yang Anda buat saat mendaftar.' });
}
function reregisterFromStatus() {
const rm = (regStatusResult.value && regStatusResult.value.no_rumah) || regStatusForm.no_rumah || '';
regStatusDialog.value = false;
openRegDialog(rm);
}
const savedUsername = (function () {
try {
const raw = String(localStorage.getItem('siwarga_saved_username') || '').trim();
return /^[a-zA-Z]{1,3}\d/.test(raw) ? raw.toUpperCase() : raw;
} catch (e) { return ''; }
})();
const rememberUsername = ref(!!savedUsername);
const loginForm = reactive({ username: savedUsername, password: '' });
const captchaState = ref('idle');
const captchaErrorMsg = ref('');
const captchaHoneypot = ref('');
const captchaSolved = reactive({ challenge_id: '', nonce: '' });
let prefetchedChallenge = null;
let prefetchedChallengeAt = 0;
let prefetchPromise = null;
let captchaExpiryTimer = null;
function sha256HexFast(ascii) {
function rightRotate(value, amount) {
return (value >>> amount) | (value << (32 - amount));
}
const maxWord = Math.pow(2, 32);
let result = '';
const words = [];
const str = unescape(encodeURIComponent(String(ascii || '')));
const asciiBitLength = str.length * 8;
const hash = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
const k = [
0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
];
const padded = str + '\x80';
let paddedLen = padded.length;
while (paddedLen % 64 - 56) paddedLen++;
const full = padded + '\x00'.repeat(paddedLen - padded.length);
for (let i = 0; i < full.length; i++) {
const j = full.charCodeAt(i);
words[i >> 2] |= j << ((3 - i) % 4) * 8;
}
words[words.length] = ((asciiBitLength / maxWord) | 0);
words[words.length] = (asciiBitLength | 0);
for (let j = 0; j < words.length;) {
const w = words.slice(j, j += 16);
const oldHash = hash.slice(0);
for (let i = 0; i < 64; i++) {
const w15 = w[i - 15], w2 = w[i - 2];
const a = hash[0], e = hash[4];
const temp1 = hash[7] +
(rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
((e & hash[5]) ^ ((~e) & hash[6])) +
k[i] +
(w[i] = (i < 16) ? w[i] : (
w[i - 16] +
(rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
w[i - 7] +
(rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))
) | 0);
const temp2 = (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
((a & hash[1]) ^ (a & hash[2]) ^ (hash[1] & hash[2]));
hash.unshift((temp1 + temp2) | 0);
hash[4] = (hash[4] + temp1) | 0;
hash.pop();
}
for (let i = 0; i < 8; i++) hash[i] = (hash[i] + oldHash[i]) | 0;
}
for (let i = 0; i < 8; i++) {
for (let j = 3; j + 1; j--) {
const b = (hash[i] >> (j * 8)) & 255;
result += ((b < 16) ? '0' : '') + b.toString(16);
}
}
return result;
}
function resetHumanCaptcha(shouldPrefetch) {
if (captchaExpiryTimer) {
clearTimeout(captchaExpiryTimer);
captchaExpiryTimer = null;
}
captchaState.value = 'idle';
captchaErrorMsg.value = '';
captchaSolved.challenge_id = '';
captchaSolved.nonce = '';
prefetchedChallenge = null;
prefetchedChallengeAt = 0;
if (shouldPrefetch !== false && !currentUser.value) {
prefetchLoginChallenge();
}
}
function prefetchLoginChallenge() {
if (prefetchPromise) return prefetchPromise;
prefetchPromise = SiwargaAPI.call('getLoginChallenge')
.then(ch => {
if (ch && ch.challenge_id && ch.salt) {
prefetchedChallenge = ch;
prefetchedChallengeAt = Date.now();
}
return ch;
})
.catch(() => null)
.finally(() => { prefetchPromise = null; });
return prefetchPromise;
}
async function onClickHumanCaptcha(evt) {
if (captchaState.value === 'verifying' || captchaState.value === 'verified') return;
if (evt && evt.isTrusted === false) {
captchaState.value = 'error';
captchaErrorMsg.value = 'Klik manual diperlukan untuk verifikasi.';
return;
}
captchaState.value = 'verifying';
captchaErrorMsg.value = '';
const startedAt = Date.now();
try {
let ch = prefetchedChallenge;
const ageMs = Date.now() - prefetchedChallengeAt;
if (!ch || !ch.challenge_id || ageMs > 220000) {
ch = await prefetchLoginChallenge();
}
if (!ch || !ch.challenge_id || !ch.salt) {
throw new Error('Gagal terhubung ke server verifikasi. Coba klik lagi.');
}
const prefix = String(ch.prefix || '00');
let foundNonce = '';
const baseSeed = Date.now().toString(36) + '_';
for (let i = 0; i < 60000; i++) {
const cand = baseSeed + i;
if (sha256HexFast(ch.salt + ':' + cand).indexOf(prefix) === 0) {
foundNonce = cand;
break;
}
}
if (!foundNonce) throw new Error('Verifikasi gagal. Silakan klik ulang.');
const elapsed = Date.now() - startedAt;
if (elapsed < 380) {
await new Promise(resolve => setTimeout(resolve, 380 - elapsed));
}
captchaSolved.challenge_id = ch.challenge_id;
captchaSolved.nonce = foundNonce;
prefetchedChallenge = null;
captchaState.value = 'verified';
if (captchaExpiryTimer) clearTimeout(captchaExpiryTimer);
captchaExpiryTimer = setTimeout(() => {
if (!currentUser.value && captchaState.value === 'verified') {
resetHumanCaptcha(true);
captchaState.value = 'error';
captchaErrorMsg.value = 'Sesi verifikasi habis, silakan centang ulang.';
}
}, 260000);
} catch (err) {
captchaState.value = 'error';
captchaErrorMsg.value = (err && err.message) || 'Verifikasi gagal, klik untuk coba lagi.';
}
}
function onLoginUsernameInput(val) {
const s = String(val || '').replace(/^\s+/, '');
const trimmed = s.trim();
loginForm.username = /^[a-zA-Z]{1,3}\d/.test(trimmed) ? trimmed.toUpperCase() : s;
}
const nowHour = ref(new Date().getHours());
let greetingTimer = null;
const greetingText = computed(() => {
const h = nowHour.value;
if (h >= 4 && h < 11) return 'Selamat Pagi, Warga GKA';
if (h >= 11 && h < 15) return 'Selamat Siang, Warga GKA';
if (h >= 15 && h < 18) return 'Selamat Sore, Warga GKA';
return 'Selamat Malam, Warga GKA';
});
const greetingIcon = computed(() => {
const h = nowHour.value;
if (h >= 4 && h < 11) return 'wb_twilight';
if (h >= 11 && h < 15) return 'wb_sunny';
if (h >= 15 && h < 18) return 'wb_twilight';
return 'nights_stay';
});
const settings = reactive({
nama_rt: 'RT 009 / RW 004',
nama_lingkungan: 'Perumahan Griya Kedaung Asri',
logo_url: '',
kelurahan: '',
kota: '',
ketua_rt: '',
ketua_rw: '',
alamat_sekretariat: '',
kode_pos: '',
sekretaris_rt: '',
sekretaris2_rt: '',
bendahara_rt: '',
bendahara2_rt: '',
ttd_ketua_rt_url: '',
ttd_sekretaris_rt_url: '',
ttd_sekretaris2_rt_url: '',
ttd_bendahara_rt_url: '',
ttd_bendahara2_rt_url: '',
stempel_rt_url: '',
nominal_ipl_default: '150000',
bank_nama: '',
bank_norek: '',
bank_atas_nama: '',
bank_accounts_json: '',
menu_config_json: '',
app_theme_json: '',
custom_roles_json: '',
payroll_staff_json: '[]',
popup_info_json: '',
report_extra_cards_json: '[]',
surat_templates_json: '',
push_notif_enabled: 'false',
onesignal_app_id: '',
kontak_darurat: '',
idle_timeout_minutes: '10',
qris_info: ''
});
const isSuperadmin = computed(() => currentUser.value && currentUser.value.role === 'superadmin');
const isPetugas = computed(() => {
const r = String((currentUser.value && currentUser.value.role) || '').trim().toLowerCase();
return r === 'security' || r === 'kebersihan';
});
const mustForceChangePassword = computed(() => {
if (!isFeatureEnabled('force_change_default_password')) return false;
const u = currentUser.value;
if (!u || !u.must_change_password || u.impersonated_by || isSuperadmin.value || isPetugas.value) return false;
const op = String((settings && settings.enforce_change_default_password) || '').trim().toLowerCase();
return op !== 'false';
});
function isFeatureEnabled(featureKey) {
return SiwargaAPI.isFeatureEnabled(featureKey, settings);
}
const canAccessProgramKerja = computed(() => {
if (!isFeatureEnabled('program_kerja')) return false;
const u = currentUser.value;
if (!u) return false;
const r = String(u.role || '').trim().toLowerCase();
return Boolean(r && r !== 'warga' && r !== 'security' && r !== 'kebersihan');
});
const canAccessFaqPengurus = computed(() => {
if (!isFeatureEnabled('faq_pengurus')) return false;
const u = currentUser.value;
if (!u) return false;
const r = String(u.role || '').trim().toLowerCase();
return Boolean(r && r !== 'warga' && r !== 'security' && r !== 'kebersihan');
});
const canAccessFaqWarga = computed(() => {
if (!isFeatureEnabled('faq_warga') && !isSuperadmin.value) return false;
const u = currentUser.value;
if (!u) return false;
const r = String(u.role || '').trim().toLowerCase();
return Boolean(r && r !== 'security' && r !== 'kebersihan');
});
const canAccessDonasi = computed(() => {
const u = currentUser.value;
if (!u) return false;
const r = String(u.role || '').trim().toLowerCase();
if (!r || r === 'security' || r === 'kebersihan') return false;
if (!isFeatureEnabled('donasi_warga') && !isSuperadmin.value) return false;
const isManagerOrVerif = isSuperadmin.value || r === 'ketua_rt' || canManageFinance.value ||
String(u.role_label || '').trim().toLowerCase() === 'ketua rt';
if (isManagerOrVerif) return true;
return String(settings.donasi_rt_enabled === undefined ? 'true' : settings.donasi_rt_enabled).trim().toLowerCase() !== 'false';
});
function openProgramKerjaPage() {
kegiatanInitialTab.value = 'proker';
navigate('kegiatan', { tab: 'proker' });
}
const canEditKetuaPopup = computed(() => {
const u = currentUser.value;
if (!u) return false;
const r = String(u.role || '').trim().toLowerCase();
const lbl = String(u.role_label || '').trim().toLowerCase();
return r === 'superadmin' || r === 'ketua_rt' || lbl === 'ketua rt';
});
const openInfoPopupEditor = ref(false);
const ketuaPopupDialog = ref(false);
const ketuaPopupImageLightbox = ref(false);
const ketuaPopupImageZoom = ref(1);
const ketuaPopupPreviewMode = ref(false);
const ketuaPopupDontShowAgain = ref(false);
const ketuaPopupData = ref({});
function openKetuaPopupImageLightbox() {
if (!ketuaPopupData.value || !ketuaPopupData.value.image_url) return;
ketuaPopupImageZoom.value = 1;
ketuaPopupImageLightbox.value = true;
}
function adjustKetuaPopupZoom(delta) {
const next = Math.round((ketuaPopupImageZoom.value + delta) * 100) / 100;
ketuaPopupImageZoom.value = Math.max(0.75, Math.min(3, next));
}
function openKetuaPopupImageNewTab() {
const url = String((ketuaPopupData.value && ketuaPopupData.value.image_url) || '').trim();
if (!url) return;
if (url.startsWith('data:')) {
try {
const parts = url.split(',');
const mime = (parts[0].match(/:(.*?);/) || ['', 'image/png'])[1];
const bin = atob(parts[1]);
const arr = new Uint8Array(bin.length);
for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
const blobUrl = URL.createObjectURL(new Blob([arr], { type: mime }));
window.open(blobUrl, '_blank', 'noopener');
return;
} catch (e) {}
}
window.open(url, '_blank', 'noopener,noreferrer');
}
const ketuaPopupHeaderClass = computed(() => {
const t = String((ketuaPopupData.value && ketuaPopupData.value.theme) || 'teal');
if (t === 'amber') return 'bg-amber-9 text-white';
if (t === 'red') return 'bg-red-8 text-white';
if (t === 'indigo') return 'bg-indigo-8 text-white';
return 'bg-teal-8 text-white';
});
const ketuaPopupAccentColor = computed(() => {
const t = String((ketuaPopupData.value && ketuaPopupData.value.theme) || 'teal');
if (t === 'amber') return 'amber-9';
if (t === 'red') return 'red-8';
if (t === 'indigo') return 'indigo-8';
return 'teal-8';
});
const ketuaPopupIcon = computed(() => {
const t = String((ketuaPopupData.value && ketuaPopupData.value.theme) || 'teal');
if (t === 'amber') return 'info';
if (t === 'red') return 'priority_high';
if (t === 'indigo') return 'event_note';
return 'campaign';
});
function formatPopupDateID(isoVal) {
if (!isoVal) return '';
const s = String(isoVal).trim();
const m = s.match(/^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2}))?/);
if (!m) return SiwargaAPI.formatDateID(s);
const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const mon = months[Math.max(0, Number(m[2]) - 1)] || m[2];
return m[3] + ' ' + mon + ' ' + m[1] + (m[4] ? (', ' + m[4] + ':' + m[5] + ' WIB') : '');
}
function getTodayYmdLocal() {
const d = new Date();
const p = n => (n < 10 ? '0' + n : String(n));
return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
function parseActiveKetuaPopup() {
try {
const raw = settings.popup_info_json;
if (!raw || !String(raw).trim()) return null;
const parsed = JSON.parse(String(raw));
if (!parsed || !parsed.enabled) return null;
if (!String(parsed.title || '').trim() && !String(parsed.content || '').trim()) return null;
const today = getTodayYmdLocal();
if (parsed.start_date && /^\d{4}-\d{2}-\d{2}$/.test(parsed.start_date) && today < parsed.start_date) return null;
if (parsed.end_date && /^\d{4}-\d{2}-\d{2}$/.test(parsed.end_date) && today > parsed.end_date) return null;
return parsed;
} catch (e) {
return null;
}
}
function maybeShowPostLoginPopup(userObj, isFreshLogin) {
if (!userObj || pwdReloginDialog.value || idleWarningDialog.value) return;
const popup = parseActiveKetuaPopup();
if (!popup) return;
const tok = SiwargaAPI.getToken() || 'active';
const uid = String(userObj.id || userObj.username || 'user').trim();
const ver = String(popup.version_id || popup.updated_at || 'v1');
const mode = String(popup.display_mode || 'every_login');
const today = getTodayYmdLocal();
try {
if (mode === 'once_per_update') {
const dismissedVer = localStorage.getItem('siwarga_popup_dismissed_' + uid);
if (dismissedVer && dismissedVer === ver) return;
} else if (mode === 'once_per_day') {
const shownDay = localStorage.getItem('siwarga_popup_day_' + uid);
if (shownDay === (today + '|' + ver)) return;
} else {
if (!isFreshLogin && sessionStorage.getItem('siwarga_popup_shown_tok') === (tok + '|' + ver)) {
return;
}
}
sessionStorage.setItem('siwarga_popup_shown_tok', tok + '|' + ver);
if (mode === 'once_per_day') {
localStorage.setItem('siwarga_popup_day_' + uid, today + '|' + ver);
}
} catch (e) {}
ketuaPopupPreviewMode.value = false;
ketuaPopupDontShowAgain.value = false;
ketuaPopupData.value = popup;
ketuaPopupDialog.value = true;
}
function openKetuaPopupPreview(draftPopup) {
if (!draftPopup) return;
ketuaPopupPreviewMode.value = true;
ketuaPopupDontShowAgain.value = false;
ketuaPopupData.value = Object.assign({}, draftPopup);
ketuaPopupDialog.value = true;
}
function onCloseKetuaPopup() {
if (!ketuaPopupPreviewMode.value && ketuaPopupDontShowAgain.value && currentUser.value) {
const uid = String(currentUser.value.id || currentUser.value.username || 'user').trim();
const ver = String((ketuaPopupData.value && (ketuaPopupData.value.version_id || ketuaPopupData.value.updated_at)) || 'v1');
try {
localStorage.setItem('siwarga_popup_dismissed_' + uid, ver);
} catch (e) {}
}
}
function closeKetuaPopup() {
onCloseKetuaPopup();
ketuaPopupDialog.value = false;
}
function goKetuaPopupLink() {
const targetMenu = String((ketuaPopupData.value && ketuaPopupData.value.link_menu) || '').trim();
closeKetuaPopup();
if (targetMenu) navigate(targetMenu);
}
function editKetuaPopupFromModal() {
closeKetuaPopup();
openInfoPopupEditor.value = true;
navigate('info');
}
const canManageFinance = computed(() =>
SiwargaAPI.canManageFinance(currentUser.value, settings)
);
const canAccessSettings = computed(() =>
SiwargaAPI.isAdminRole(currentUser.value, settings) ||
SiwargaAPI.canAccessArchiveDb(currentUser.value, settings)
);
const menuConfig = computed(() => SiwargaAPI.parseMenuConfig(settings));
function isMenuVisible(menuKey) {
return SiwargaAPI.canAccessMenu(menuKey, currentUser.value, settings);
}
const hasAnyPortalMenu = computed(() =>
['warga', 'surat', 'info', 'kegiatan'].some(k => isMenuVisible(k)) ||
canAccessProgramKerja.value ||
isFeatureEnabled('presensi') ||
canAccessFaqWarga.value ||
canAccessFaqPengurus.value
);
const hasAnyFinanceMenu = computed(() =>
['finance_ipl', 'finance_kas', 'finance_report'].some(k => isMenuVisible(k)) ||
(canManageFinance.value && isMenuVisible('finance_verif'))
);
const mobileNavItems = computed(() => {
if (isPetugas.value) {
return [
{ key: 'presensi', icon: 'badge', label: 'Presensi', badge: 0 },
{ key: 'profile', icon: 'lock', label: 'Ganti PIN', badge: 0 },
{ key: '__drawer__', icon: 'menu', label: 'Menu', badge: 0 }
];
}
const candidates = [
{ key: 'dashboard', icon: 'dashboard', label: 'Beranda', badge: 0 }
];
if (isMenuVisible('finance_ipl')) {
candidates.push({ key: 'finance_ipl', icon: 'receipt_long', label: 'Bayar IPL', badge: 0 });
}
if (canManageFinance.value && isMenuVisible('finance_verif')) {
candidates.push({ key: 'finance_verif', icon: 'fact_check', label: 'Verifikasi', badge: pendingVerifCount.value || 0 });
}
if (isMenuVisible('finance_kas')) {
candidates.push({ key: 'finance_kas', icon: 'swap_vert', label: 'Arus Kas', badge: 0 });
}
if (isMenuVisible('finance_report')) {
candidates.push({ key: 'finance_report', icon: 'account_balance', label: 'Laporan', badge: 0 });
}
const hasExtraMenus = hasAnyPortalMenu.value || canAccessSettings.value || candidates.length > 4;
if (!hasExtraMenus) {
return candidates.concat([{ key: 'profile', icon: 'account_circle', label: 'Profil', badge: 0 }]);
}
return candidates.slice(0, 4).concat([{ key: '__drawer__', icon: 'menu', label: 'Menu', badge: 0 }]);
});
function onMobileNavClick(key) {
if (key === '__drawer__') {
leftDrawerOpen.value = !leftDrawerOpen.value;
return;
}
navigate(key);
}
function menuLabel(menuKey) {
const item = menuConfig.value[menuKey];
return (item && item.label) || MENU_TITLES[menuKey] || menuKey;
}
function groupLabel(groupKey) {
const g = menuConfig.value._groups || {};
return g[groupKey] || (groupKey === 'portal' ? 'MENU UTAMA' : 'SIWARGA FINANCE');
}
const activeMenuTitle = computed(() => {
if (menuConfig.value[activePage.value] && menuConfig.value[activePage.value].label) {
return menuConfig.value[activePage.value].label;
}
return MENU_TITLES[activePage.value] || 'SIWARGA GKA (Sistem Informasi Warga GKA)';
});
const userInitials = computed(() => {
const name = (currentUser.value && currentUser.value.nama) || 'U';
return name.split(' ').slice(0, 2).map(s => s[0] || '').join('').toUpperCase();
});
function roleLabel(role) {
if (role === 'admin') return 'Ketua RT';
return SiwargaAPI.getRoleMeta(role, settings).label;
}
function navigate(page, opts) {
if (mustForceChangePassword.value && page !== 'profile') {
profileInitialTab.value = 'password';
activePage.value = 'profile';
$q.notify({
type: 'warning',
icon: 'lock_reset',
message: 'Demi keamanan akun, harap ganti password bawaan terlebih dahulu sebelum mengakses menu lain.'
});
if ($q.screen.lt.md) leftDrawerOpen.value = false;
return;
}
if (isPetugas.value && page !== 'presensi' && page !== 'profile') {
activePage.value = 'presensi';
if ($q.screen.lt.md) leftDrawerOpen.value = false;
return;
}
if (page === 'presensi' && !isFeatureEnabled('presensi') && !isSuperadmin.value) {
$q.notify({ type: 'warning', message: 'Modul Presensi Petugas sedang dinonaktifkan oleh Superadmin.' });
if (!isPetugas.value) activePage.value = 'dashboard';
return;
}
if (page === 'faq' && !canAccessFaqPengurus.value) {
$q.notify({ type: 'warning', message: 'Menu FAQ & Panduan Pengurus hanya dapat diakses oleh Pengurus RT.' });
activePage.value = 'dashboard';
return;
}
if (page === 'faq_warga' && !canAccessFaqWarga.value) {
$q.notify({ type: 'warning', message: 'Menu FAQ Warga sedang dinonaktifkan oleh Superadmin.' });
activePage.value = 'dashboard';
return;
}
if (page === 'donasi' && !canAccessDonasi.value) {
$q.notify({ type: 'warning', message: 'Fitur Donasi & Sumbangan sedang dinonaktifkan.' });
activePage.value = 'dashboard';
return;
}
if (page !== 'dashboard' && page !== 'presensi' && page !== 'faq' && page !== 'faq_warga' && page !== 'donasi' && page !== 'settings' && page !== 'profile' && !isMenuVisible(page)) {
$q.notify({ type: 'warning', message: 'Menu ini sedang dinonaktifkan atau tidak tersedia untuk peran Anda.' });
activePage.value = 'dashboard';
return;
}
if (page === 'settings' && !canAccessSettings.value) {
activePage.value = 'dashboard';
return;
}
if (page === 'profile') {
profileInitialTab.value = 'data';
}
if (page === 'warga') {
wargaInitialTab.value = (opts && opts.tab) ? opts.tab : '';
}
if (page === 'kegiatan') {
kegiatanInitialTab.value = (opts && opts.tab) ? opts.tab : '';
}
activePage.value = page;
if ($q.screen.lt.md) leftDrawerOpen.value = false;
}
function openChangePassword() {
profileInitialTab.value = 'password';
activePage.value = 'profile';
if ($q.screen.lt.md) leftDrawerOpen.value = false;
}
function openIplWithBill(billId) {
pendingPayBillId.value = billId || '';
navigate('finance_ipl');
}
const pwdReloginDialog = ref(false);
const pwdReloginCountdownSec = ref(5);
const pwdReloginUsername = ref('');
let pwdReloginTimer = null;
function completePasswordRelogin() {
if (pwdReloginTimer) {
clearInterval(pwdReloginTimer);
pwdReloginTimer = null;
}
pwdReloginDialog.value = false;
idleWarningDialog.value = false;
const savedUsername = pwdReloginUsername.value || (currentUser.value && currentUser.value.username) || '';
SiwargaAPI.setToken('');
writeStoredLastActivity(0);
try { localStorage.removeItem('siwarga_is_petugas'); } catch (e) {}
currentUser.value = null;
if (savedUsername) {
loginForm.username = savedUsername;
}
loginForm.password = '';
$q.notify({
type: 'positive',
timeout: 5500,
icon: 'lock_open',
message: 'Password baru tersimpan! Silakan login kembali menggunakan password baru Anda.'
});
}
function onPasswordChanged(payload) {
const isObj = payload && typeof payload === 'object';
const stillWeak = isObj ? Boolean(payload.must_change_password) : Boolean(payload);
const requireRelogin = isObj ? (payload.require_relogin !== false) : true;
if (currentUser.value) {
currentUser.value = Object.assign({}, currentUser.value, { must_change_password: stillWeak });
}
if (!requireRelogin) return;
pwdReloginUsername.value = (isObj && payload.username) || (currentUser.value && currentUser.value.username) || '';
pwdReloginCountdownSec.value = 5;
pwdReloginDialog.value = true;
if (pwdReloginTimer) clearInterval(pwdReloginTimer);
if (captchaExpiryTimer) clearTimeout(captchaExpiryTimer);
pwdReloginTimer = setInterval(() => {
if (pwdReloginCountdownSec.value <= 1) {
completePasswordRelogin();
} else {
pwdReloginCountdownSec.value -= 1;
}
}, 1000);
}
function onUpdateBadges(info) {
if (info && typeof info.pendingVerif === 'number') {
pendingVerifCount.value = info.pendingVerif;
}
if (info && typeof info.pendingReg === 'number') {
pendingRegCount.value = info.pendingReg;
}
if (info && typeof info.pendingProker === 'number') {
pendingProkerCount.value = info.pendingProker;
}
}
async function refreshBadgeCounts() {
if (!currentUser.value) return;
if (canManageFinance.value) {
try {
const bills = await SiwargaAPI.call('getTagihanIpl', { periode: 'ALL' }) || [];
pendingVerifCount.value = bills.filter(b => b.status === 'Menunggu Verifikasi').length;
} catch (e) {}
} else {
pendingVerifCount.value = 0;
}
if (canAccessSettings.value || canManageFinance.value) {
try {
const regRes = await SiwargaAPI.call('listPendaftaranWarga');
pendingRegCount.value = Number((regRes && regRes.pendingCount) || 0);
} catch (e) {}
} else {
pendingRegCount.value = 0;
}
if (canAccessProgramKerja.value) {
try {
const pkRes = await SiwargaAPI.call('getProgramKerjaList');
pendingProkerCount.value = Number((pkRes && pkRes.pending_count) || 0);
} catch (e) {}
} else {
pendingProkerCount.value = 0;
}
if (canAccessDonasi.value && (canManageFinance.value || isSuperadmin.value)) {
try {
const donRes = await SiwargaAPI.call('getDonasiData', {});
pendingDonasiCount.value = Number((donRes && donRes.summary && donRes.summary.total_pending) || 0);
} catch (e) {}
} else {
pendingDonasiCount.value = 0;
}
}
let hydratingSignatures = false;
async function hydratePrivateSignatures() {
if (hydratingSignatures || !SiwargaAPI.getToken()) return;
const mapPairs = [
['ttd_ketua_rt', 'ttd_ketua_rt_url'],
['ttd_sekretaris_rt', 'ttd_sekretaris_rt_url'],
['ttd_sekretaris2_rt', 'ttd_sekretaris2_rt_url'],
['ttd_bendahara_rt', 'ttd_bendahara_rt_url'],
['ttd_bendahara2_rt', 'ttd_bendahara2_rt_url'],
['stempel_rt', 'stempel_rt_url']
];
const needsHydrate = mapPairs.some(pair => {
const u = String(settings[pair[1]] || '').trim();
return u && u.indexOf('data:') !== 0 && u.indexOf('drive.google.com') !== -1;
});
if (!needsHydrate) return;
hydratingSignatures = true;
try {
const res = await SiwargaAPI.call('getReportSignatureDataUrls');
if (res && typeof res === 'object') {
mapPairs.forEach(pair => {
if (res[pair[0]]) settings[pair[1]] = res[pair[0]];
});
}
} catch (e) {
} finally {
hydratingSignatures = false;
}
}
function onSettingsUpdated(newSettings) {
Object.assign(settings, newSettings || {});
if (newSettings && newSettings.app_theme_json !== undefined) {
SiwargaAPI.applyAppTheme(settings);
}
hydratePrivateSignatures();
}
watch(() => settings.app_theme_json, () => {
if (settings.app_theme_json) {
SiwargaAPI.applyAppTheme(settings);
}
});
function onUserUpdated(updatedUser) {
if (updatedUser && currentUser.value) {
headerAvatarError.value = false;
currentUser.value = Object.assign({}, currentUser.value, updatedUser);
}
}
const headerAvatarError = ref(false);
watch(() => currentUser.value && currentUser.value.foto_url, () => {
headerAvatarError.value = false;
});
const pushSubscribed = ref(false);
const pushBusy = ref(false);
const pushBannerDismissed = ref(false);
let oneSignalInitializedAppId = '';
let oneSignalScriptPromise = null;
try {
pushBannerDismissed.value = localStorage.getItem('siwarga_push_banner_dismissed') === '1';
} catch (e) {}
const pushConfigured = computed(() =>
!SiwargaAPI.isMockMode &&
isFeatureEnabled('tab_push') &&
typeof window !== 'undefined' &&
typeof Notification !== 'undefined' &&
'serviceWorker' in navigator &&
String(settings.push_notif_enabled) === 'true' &&
Boolean(String(settings.onesignal_app_id || '').trim())
);
function loadOneSignalSdk() {
if (oneSignalScriptPromise) return oneSignalScriptPromise;
oneSignalScriptPromise = new Promise((resolve, reject) => {
window.OneSignalDeferred = window.OneSignalDeferred || [];
if (window.OneSignal && window.OneSignal.User) return resolve(window.OneSignal);
const s = document.createElement('script');
s.src = 'https://cdn.onesignal.com/sdks/web/v16/OneSignalSDK.page.js';
s.defer = true;
s.onload = () => resolve();
s.onerror = () => reject(new Error('Gagal memuat SDK Notifikasi OneSignal.'));
document.head.appendChild(s);
});
return oneSignalScriptPromise;
}
function syncPushUserTags() {
const usr = currentUser.value;
if (!usr || !window.OneSignalDeferred) return;
window.OneSignalDeferred.push(async function (OneSignal) {
try {
const effRole = SiwargaAPI.getEffectiveRole(usr, settings);
await OneSignal.User.addTags({
role: String(usr.role || 'warga'),
base_role: String(effRole || 'warga'),
no_rumah: String(usr.no_rumah || '')
});
} catch (e) {}
});
}
async function initOneSignalIfReady() {
const appId = String(settings.onesignal_app_id || '').trim();
if (!pushConfigured.value || !appId) return;
if (oneSignalInitializedAppId === appId) {
syncPushUserTags();
return;
}
try {
await loadOneSignalSdk();
const rawPath = window.location.pathname || '/';
let basePath = rawPath.endsWith('/')
? rawPath
: (/\.[^/]+$/.test(rawPath) ? rawPath.replace(/\/[^/]*$/, '/') : (rawPath + '/'));
if (!basePath.startsWith('/')) basePath = '/' + basePath;
const swPath = basePath.replace(/^\//, '') + 'OneSignalSDKWorker.js';
window.OneSignalDeferred = window.OneSignalDeferred || [];
await new Promise((resolve) => {
window.OneSignalDeferred.push(async function (OneSignal) {
try {
if (oneSignalInitializedAppId !== appId) {
try {
await OneSignal.init({
appId: appId,
serviceWorkerPath: swPath,
serviceWorkerParam: { scope: basePath },
notifyButton: { enable: false },
allowLocalhostAsSecureOrigin: true
});
} catch (initErr) {
console.warn('OneSignal custom SW init fallback:', initErr);
await OneSignal.init({
appId: appId,
notifyButton: { enable: false },
allowLocalhostAsSecureOrigin: true
});
}
oneSignalInitializedAppId = appId;
}
const opted = Boolean(OneSignal.User && OneSignal.User.PushSubscription && OneSignal.User.PushSubscription.optedIn);
pushSubscribed.value = opted && Notification.permission === 'granted';
if (OneSignal.User && OneSignal.User.PushSubscription && OneSignal.User.PushSubscription.addEventListener) {
OneSignal.User.PushSubscription.addEventListener('change', function (ev) {
pushSubscribed.value = Boolean(ev && ev.current && ev.current.optedIn) && Notification.permission === 'granted';
});
}
if (currentUser.value) syncPushUserTags();
} catch (e) {
console.warn('OneSignal init warning:', e);
} finally {
resolve();
}
});
});
} catch (err) {
console.warn('OneSignal load warning:', err);
}
}
function dismissPushBanner() {
pushBannerDismissed.value = true;
try { localStorage.setItem('siwarga_push_banner_dismissed', '1'); } catch (e) {}
}
async function togglePushSubscription() {
if (!pushConfigured.value) return;
if (Notification.permission === 'denied') {
$q.notify({
type: 'warning',
message: 'Izin notifikasi sedang diblokir browser. Buka Pengaturan Situs di browser HP Anda lalu izinkan Notifikasi.'
});
return;
}
pushBusy.value = true;
try {
await initOneSignalIfReady();
await new Promise((resolve, reject) => {
window.OneSignalDeferred.push(async function (OneSignal) {
try {
if (pushSubscribed.value) {
await OneSignal.User.PushSubscription.optOut();
pushSubscribed.value = false;
$q.notify({ type: 'info', message: 'Notifikasi HP untuk perangkat ini dinonaktifkan.' });
} else {
await OneSignal.Notifications.requestPermission();
if (Notification.permission === 'granted') {
await OneSignal.User.PushSubscription.optIn();
pushSubscribed.value = true;
syncPushUserTags();
$q.notify({ type: 'positive', message: 'Notifikasi HP aktif! Anda akan menerima pemberitahuan Pengumuman & Kegiatan RT terbaru.' });
} else {
$q.notify({ type: 'warning', message: 'Izin notifikasi belum disetujui.' });
}
}
resolve();
} catch (e) {
reject(e);
}
});
});
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal mengatur notifikasi HP.' });
} finally {
pushBusy.value = false;
}
}
function applyDeepLinkPage() {
try {
const params = new URLSearchParams(window.location.search || '');
const target = String(params.get('page') || '').trim();
if (target && MENU_TITLES[target] && (target === 'dashboard' || target === 'profile' || (target === 'faq' ? canAccessFaqPengurus.value : (target === 'faq_warga' ? canAccessFaqWarga.value : isMenuVisible(target))))) {
activePage.value = target;
}
} catch (e) {}
}
watch(() => [settings.push_notif_enabled, settings.onesignal_app_id, currentUser.value && currentUser.value.id], () => {
if (pushConfigured.value && currentUser.value) {
initOneSignalIfReady();
}
});
async function refreshPublicConfig() {
try {
const cfg = await SiwargaAPI.call('getPublicConfig');
if (cfg && typeof cfg === 'object') {
Object.assign(settings, cfg);
SiwargaAPI.applyAppTheme(settings);
hydratePrivateSignatures();
}
} catch (err) {
console.error('refreshPublicConfig error:', err);
}
}
async function onImpersonateStarted(res) {
if (!res || !res.token || !res.user) return;
SiwargaAPI.setToken(res.token);
await refreshPublicConfig();
currentUser.value = res.user;
const targetIsPetugas = String((res.user && res.user.role) || '').toLowerCase() === 'security' || String((res.user && res.user.role) || '').toLowerCase() === 'kebersihan';
activePage.value = targetIsPetugas ? 'presensi' : 'dashboard';
pendingVerifCount.value = 0;
pendingProkerCount.value = 0;
$q.notify({
type: 'positive',
message: 'Berhasil masuk sebagai ' + res.user.nama + ' (' + res.user.username + ')'
});
refreshBadgeCounts();
}
async function handleStopImpersonate() {
stoppingImpersonate.value = true;
try {
const res = await SiwargaAPI.call('stopImpersonate');
SiwargaAPI.setToken(res.token);
await refreshPublicConfig();
currentUser.value = res.user;
activePage.value = 'settings';
$q.notify({
type: 'info',
message: 'Kembali ke akun ' + res.user.nama
});
refreshBadgeCounts();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
stoppingImpersonate.value = false;
}
}
const IDLE_ACTIVITY_KEY = 'siwarga_last_activity_at';
const IDLE_WARNING_SEC = 30;
const idleWarningDialog = ref(false);
const idleCountdownSec = ref(IDLE_WARNING_SEC);
let lastActivityAt = Date.now();
let lastActivityPersistAt = 0;
let idleIntervalTimer = null;
let autoLoggingOut = false;
const idleTimeoutMinutes = computed(() => {
const raw = settings.idle_timeout_minutes;
if (raw === '' || raw === null || raw === undefined) return 10;
const n = Number(raw);
return isNaN(n) ? 10 : Math.max(0, Math.round(n));
});
function readStoredLastActivity() {
try {
const v = Number(localStorage.getItem(IDLE_ACTIVITY_KEY) || 0);
return isNaN(v) ? 0 : v;
} catch (e) {
return 0;
}
}
function writeStoredLastActivity(ts) {
try {
if (ts > 0) localStorage.setItem(IDLE_ACTIVITY_KEY, String(ts));
else localStorage.removeItem(IDLE_ACTIVITY_KEY);
} catch (e) {}
}
function recordUserActivity(force) {
if (!currentUser.value && !force) return;
if (idleWarningDialog.value && !force) return;
const now = Date.now();
lastActivityAt = now;
if (force || (now - lastActivityPersistAt) >= 2000) {
lastActivityPersistAt = now;
writeStoredLastActivity(now);
}
}
function onDomActivity() {
recordUserActivity(false);
}
async function handleAutoLogout(minutesUsed) {
if (autoLoggingOut) return;
autoLoggingOut = true;
idleWarningDialog.value = false;
try {
await SiwargaAPI.call('logout');
} catch (e) {}
SiwargaAPI.setToken('');
writeStoredLastActivity(0);
try { localStorage.removeItem('siwarga_is_petugas'); } catch (e) {}
currentUser.value = null;
loginForm.password = '';
$q.notify({
type: 'warning',
timeout: 7000,
icon: 'lock_clock',
message: 'Sesi Anda berakhir otomatis karena tidak ada aktivitas selama ' + (minutesUsed || 10) + ' menit demi keamanan data. Silakan login kembali.'
});
autoLoggingOut = false;
}
function checkIdleTimeout() {
if (!currentUser.value || isPetugas.value) {
if (idleWarningDialog.value) idleWarningDialog.value = false;
return;
}
const mins = idleTimeoutMinutes.value;
if (mins <= 0) {
if (idleWarningDialog.value) idleWarningDialog.value = false;
return;
}
const stored = readStoredLastActivity();
if (stored > lastActivityAt) {
lastActivityAt = stored;
}
const limitMs = mins * 60 * 1000;
const elapsedMs = Date.now() - lastActivityAt;
const remainingSec = Math.ceil((limitMs - elapsedMs) / 1000);
if (remainingSec <= 0) {
handleAutoLogout(mins);
} else if (remainingSec <= IDLE_WARNING_SEC) {
idleCountdownSec.value = remainingSec;
idleWarningDialog.value = true;
} else if (idleWarningDialog.value) {
idleWarningDialog.value = false;
}
}
function keepSessionAlive() {
idleWarningDialog.value = false;
idleCountdownSec.value = IDLE_WARNING_SEC;
recordUserActivity(true);
SiwargaAPI.call('checkSession').catch(() => {});
}
function onVisibilityOrFocus() {
if (document.visibilityState === 'visible') {
checkIdleTimeout();
}
}
function onStorageSync(ev) {
if (!ev) return;
if (ev.key === IDLE_ACTIVITY_KEY && ev.newValue) {
const ts = Number(ev.newValue || 0);
if (ts > lastActivityAt) {
lastActivityAt = ts;
if (idleWarningDialog.value) idleWarningDialog.value = false;
}
} else if (ev.key === 'siwarga_session_token' && !ev.newValue && currentUser.value) {
idleWarningDialog.value = false;
currentUser.value = null;
}
}
async function bootstrap() {
try {
await refreshPublicConfig();
const token = SiwargaAPI.getToken();
if (token) {
const mins = idleTimeoutMinutes.value;
const prevAct = readStoredLastActivity();
const savedPetugasFlag = (function () { try { return localStorage.getItem('siwarga_is_petugas') === '1'; } catch (e) { return false; } })();
if (!savedPetugasFlag && mins > 0 && prevAct > 0 && (Date.now() - prevAct) >= mins * 60 * 1000) {
try { await SiwargaAPI.call('logout'); } catch (e) {}
SiwargaAPI.setToken('');
writeStoredLastActivity(0);
$q.notify({
type: 'warning',
timeout: 6000,
icon: 'lock_clock',
message: 'Sesi sebelumnya berakhir otomatis karena tidak dipakai selama ' + mins + ' menit. Silakan login kembali.'
});
} else {
const sess = await SiwargaAPI.call('checkSession');
if (sess && sess.user) {
currentUser.value = sess.user;
const sessIsPet = String(sess.user.role || '').toLowerCase() === 'security' || String(sess.user.role || '').toLowerCase() === 'kebersihan';
try {
if (sessIsPet) localStorage.setItem('siwarga_is_petugas', '1');
else localStorage.removeItem('siwarga_is_petugas');
} catch (e) {}
recordUserActivity(true);
if (sessIsPet) {
activePage.value = 'presensi';
} else if (mustForceChangePassword.value) {
profileInitialTab.value = 'password';
activePage.value = 'profile';
$q.notify({
type: 'warning',
timeout: 6000,
icon: 'gpp_maybe',
message: 'Akun Anda masih memakai password bawaan. Wajib ganti password baru terlebih dahulu.'
});
} else {
applyDeepLinkPage();
maybeShowPostLoginPopup(sess.user, false);
}
if (!mustForceChangePassword.value) refreshBadgeCounts();
initOneSignalIfReady();
} else {
SiwargaAPI.setToken('');
writeStoredLastActivity(0);
try { localStorage.removeItem('siwarga_is_petugas'); } catch (e) {}
}
}
}
} catch (err) {
console.error(err);
} finally {
appReady.value = true;
if (!currentUser.value) {
prefetchLoginChallenge();
}
}
}
async function handleLogin() {
if (captchaState.value !== 'verified' || !captchaSolved.challenge_id || !captchaSolved.nonce) {
captchaState.value = 'error';
captchaErrorMsg.value = 'Silakan centang kotak ini terlebih dahulu.';
$q.notify({ type: 'warning', icon: 'verified_user', message: 'Silakan centang verifikasi "Saya bukan robot" terlebih dahulu.' });
return;
}
loginLoading.value = true;
try {
const d = new Date();
const pad2 = n => (n < 10 ? '0' + n : String(n));
const clientLoginAt = d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()) +
'T' + pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
const offsetMin = -d.getTimezoneOffset();
let clientTz = 'WIB';
if (offsetMin === 420) clientTz = 'WIB';
else if (offsetMin === 480) clientTz = 'WITA';
else if (offsetMin === 540) clientTz = 'WIT';
else {
const sign = offsetMin >= 0 ? '+' : '-';
const absH = Math.floor(Math.abs(offsetMin) / 60);
const absM = Math.abs(offsetMin) % 60;
clientTz = 'UTC' + sign + absH + (absM ? ':' + pad2(absM) : '');
}
const res = await SiwargaAPI.call('login', {
username: String(loginForm.username || '').trim(),
password: loginForm.password,
client_login_at: clientLoginAt,
client_tz: clientTz,
captcha: {
challenge_id: captchaSolved.challenge_id,
nonce: captchaSolved.nonce,
hp: captchaHoneypot.value
}
});
resetHumanCaptcha(false);
const canonicalUser = (res && res.user && res.user.username) ? String(res.user.username).trim() : String(loginForm.username || '').trim();
loginForm.username = canonicalUser;
try {
if (rememberUsername.value) localStorage.setItem('siwarga_saved_username', canonicalUser);
else localStorage.removeItem('siwarga_saved_username');
} catch (e) {}
SiwargaAPI.setToken(res.token);
await refreshPublicConfig();
currentUser.value = res.user;
const loggedInIsPet = String((res.user && res.user.role) || '').toLowerCase() === 'security' || String((res.user && res.user.role) || '').toLowerCase() === 'kebersihan';
try {
if (loggedInIsPet) localStorage.setItem('siwarga_is_petugas', '1');
else localStorage.removeItem('siwarga_is_petugas');
} catch (e) {}
recordUserActivity(true);
if (loggedInIsPet) {
activePage.value = 'presensi';
$q.notify({ type: 'positive', message: 'Selamat datang, ' + res.user.nama });
refreshBadgeCounts();
} else if (mustForceChangePassword.value) {
profileInitialTab.value = 'password';
activePage.value = 'profile';
$q.notify({
type: 'warning',
timeout: 7000,
icon: 'lock_reset',
message: 'Selamat datang, ' + res.user.nama + '. Demi keamanan, Anda wajib mengganti password bawaan terlebih dahulu.'
});
} else {
activePage.value = 'dashboard';
applyDeepLinkPage();
$q.notify({ type: 'positive', message: 'Selamat datang, ' + res.user.nama });
refreshBadgeCounts();
maybeShowPostLoginPopup(res.user, true);
}
initOneSignalIfReady();
} catch (err) {
resetHumanCaptcha(true);
$q.notify({ type: 'negative', message: err.message });
} finally {
loginLoading.value = false;
}
}
function confirmLogout() {
const nama = (currentUser.value && currentUser.value.nama) || 'akun ini';
$q.dialog({
title: 'Konfirmasi Keluar',
message: 'Apakah Anda yakin ingin keluar dari sesi ' + nama + '?',
cancel: { label: 'Batal', flat: true, color: 'grey-8' },
ok: { label: 'Ya, Keluar', color: 'negative', unelevated: true },
persistent: true
}).onOk(handleLogout);
}
async function handleLogout() {
idleWarningDialog.value = false;
ketuaPopupDialog.value = false;
try {
await SiwargaAPI.call('logout');
} catch (e) {}
SiwargaAPI.setToken('');
writeStoredLastActivity(0);
try { localStorage.removeItem('siwarga_is_petugas'); } catch (e) {}
currentUser.value = null;
loginForm.password = '';
resetHumanCaptcha(true);
$q.notify({ type: 'info', message: 'Anda telah keluar dari SIWARGA.' });
}
const ACTIVITY_EVENTS = ['mousedown', 'keydown', 'touchstart', 'pointerdown', 'scroll', 'click'];
onMounted(() => {
bootstrap();
greetingTimer = setInterval(() => {
nowHour.value = new Date().getHours();
}, 30000);
idleIntervalTimer = setInterval(checkIdleTimeout, 1000);
ACTIVITY_EVENTS.forEach(ev => window.addEventListener(ev, onDomActivity, { passive: true }));
document.addEventListener('visibilitychange', onVisibilityOrFocus);
window.addEventListener('focus', onVisibilityOrFocus);
window.addEventListener('storage', onStorageSync);
});
onUnmounted(() => {
if (greetingTimer) clearInterval(greetingTimer);
if (idleIntervalTimer) clearInterval(idleIntervalTimer);
if (pwdReloginTimer) clearInterval(pwdReloginTimer);
if (captchaExpiryTimer) clearTimeout(captchaExpiryTimer);
ACTIVITY_EVENTS.forEach(ev => window.removeEventListener(ev, onDomActivity));
document.removeEventListener('visibilitychange', onVisibilityOrFocus);
window.removeEventListener('focus', onVisibilityOrFocus);
window.removeEventListener('storage', onStorageSync);
});
return {
appReady,
isMockMode: SiwargaAPI.isMockMode,
currentUser,
leftDrawerOpen,
activePage,
profileInitialTab,
wargaInitialTab,
kegiatanInitialTab,
isPetugas,
canAccessProgramKerja,
canAccessFaqPengurus,
canAccessFaqWarga,
canAccessDonasi,
pendingDonasiCount,
openProgramKerjaPage,
pendingPayBillId,
activeMenuTitle,
pendingVerifCount,
pendingRegCount,
pendingProkerCount,
regDialog,
regSubmitting,
regShowPwd,
regResult,
regDocBusy,
regKkCameraInput,
regKkFileInput,
regKtpCameraInput,
regKtpFileInput,
regKkPayload,
regKkPreview,
regKtpPayload,
regKtpPreview,
regForm,
regComputedUsername,
regMissingRequired,
isValidEmail,
openRegDialog,
onRegBlokChange,
onRegNomorChange,
onRegNomorBlur,
triggerRegDoc,
onRegDocSelected,
clearRegDoc,
addRegAnggota,
removeRegAnggota,
submitRegForm,
regStatusDialog,
regStatusLoading,
regStatusResult,
regStatusForm,
openRegStatusDialog,
openStatusFromRegResult,
submitCheckRegStatus,
useApprovedLogin,
reregisterFromStatus,
isSuperadmin,
canEditKetuaPopup,
openInfoPopupEditor,
ketuaPopupDialog,
ketuaPopupImageLightbox,
ketuaPopupImageZoom,
openKetuaPopupImageLightbox,
adjustKetuaPopupZoom,
openKetuaPopupImageNewTab,
ketuaPopupPreviewMode,
ketuaPopupDontShowAgain,
ketuaPopupData,
ketuaPopupHeaderClass,
ketuaPopupAccentColor,
ketuaPopupIcon,
formatPopupDateID,
openKetuaPopupPreview,
onCloseKetuaPopup,
closeKetuaPopup,
goKetuaPopupLink,
editKetuaPopupFromModal,
canManageFinance,
canAccessSettings,
hasAnyPortalMenu,
hasAnyFinanceMenu,
mobileNavItems,
onMobileNavClick,
isMenuVisible,
isFeatureEnabled,
menuLabel,
groupLabel,
userInitials,
headerAvatarError,
pushConfigured,
pushSubscribed,
pushBusy,
pushBannerDismissed,
togglePushSubscription,
dismissPushBanner,
showPassword,
loginLoading,
stoppingImpersonate,
loginHelpDialog,
rememberUsername,
greetingText,
greetingIcon,
loginForm,
onLoginUsernameInput,
captchaState,
captchaErrorMsg,
captchaHoneypot,
onClickHumanCaptcha,
regCaptchaState,
regCaptchaErrorMsg,
regCaptchaHoneypot,
onClickRegCaptcha,
settings,
roleLabel,
navigate,
openChangePassword,
openIplWithBill,
onPasswordChanged,
onUpdateBadges,
refreshBadgeCounts,
onSettingsUpdated,
onUserUpdated,
onImpersonateStarted,
handleStopImpersonate,
handleLogin,
confirmLogout,
handleLogout,
idleWarningDialog,
idleCountdownSec,
idleTimeoutMinutes,
keepSessionAlive,
pwdReloginDialog,
pwdReloginCountdownSec,
completePasswordRelogin
};
}
});
app.config.errorHandler = function (err) {
console.error('Vue Error:', err);
};
app.component('siwarga-logo', {
props: {
src: { type: String, default: '' },
size: { type: Number, default: 44 },
variant: { type: String, default: 'color' }
},
template: `
<div
class="row items-center justify-center overflow-hidden"
:style="{
width: size + 'px',
height: size + 'px',
minWidth: size + 'px',
maxWidth: size + 'px',
minHeight: size + 'px',
maxHeight: size + 'px',
flex: '0 0 ' + size + 'px',
borderRadius: src ? '0px' : (Math.round(size * 0.24) + 'px'),
background: src ? 'transparent' : (variant === 'light' ? '#ffffff' : 'linear-gradient(135deg, var(--siwarga-primary, #0f766e) 0%, var(--siwarga-primary-dark, #115e59) 100%)'),
boxShadow: src ? 'none' : '0 2px 8px rgba(15, 118, 110, 0.22)'
}"
><img
v-if="src"
:src="src"
alt="Logo Perumahan GKA"
style="width:100%;height:100%;object-fit:contain;display:block;background:transparent;"
/><svg v-else viewBox="0 0 64 64" :width="size" :height="size" xmlns="http://www.w3.org/2000/svg" aria-label="Logo Perumahan GKA"><path d="M11 31 L32 13 L53 31" fill="none" :stroke="variant === 'light' ? '#0f766e' : '#ffffff'" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" /><path d="M22 28 L32 19 L42 28" fill="none" stroke="#f59e0b" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" /><rect x="29.5" y="27" width="5" height="4.5" rx="1" :fill="variant === 'light' ? '#0f766e' : '#99f6e4'" /><line x1="15" y1="35" x2="49" y2="35" :stroke="variant === 'light' ? '#cbd5e1' : 'rgba(255,255,255,0.28)'" stroke-width="1.5" stroke-linecap="round" /><text
x="32"
y="52"
text-anchor="middle"
font-family="Plus Jakarta Sans, Arial, sans-serif"
font-weight="800"
font-size="17"
letter-spacing="1.4"
:fill="variant === 'light' ? '#0f766e' : '#ffffff'"
>GKA</text></svg></div>
`
});
app.component('siwarga-month-picker', {
props: {
modelValue: { type: String, default: '' },
label: { type: String, default: 'Periode Bulan' },
allowAll: { type: Boolean, default: true },
allLabel: { type: String, default: 'Semua Periode' },
showNav: { type: Boolean, default: true },
minPeriode: { type: String, default: '' }
},
emits: ['update:modelValue'],
setup(props, { emit }) {
const MONTHS_FULL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const MONTHS_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const popupRef = ref(null);
function getTodayYm() {
const d = new Date();
return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
}
function parseYm(val) {
const s = String(val || '').trim();
const m = s.match(/^(\d{4})-(\d{2})$/);
if (!m) return null;
return { year: parseInt(m[1], 10), month: parseInt(m[2], 10) };
}
const todayYm = getTodayYm();
const minParsed = computed(() => parseYm(props.minPeriode));
const minYear = computed(() => (minParsed.value ? minParsed.value.year : null));
const initialParsed = parseYm(props.modelValue);
const viewYear = ref(initialParsed ? initialParsed.year : new Date().getFullYear());
watch(() => props.modelValue, (val) => {
const p = parseYm(val);
if (p) viewYear.value = p.year;
});
const displayText = computed(() => {
const p = parseYm(props.modelValue);
if (!p) return props.allowAll ? props.allLabel : '-';
return (MONTHS_FULL[p.month - 1] || p.month) + ' ' + p.year;
});
function isSelected(monthIdx) {
const ym = viewYear.value + '-' + String(monthIdx + 1).padStart(2, '0');
return String(props.modelValue || '') === ym;
}
function isCurrentMonth(monthIdx) {
const ym = viewYear.value + '-' + String(monthIdx + 1).padStart(2, '0');
return todayYm === ym;
}
function isMonthDisabled(monthIdx) {
if (!props.minPeriode) return false;
const ym = viewYear.value + '-' + String(monthIdx + 1).padStart(2, '0');
return ym < String(props.minPeriode);
}
const canPrevYear = computed(() => minYear.value === null || viewYear.value > minYear.value);
const canPrevMonth = computed(() => {
if (!props.minPeriode) return true;
const cur = String(props.modelValue || todayYm);
return cur > String(props.minPeriode);
});
function selectMonth(monthIdx) {
if (isMonthDisabled(monthIdx)) return;
const ym = viewYear.value + '-' + String(monthIdx + 1).padStart(2, '0');
emit('update:modelValue', ym);
if (popupRef.value) popupRef.value.hide();
}
function selectThisMonth() {
const targetYm = (props.minPeriode && todayYm < props.minPeriode) ? props.minPeriode : todayYm;
const p = parseYm(targetYm);
if (p) viewYear.value = p.year;
emit('update:modelValue', targetYm);
if (popupRef.value) popupRef.value.hide();
}
function selectAll() {
emit('update:modelValue', '');
if (popupRef.value) popupRef.value.hide();
}
function shiftMonth(delta) {
const base = parseYm(props.modelValue) || parseYm(todayYm);
const d = new Date(base.year, base.month - 1 + delta, 1);
const nextYm = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
if (props.minPeriode && nextYm < String(props.minPeriode)) return;
viewYear.value = d.getFullYear();
emit('update:modelValue', nextYm);
}
function prevYear() {
if (!canPrevYear.value) return;
viewYear.value--;
}
function syncYearOnShow() {
const p = parseYm(props.modelValue);
let yr = p ? p.year : new Date().getFullYear();
if (minYear.value !== null && yr < minYear.value) yr = minYear.value;
viewYear.value = yr;
}
return {
MONTHS_SHORT, popupRef, viewYear, displayText,
isSelected, isCurrentMonth, isMonthDisabled, canPrevYear, canPrevMonth,
selectMonth, selectThisMonth, selectAll, shiftMonth, prevYear, syncYearOnShow
};
},
template: `
<q-field
outlined
dense
:label="label"
stack-label
bg-color="white"
class="cursor-pointer"
><template #prepend><q-icon name="calendar_month" color="teal-8" size="19px" /></template><template #control><div class="self-center full-width no-outline text-weight-medium text-grey-9 ellipsis">
{{ displayText }}
</div></template><template #append><div class="row items-center no-wrap" @click.stop><template v-if="showNav"><q-btn flat dense round size="sm" icon="chevron_left" color="teal-8" :disable="!canPrevMonth" @click.stop="shiftMonth(-1)"><q-tooltip>Bulan Sebelumnya</q-tooltip></q-btn><q-btn flat dense round size="sm" icon="chevron_right" color="teal-8" @click.stop="shiftMonth(1)"><q-tooltip>Bulan Berikutnya</q-tooltip></q-btn></template><q-icon v-else name="arrow_drop_down" color="grey-7" /></div></template><q-popup-proxy ref="popupRef" cover transition-show="scale" transition-hide="scale" @before-show="syncYearOnShow"><q-card style="width: 296px; max-width: 92vw; border-radius: 14px; overflow: hidden;"><div class="bg-teal-8 text-white q-px-sm q-py-xs row items-center justify-between"><q-btn flat round dense color="white" icon="chevron_left" :disable="!canPrevYear" @click="prevYear"><q-tooltip>{{ canPrevYear ? 'Tahun Sebelumnya' : 'Tidak bisa mundur ke tahun sebelumnya' }}</q-tooltip></q-btn><div class="text-subtitle1 text-weight-bolder" style="letter-spacing: 0.04em;">{{ viewYear }}</div><q-btn flat round dense color="white" icon="chevron_right" @click="viewYear++"><q-tooltip>Tahun Berikutnya</q-tooltip></q-btn></div><div class="q-pa-sm"><div class="row q-col-gutter-xs"><div v-for="(mLabel, mIdx) in MONTHS_SHORT" :key="mIdx" class="col-4"><q-btn
:unelevated="isSelected(mIdx)"
:outline="!isSelected(mIdx) && isCurrentMonth(mIdx)"
:flat="!isSelected(mIdx) && !isCurrentMonth(mIdx)"
dense
no-caps
:disable="isMonthDisabled(mIdx)"
:color="isSelected(mIdx) ? 'teal-8' : (isCurrentMonth(mIdx) ? 'teal-8' : 'grey-9')"
class="full-width q-py-xs"
:class="isSelected(mIdx) ? 'text-weight-bold' : (isCurrentMonth(mIdx) ? 'text-weight-bold bg-teal-1' : '')"
style="border-radius: 8px;"
:label="mLabel"
@click="selectMonth(mIdx)"
/></div></div></div><q-separator /><div class="q-pa-xs q-px-sm row items-center justify-between bg-grey-1"><q-btn flat dense no-caps size="sm" color="teal-9" icon="today" label="Bulan Ini" @click="selectThisMonth" /><q-btn v-if="allowAll" flat dense no-caps size="sm" color="indigo-8" icon="all_inclusive" :label="allLabel" @click="selectAll" /><q-btn v-else flat dense no-caps size="sm" color="grey-7" label="Tutup" v-close-popup /></div></q-card></q-popup-proxy></q-field>
`
});
function registerSiwargaComp(tagName, globalName) {
if (window[globalName]) {
app.component(tagName, window[globalName]);
return;
}
if (typeof Vue.defineAsyncComponent === 'function' && window.SIWARGA_CHUNKS && window.SIWARGA_CHUNKS[globalName]) {
app.component(tagName, Vue.defineAsyncComponent({
loader: function () { return SiwargaAPI.loadComponentChunk(globalName); },
delay: 120,
timeout: 30000,
loadingComponent: {
template: '<div class="text-center q-pa-xl"><q-spinner color="teal-8" size="36px" /><div class="text-caption text-grey-6 q-mt-sm">Memuat modul...</div></div>'
},
errorComponent: {
template: '<div class="text-center q-pa-xl text-negative"><q-icon name="wifi_off" size="36px" /><div class="text-subtitle2 q-mt-sm">Gagal memuat modul. Periksa koneksi internet lalu muat ulang halaman.</div></div>'
}
}));
}
}
registerSiwargaComp('comp-dashboard', 'CompDashboard');
registerSiwargaComp('comp-warga', 'CompWarga');
registerSiwargaComp('comp-surat', 'CompSurat');
registerSiwargaComp('comp-info', 'CompInfo');
registerSiwargaComp('comp-kegiatan', 'CompKegiatan');
registerSiwargaComp('comp-presensi', 'CompPresensi');
registerSiwargaComp('comp-finance-ipl', 'CompFinanceIpl');
registerSiwargaComp('comp-finance-verif', 'CompFinanceVerif');
registerSiwargaComp('comp-finance-kas', 'CompFinanceKas');
registerSiwargaComp('comp-finance-report', 'CompFinanceReport');
registerSiwargaComp('comp-donasi', 'CompDonasi');
registerSiwargaComp('comp-settings', 'CompSettings');
registerSiwargaComp('comp-profile', 'CompProfile');
registerSiwargaComp('comp-faq', 'CompFaq');
registerSiwargaComp('comp-faq-warga', 'CompFaqWarga');
app.use(Quasar, {
config: {
brand: {
primary: '#0f766e',
secondary: '#115e59',
accent: '#6366f1',
positive: '#16a34a',
negative: '#dc2626',
info: '#0284c7',
warning: '#d97706'
},
notify: { position: 'top-right', timeout: 3000 }
}
});
app.mount('#q-app');
} catch (err) {
console.error(err);
showFatalError('Terjadi Kesalahan Saat Inisialisasi Aplikasi', err && err.stack ? err.stack : String(err));
}
})();