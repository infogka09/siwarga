window.CompProfile = {
props: ['user', 'settings', 'initialTab'],
emits: ['user-updated', 'password-changed'],
template: `
<div><div class="row items-center justify-between q-mb-md q-gutter-sm"><div><div class="text-h6 text-weight-bold text-grey-9">Profil Saya &amp; Keamanan Akun</div><div class="text-caption text-grey-6">Perbarui foto profil, biodata diri, kontak WhatsApp keluarga, dan ganti password login Anda</div></div></div><q-card flat class="surface-card q-pa-md q-mb-md" style="background: linear-gradient(90deg, var(--siwarga-primary-soft, #f0fdfa) 0%, #ffffff 100%);"><input ref="fotoInputRef" type="file" accept="image/*" style="display: none;" @change="onPickFotoNative" /><div class="row items-center q-col-gutter-md"><div class="col-auto"><div style="position: relative; display: inline-block;"><q-avatar
size="74px"
color="teal-8"
text-color="white"
class="text-h5 text-weight-bold shadow-2 cursor-pointer overflow-hidden"
style="border: 3px solid #ffffff;"
@click="onAvatarClick"
><img
v-if="avatarSrc && !avatarLoadError"
:src="avatarSrc"
alt="Foto Profil"
style="width: 100%; height: 100%; object-fit: cover;"
@error="avatarLoadError = true"
/><span v-else>{{ initials }}</span><q-tooltip>{{ (avatarSrc && !avatarLoadError) ? 'Klik untuk perbesar foto profil' : 'Klik untuk unggah foto profil' }}</q-tooltip></q-avatar><q-btn
round
dense
unelevated
size="xs"
color="teal-9"
icon="photo_camera"
style="position: absolute; right: -2px; bottom: -2px; border: 2px solid #ffffff;"
@click.stop="triggerPickFoto"
><q-tooltip>Ganti Foto Profil</q-tooltip></q-btn></div></div><div class="col"><div class="text-subtitle1 text-weight-bolder text-grey-9">{{ profileUser.nama || user.nama }}</div><div class="text-caption text-grey-7">
Username: <strong>{{ profileUser.username || user.username }}</strong>
· Rumah: <strong>{{ profileUser.no_rumah || '-' }}</strong><q-badge :color="roleMeta.color" class="q-ml-xs">{{ roleMeta.label }}</q-badge></div><div class="row wrap items-center q-gutter-xs q-mt-xs"><q-btn
outline
dense
no-caps
size="sm"
color="teal-8"
icon="photo_camera"
:label="(avatarSrc && !avatarLoadError) ? 'Ganti Foto' : 'Upload Foto Profil'"
:disable="savingFoto || savingProfile"
@click="triggerPickFoto"
/><q-btn
v-if="pendingFotoPayload"
unelevated
dense
no-caps
size="sm"
color="teal-8"
icon="cloud_upload"
label="Simpan Foto"
:loading="savingFoto"
@click="saveFotoOnly"
/><q-btn
v-if="pendingFotoPayload"
flat
dense
no-caps
size="sm"
color="grey-7"
label="Batal"
:disable="savingFoto"
@click="cancelPendingFoto"
/><q-btn
v-if="!pendingFotoPayload && profileUser.foto_url"
flat
dense
no-caps
size="sm"
color="negative"
icon="delete_outline"
label="Hapus Foto"
:loading="savingFoto"
@click="confirmRemoveFoto"
/></div><div v-if="pendingFotoPayload" class="text-caption text-teal-9 q-mt-xs"><q-icon name="info" size="14px" class="q-mr-xs" />Pratinjau foto baru siap — klik <strong>Simpan Foto</strong> atau <strong>Simpan Perubahan Data Diri</strong>.
</div></div><div class="col-12 col-sm-auto text-sm-right" v-if="keluarga"><div class="text-caption text-grey-6">Tarif IPL Bulanan</div><div class="text-subtitle1 text-weight-bold text-teal-9 mono-num">{{ formatRupiah(keluarga.nominal_ipl) }}</div></div></div></q-card><q-dialog v-model="fotoPreviewDialog"><q-card style="width: 460px; max-width: 94vw; border-radius: 16px;"><q-card-section class="bg-teal-9 text-white row items-center justify-between q-py-sm"><div class="text-subtitle1 text-weight-bold ellipsis">Foto Profil — {{ profileUser.nama || user.nama }}</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="text-center bg-grey-2 q-pa-md"><img
v-if="avatarSrc"
:src="avatarSrc"
alt="Foto Profil"
style="max-width: 100%; max-height: 65vh; border-radius: 12px; object-fit: contain;"
/></q-card-section><q-card-actions align="right" class="q-px-md q-pb-sm"><q-btn outline dense no-caps color="teal-8" icon="photo_camera" label="Ganti Foto" v-close-popup @click="triggerPickFoto" /><q-btn flat dense no-caps label="Tutup" v-close-popup /></q-card-actions></q-card></q-dialog><q-card flat class="surface-card"><q-tabs v-model="tab" dense align="left" active-color="teal-8" indicator-color="teal-8" class="text-grey-7 q-px-md q-pt-sm"><q-tab name="data" icon="badge" label="Data Diri & Keluarga" /><q-tab name="password" icon="lock_reset" label="Ubah Password" /></q-tabs><q-separator /><q-tab-panels v-model="tab" animated><q-tab-panel name="data" class="q-pa-md"><div v-if="loading" class="text-center q-pa-lg"><q-spinner color="teal-8" size="34px" /></div><q-form v-else @submit.prevent="submitProfile" class="q-gutter-md"><div><div class="text-subtitle2 text-weight-bold text-teal-9 q-mb-sm">Informasi Akun &amp; Rumah Tangga</div><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><q-input v-model="accountForm.nama_akun" outlined dense label="Nama Tampilan Akun *" :rules="[v=>!!v||'Wajib diisi']" /></div><div class="col-12 col-sm-6"><q-input :model-value="profileUser.username" outlined dense readonly bg-color="grey-2" label="Username Login (Tidak dapat diubah)" /></div><template v-if="keluarga"><div class="col-12 col-sm-4"><q-input :model-value="keluarga.no_rumah" outlined dense readonly bg-color="grey-2" label="Nomor Rumah" /></div><div class="col-12 col-sm-4"><q-input v-model="kkForm.no_kk" outlined dense label="Nomor KK (16 digit)" /></div><div class="col-12 col-sm-4"><q-select v-model="kkForm.status_hunian" :options="['Tetap', 'Kontrak']" outlined dense label="Status Hunian" /></div><div class="col-12 col-sm-6"><q-input v-model="kkForm.kepala_keluarga" outlined dense label="Nama Kepala Keluarga" /></div><div class="col-12 col-sm-6"><q-input
v-model.trim="kkForm.no_hp"
outlined dense
label="Nomor WhatsApp / HP Keluarga *"
placeholder="0812xxxxxxxx"
hint="Wajib diisi — digunakan untuk notifikasi & pengingat IPL WhatsApp"
:rules="[
v => !!(v && String(v).trim()) || 'Nomor WhatsApp / HP wajib diisi',
v => String(v || '').replace(/[^0-9]/g, '').length >= 8 || 'Nomor HP minimal 8 digit angka'
]"
><template #prepend><q-icon name="chat" color="green-7" /></template></q-input></div><div class="col-12 col-sm-6"><q-input
v-model.trim="kkForm.email"
type="email"
outlined dense
:label="emailNotifIplEnabled ? 'Email Warga (Notifikasi Bukti Lunas) *' : 'Email Warga *'"
placeholder="nama@gmail.com"
:hint="emailNotifIplEnabled ? 'Wajib diisi — menerima email otomatis saat pembayaran IPL diverifikasi' : 'Wajib diisi — alamat email aktif untuk data Kartu Keluarga & informasi RT'"
:rules="[
v => !!(v && String(v).trim()) || 'Alamat email wajib diisi',
v => isValidEmail(v) || 'Format alamat email tidak valid'
]"
><template #prepend><q-icon name="mail" color="teal-8" /></template></q-input></div><div class="col-12 col-sm-6"><q-input v-model="kkForm.alamat" outlined dense label="Alamat Lengkap" /></div><div class="col-12 q-mt-xs"><div class="text-caption text-weight-bold text-indigo-9 q-mb-xs">
Informasi Tambahan (Opsional — tampil otomatis di Kartu Data Keluarga Warga)
</div></div><div class="col-12 col-sm-6"><q-input
v-model="kkForm.jumlah_kendaraan"
outlined dense
label="Jumlah Kendaraan (Mobil / Motor)"
placeholder="Contoh: 1 Mobil, 2 Motor"
><template #prepend><q-icon name="directions_car" color="indigo-7" /></template></q-input></div><div class="col-12 col-sm-6"><q-input
v-model="kkForm.kontak_darurat"
outlined dense
label="Kontak Darurat (Nama &amp; No. HP)"
placeholder="Contoh: Budi (Kakak) - 0812xxxxxxxx"
><template #prepend><q-icon name="contact_phone" color="indigo-7" /></template></q-input></div><div class="col-12"><q-input
v-model="kkForm.catatan_keluarga"
outlined dense
label="Catatan Lain (Opsional)"
placeholder="Informasi tambahan rumah tangga jika ada..."
/></div><div class="col-12 q-mt-sm"><div class="text-subtitle2 text-weight-bold text-teal-9 q-mb-xs">
Dokumen Kependudukan (Kartu Keluarga &amp; KTP)
</div><div class="text-caption text-grey-6 q-mb-sm">
Foto otomatis dikompres &lt; 1 MB sebelum disimpan ke Google Drive RT. Format yang diterima: JPG, PNG, WEBP, atau PDF. Email &amp; No. HP tetap dapat disimpan meskipun KK/KTP belum diunggah.
</div><input ref="kkCameraRef" type="file" accept="image/*" capture="environment" style="display:none;" @change="e => onPickDocFile('kk', e)" /><input ref="kkFileRef" type="file" accept="image/*,.pdf" style="display:none;" @change="e => onPickDocFile('kk', e)" /><input ref="ktpCameraRef" type="file" accept="image/*" capture="environment" style="display:none;" @change="e => onPickDocFile('ktp', e)" /><input ref="ktpFileRef" type="file" accept="image/*,.pdf" style="display:none;" @change="e => onPickDocFile('ktp', e)" /><div class="row q-col-gutter-md"><div class="col-12 col-md-6"><div
class="q-pa-sm rounded-borders full-height column justify-between"
:style="hasKkDoc ? 'border: 1.5px solid var(--siwarga-primary, #0f766e); background: var(--siwarga-primary-soft, #f0fdfa);' : 'border: 1.5px dashed #d97706; background: #fffbeb;'"
><div><div class="row items-center justify-between q-mb-xs q-gutter-xs"><div class="text-body2 text-weight-bold text-grey-9 row items-center q-gutter-xs"><q-icon name="family_restroom" color="teal-8" size="19px" /><span>Kartu Keluarga (KK)</span></div><q-badge v-if="pendingKkPayload" color="teal-8">Siap Disimpan</q-badge><q-badge v-else-if="kkForm.foto_kk_url" color="positive">Sudah Diunggah</q-badge><q-badge v-else color="amber-9">Belum Diunggah</q-badge></div><div v-if="kkPreviewSrc" class="q-my-xs text-center"><div v-if="isDocImage('kk')" class="cursor-pointer" @click="openDocPreview('Kartu Keluarga (KK)', kkPreviewSrc, kkForm.foto_kk_url)"><img
:src="kkPreviewSrc"
alt="Preview Kartu Keluarga"
style="max-width: 100%; max-height: 150px; object-fit: contain; border-radius: 8px; border: 1px solid #cbd5e1; background: #ffffff;"
/><div class="text-caption text-teal-9 q-mt-xs">Klik gambar untuk perbesar</div></div><div v-else class="row items-center q-gutter-xs q-pa-xs bg-white rounded-borders" style="border: 1px solid #cbd5e1;"><q-icon name="picture_as_pdf" color="red-7" size="24px" /><div class="col text-left text-caption text-weight-bold ellipsis">{{ pendingKkPayload ? pendingKkPayload.fileName : 'Dokumen KK (PDF)' }}</div><q-btn v-if="kkForm.foto_kk_url && !pendingKkPayload" flat dense no-caps size="sm" color="indigo-8" icon="open_in_new" label="Buka" @click="openSecureDoc('kk')" /></div></div><div v-else class="text-caption text-amber-10 q-my-xs">
File Kartu Keluarga masih kosong. Anda tetap bisa menyimpan Email &amp; No. HP terlebih dahulu, lalu lengkapi foto/scan KK nanti.
</div><div v-if="kkSizeInfo" class="text-caption text-teal-9 q-mb-xs">{{ kkSizeInfo }}</div></div><div class="row q-gutter-xs q-mt-xs"><q-btn unelevated dense no-caps size="sm" color="teal-8" icon="photo_camera" label="Foto KK (Kamera)" class="q-px-sm" :loading="compressingDoc === 'kk'" @click="triggerDocPick('kk', true)" /><q-btn outline dense no-caps size="sm" color="indigo-8" icon="upload_file" label="Galeri / PDF" class="q-px-sm bg-white" :loading="compressingDoc === 'kk'" @click="triggerDocPick('kk', false)" /><q-btn v-if="pendingKkPayload" flat dense no-caps size="sm" color="grey-7" label="Batal" @click="clearPendingDoc('kk')" /></div></div></div><div class="col-12 col-md-6"><div
class="q-pa-sm rounded-borders full-height column justify-between"
:style="hasKtpDoc ? 'border: 1.5px solid var(--siwarga-primary, #0f766e); background: var(--siwarga-primary-soft, #f0fdfa);' : 'border: 1.5px dashed #d97706; background: #fffbeb;'"
><div><div class="row items-center justify-between q-mb-xs q-gutter-xs"><div class="text-body2 text-weight-bold text-grey-9 row items-center q-gutter-xs"><q-icon name="badge" color="teal-8" size="19px" /><span>KTP Kepala Keluarga</span></div><q-badge v-if="pendingKtpPayload" color="teal-8">Siap Disimpan</q-badge><q-badge v-else-if="kkForm.foto_ktp_url" color="positive">Sudah Diunggah</q-badge><q-badge v-else color="amber-9">Belum Diunggah</q-badge></div><div v-if="ktpPreviewSrc" class="q-my-xs text-center"><div v-if="isDocImage('ktp')" class="cursor-pointer" @click="openDocPreview('KTP Kepala Keluarga', ktpPreviewSrc, kkForm.foto_ktp_url)"><img
:src="ktpPreviewSrc"
alt="Preview KTP"
style="max-width: 100%; max-height: 150px; object-fit: contain; border-radius: 8px; border: 1px solid #cbd5e1; background: #ffffff;"
/><div class="text-caption text-teal-9 q-mt-xs">Klik gambar untuk perbesar</div></div><div v-else class="row items-center q-gutter-xs q-pa-xs bg-white rounded-borders" style="border: 1px solid #cbd5e1;"><q-icon name="picture_as_pdf" color="red-7" size="24px" /><div class="col text-left text-caption text-weight-bold ellipsis">{{ pendingKtpPayload ? pendingKtpPayload.fileName : 'Dokumen KTP (PDF)' }}</div><q-btn v-if="kkForm.foto_ktp_url && !pendingKtpPayload" flat dense no-caps size="sm" color="indigo-8" icon="open_in_new" label="Buka" @click="openSecureDoc('ktp')" /></div></div><div v-else class="text-caption text-amber-10 q-my-xs">
File KTP masih kosong. Anda tetap bisa menyimpan Email &amp; No. HP terlebih dahulu, lalu lengkapi foto/scan KTP nanti.
</div><div v-if="ktpSizeInfo" class="text-caption text-teal-9 q-mb-xs">{{ ktpSizeInfo }}</div></div><div class="row q-gutter-xs q-mt-xs"><q-btn unelevated dense no-caps size="sm" color="teal-8" icon="photo_camera" label="Foto KTP (Kamera)" class="q-px-sm" :loading="compressingDoc === 'ktp'" @click="triggerDocPick('ktp', true)" /><q-btn outline dense no-caps size="sm" color="indigo-8" icon="upload_file" label="Galeri / PDF" class="q-px-sm bg-white" :loading="compressingDoc === 'ktp'" @click="triggerDocPick('ktp', false)" /><q-btn v-if="pendingKtpPayload" flat dense no-caps size="sm" color="grey-7" label="Batal" @click="clearPendingDoc('ktp')" /></div></div></div></div><q-banner
v-if="missingRequiredFields.length > 0"
dense rounded
class="bg-red-1 text-red-10 q-mt-sm"
style="border: 1px solid #fca5a5;"
><template #avatar><q-icon name="error_outline" color="negative" /></template><div class="text-caption"><strong>Data belum dapat disimpan.</strong> Harap lengkapi kolom wajib berikut:
<strong>{{ missingRequiredFields.join(', ') }}</strong>.
</div></q-banner><q-banner
v-else-if="missingOptionalDocs.length > 0"
dense rounded
class="bg-amber-1 text-amber-10 q-mt-sm"
style="border: 1px solid #fcd34d;"
><template #avatar><q-icon name="info" color="amber-9" /></template><div class="text-caption"><strong>No. HP &amp; Email sudah siap disimpan.</strong> Catatan: dokumen
<strong>{{ missingOptionalDocs.join(' dan ') }}</strong> masih kosong — silakan lengkapi kapan saja agar data kependudukan lengkap &amp; Kartu Warga bisa dicetak.
</div></q-banner><q-banner
v-else
dense rounded
class="bg-green-1 text-green-10 q-mt-sm"
style="border: 1px solid #86efac;"
><template #avatar><q-icon name="check_circle" color="positive" /></template><div class="text-caption">
Semua data kontak (<strong>No. HP</strong> &amp; <strong>Email</strong>) dan dokumen (<strong>Kartu Keluarga</strong> &amp; <strong>KTP</strong>) sudah lengkap.
</div></q-banner></div></template></div><div class="row justify-end q-mt-md"><q-btn
type="submit"
unelevated
color="teal-8"
icon="save"
label="Simpan Perubahan Akun &amp; KK"
:loading="savingProfile"
:disable="savingProfile || Boolean(compressingDoc) || (Boolean(keluarga) && missingRequiredFields.length > 0)"
/></div><div v-if="keluarga" class="q-mt-md"><div
v-if="isKartuWargaReady"
class="q-pa-md rounded-borders row items-center justify-between q-col-gutter-sm"
style="background: linear-gradient(135deg, #eef4fa 0%, var(--siwarga-primary-soft, #f0fdfa) 100%); border: 1.5px solid #1b365d;"
><div class="col-12 col-sm row items-center no-wrap q-gutter-sm"><q-avatar color="indigo-10" text-color="white" icon="badge" size="42px" /><div><div class="text-subtitle2 text-weight-bold text-indigo-10">
Kartu Data Keluarga Warga Siap Dicetak
</div><div class="text-caption text-grey-8">
Data profil &amp; dokumen KK/KTP Anda sudah <strong>Lengkap</strong>. Anda dapat melihat pratinjau atau menyimpan Kartu Warga ke PDF (1 halaman A4).
</div></div></div><div class="col-12 col-sm-auto row q-gutter-xs"><q-btn outline no-caps dense color="indigo-10" icon="visibility" label="Pratinjau Kartu" class="q-px-sm" @click="openMyKartuWarga" /><q-btn unelevated no-caps dense color="indigo-10" icon="print" label="Cetak / Simpan PDF" class="q-px-sm" @click="printMyKartuWarga" /></div></div><q-banner v-else rounded dense class="bg-grey-1 text-grey-7" style="border: 1px dashed #cbd5e1;"><template #avatar><q-icon name="badge" color="grey-6" /></template><div class="text-caption"><strong>Kartu Data Keluarga Warga:</strong> Akan otomatis tersedia untuk dilihat &amp; dicetak setelah kolom wajib (<strong>No. HP, Email, Kartu Keluarga, dan KTP</strong>) lengkap dan disimpan.
</div></q-banner></div></div><q-dialog v-model="kartuWargaDialog" :maximized="$q.screen.lt.md"><q-card style="width: 880px; max-width: 96vw;"><q-card-section class="row items-center justify-between text-white" style="background: #1b365d;"><div><div class="text-subtitle1 text-weight-bold">Kartu Data Keluarga Warga</div><div class="text-caption" style="opacity: 0.85;">Rumah {{ keluarga ? keluarga.no_rumah : '-' }} · Format Cetak A4 (1 Halaman)</div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="bg-grey-3 scroll" style="max-height: 74vh;"><div class="bg-white shadow-2" style="max-width: 794px; margin: 0 auto;" v-html="kartuWargaPreviewHtml"></div></q-card-section><q-separator /><q-card-actions class="q-px-md q-py-sm bg-grey-1 justify-between wrap q-gutter-xs"><q-checkbox
v-if="settings && (settings.ttd_ketua_rt_url || settings.stempel_rt_url)"
v-model="kartuIncludeRtTtd"
dense size="sm" color="indigo-10"
label="Sertakan TTD &amp; Stempel Ketua RT"
/><div v-else /><div class="row q-gutter-xs"><q-btn flat no-caps label="Tutup" v-close-popup /><q-btn unelevated no-caps color="indigo-10" icon="print" label="Cetak / Simpan PDF (A4)" @click="printMyKartuWarga" /></div></q-card-actions></q-card></q-dialog><q-dialog v-model="docPreviewDialog"><q-card style="width: 720px; max-width: 96vw;"><q-bar class="bg-teal-9 text-white"><div class="text-caption text-weight-bold ellipsis">{{ docPreviewTitle }}</div><q-space /><q-btn v-if="docPreviewOriginalUrl" flat dense size="sm" icon="open_in_new" type="a" :href="docPreviewOriginalUrl" target="_blank"><q-tooltip>Buka Asli di Google Drive</q-tooltip></q-btn><q-btn flat dense icon="close" v-close-popup /></q-bar><q-card-section class="bg-grey-10 text-center q-pa-sm"><img :src="docPreviewUrl" alt="Preview Dokumen" style="max-width: 100%; max-height: 76vh; object-fit: contain; border-radius: 6px;" /></q-card-section></q-card></q-dialog><template v-if="keluarga"><q-separator /><div><div class="row items-center justify-between q-mb-sm q-col-gutter-sm"><div class="col-12 col-sm"><div class="text-subtitle2 text-weight-bold text-teal-9">
Daftar Anggota Keluarga ({{ anggotaList.length }})
</div><div class="text-caption text-grey-6">
Perubahan tambah, edit, atau hapus anggota otomatis tersimpan ke database Google Sheets (Data Warga &amp; Keluarga).
</div></div><div class="col-12 col-sm-auto"><q-btn
unelevated
dense
no-caps
class="q-px-sm"
color="teal-8"
icon="person_add"
label="Tambah Anggota"
@click="openNewAnggotaDialog"
/></div></div><div v-if="!anggotaList.length" class="text-center q-pa-lg text-grey-6 rounded-borders" style="border: 1px dashed #cbd5e1; background: #f8fafc;"><q-icon name="groups" size="36px" color="grey-4" /><div class="text-body2 q-mt-xs">Belum ada data anggota keluarga tercatat untuk rumah ini.</div><q-btn outline dense no-caps color="teal-8" icon="person_add" label="Tambah Anggota Pertama" class="q-mt-sm" @click="openNewAnggotaDialog" /></div><div v-else-if="$q.screen.lt.md" class="q-gutter-sm"><div v-for="m in anggotaList" :key="m.id || m._row_num" class="ipl-mobile-card"><div class="row items-start justify-between no-wrap q-mb-xs"><div class="col q-pr-sm"><div class="text-body2 text-weight-bold text-grey-9">{{ m.nama_lengkap }}</div><div class="row items-center q-gutter-xs q-mt-xs"><q-badge color="teal-8">{{ m.hubungan_keluarga || 'Anggota' }}</q-badge><q-badge outline color="blue-grey-7">{{ m.jenis_kelamin === 'P' ? 'Perempuan' : 'Laki-laki' }}</q-badge></div></div><div class="row no-wrap q-gutter-xs"><q-btn outline dense round size="sm" color="teal-8" icon="edit" @click="openEditAnggotaDialog(m)"><q-tooltip>Edit Anggota</q-tooltip></q-btn><q-btn
outline dense round size="sm" color="negative" icon="delete"
:loading="deletingAnggotaKey === (m.id || m._row_num)"
@click="confirmDeleteAnggota(m)"
><q-tooltip>Hapus Anggota</q-tooltip></q-btn></div></div><div class="text-caption text-grey-7 q-mt-xs"><div v-if="m.nik">NIK: <span class="mono-num">{{ m.nik }}</span></div><div v-if="m.tempat_lahir || m.tanggal_lahir">
TTL: {{ [m.tempat_lahir, m.tanggal_lahir ? formatDateID(m.tanggal_lahir) : ''].filter(Boolean).join(', ') }}
</div><div v-if="m.pekerjaan || m.agama || m.status_perkawinan">
{{ [m.pekerjaan, m.agama, m.status_perkawinan].filter(Boolean).join(' · ') }}
</div><div v-if="m.no_hp">HP: {{ m.no_hp }}</div></div></div></div><q-table
v-else
flat
bordered
wrap-cells
:rows="anggotaList"
:columns="anggotaColumns"
:row-key="r => r.id || r._row_num"
hide-pagination
:pagination="{ rowsPerPage: 0 }"
><template #body-cell-nama_lengkap="props"><q-td :props="props"><div class="text-weight-bold text-grey-9">{{ props.row.nama_lengkap }}</div><div class="text-caption text-grey-6 mono-num" v-if="props.row.nik">NIK: {{ props.row.nik }}</div></q-td></template><template #body-cell-hubungan_keluarga="props"><q-td :props="props"><q-badge :color="props.row.hubungan_keluarga === 'Kepala Keluarga' ? 'teal-9' : 'teal-6'">
{{ props.row.hubungan_keluarga || 'Anggota' }}
</q-badge></q-td></template><template #body-cell-ttl="props"><q-td :props="props">
{{ [props.row.tempat_lahir, props.row.tanggal_lahir ? formatDateID(props.row.tanggal_lahir) : ''].filter(Boolean).join(', ') || '-' }}
</q-td></template><template #body-cell-info="props"><q-td :props="props"><div>{{ props.row.pekerjaan || '-' }}</div><div class="text-caption text-grey-6">
{{ [props.row.agama, props.row.status_perkawinan, props.row.no_hp].filter(Boolean).join(' · ') || '-' }}
</div></q-td></template><template #body-cell-actions="props"><q-td :props="props" class="q-gutter-xs no-wrap-cell"><q-btn
outline
dense
no-caps
size="sm"
color="teal-8"
icon="edit"
label="Edit"
@click="openEditAnggotaDialog(props.row)"
/><q-btn
outline
dense
no-caps
size="sm"
color="negative"
icon="delete"
label="Hapus"
:loading="deletingAnggotaKey === (props.row.id || props.row._row_num)"
@click="confirmDeleteAnggota(props.row)"
/></q-td></template></q-table></div></template></q-form><q-dialog v-model="anggotaDialog" persistent><q-card style="width: 620px; max-width: 96vw;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div><div class="text-subtitle1 text-weight-bold">
{{ wargaForm.id || wargaForm._row_num ? 'Edit Anggota Keluarga' : 'Tambah Anggota Keluarga Baru' }}
</div><div class="text-caption text-teal-1">Data otomatis tersimpan ke database Google Sheets (Data Warga)</div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section><q-form @submit.prevent="submitAnggota" class="q-gutter-sm"><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><q-input v-model="wargaForm.nama_lengkap" outlined dense label="Nama Lengkap (Sesuai KTP) *" :rules="[v=>!!(v && v.trim())||'Nama lengkap wajib diisi']" /></div><div class="col-12 col-sm-6"><q-input v-model="wargaForm.nik" outlined dense label="NIK (16 digit)" /></div><div class="col-12 col-sm-4"><q-select
v-model="wargaForm.jenis_kelamin"
:options="[{label:'Laki-laki', value:'L'}, {label:'Perempuan', value:'P'}]"
emit-value map-options
outlined dense label="Jenis Kelamin"
/></div><div class="col-12 col-sm-4"><q-input v-model="wargaForm.tempat_lahir" outlined dense label="Tempat Lahir" /></div><div class="col-12 col-sm-4"><q-input v-model="wargaForm.tanggal_lahir" type="date" outlined dense label="Tanggal Lahir" /></div><div class="col-12 col-sm-4"><q-select
v-model="wargaForm.hubungan_keluarga"
:options="['Kepala Keluarga', 'Istri', 'Suami', 'Anak', 'Orang Tua', 'Menantu', 'Cucu', 'Famili Lain', 'Anggota']"
outlined dense label="Hubungan Keluarga"
/></div><div class="col-12 col-sm-4"><q-select v-model="wargaForm.agama" :options="['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu']" outlined dense label="Agama" /></div><div class="col-12 col-sm-4"><q-select v-model="wargaForm.status_perkawinan" :options="['Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati']" outlined dense label="Status Perkawinan" /></div><div class="col-12 col-sm-6"><q-input v-model="wargaForm.pekerjaan" outlined dense label="Pekerjaan" /></div><div class="col-12 col-sm-6"><q-input v-model="wargaForm.no_hp" outlined dense label="No. HP Pribadi" placeholder="0812xxxxxxxx" /></div></div><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat label="Batal" v-close-popup :disable="savingAnggota" /><q-btn type="submit" unelevated color="teal-8" icon="save" :label="wargaForm.id || wargaForm._row_num ? 'Simpan Perubahan' : 'Simpan Anggota Baru'" :loading="savingAnggota" /></div></q-form></q-card-section></q-card></q-dialog></q-tab-panel><q-tab-panel name="password" class="q-pa-md"><div style="max-width: 480px;"><q-banner rounded class="bg-amber-1 text-amber-10 q-mb-md"><template #avatar><q-icon name="shield" color="amber-9" /></template><div class="text-caption">
Demi keamanan akun, gunakan password minimal <strong>6 karakter</strong> dan segera ganti password awal Anda dengan password pribadi.
</div></q-banner><q-form @submit.prevent="submitPassword" class="q-gutter-sm"><q-input
v-model="pwdForm.current_password"
:type="showCur ? 'text' : 'password'"
outlined dense
autocomplete="current-password"
label="Password Lama *"
:rules="[v=>!!v||'Masukkan password lama Anda']"
><template #prepend><q-icon name="lock_outline" color="teal-8" /></template><template #append><q-icon :name="showCur ? 'visibility_off' : 'visibility'" class="cursor-pointer" @click="showCur = !showCur" /></template></q-input><q-input
v-model="pwdForm.new_password"
:type="showNew ? 'text' : 'password'"
outlined dense
autocomplete="new-password"
:label="isPetugas ? 'PIN Baru (minimal 6 digit acak) *' : 'Password Baru (minimal 8 karakter) *'"
:rules="[v=>!!v||'Wajib diisi', v=>(v && v.length >= (isPetugas ? 6 : 8))||(isPetugas ? 'Minimal 6 karakter' : 'Minimal 8 karakter')]"
><template #prepend><q-icon name="vpn_key" color="teal-8" /></template><template #append><q-icon :name="showNew ? 'visibility_off' : 'visibility'" class="cursor-pointer" @click="showNew = !showNew" /></template></q-input><q-input
v-model="pwdForm.confirm_password"
:type="showConf ? 'text' : 'password'"
outlined dense
autocomplete="new-password"
label="Konfirmasi Password Baru *"
:rules="[v=>!!v||'Wajib diisi', v=>v===pwdForm.new_password||'Konfirmasi password tidak cocok']"
><template #prepend><q-icon name="check_circle_outline" color="teal-8" /></template><template #append><q-icon :name="showConf ? 'visibility_off' : 'visibility'" class="cursor-pointer" @click="showConf = !showConf" /></template></q-input><div class="row justify-end q-mt-md"><q-btn type="submit" unelevated color="teal-8" icon="lock_reset" label="Perbarui Password" :loading="savingPwd" /></div></q-form></div></q-tab-panel></q-tab-panels></q-card></div>
`,
setup(props, { emit }) {
const { ref, reactive, computed, onMounted } = Vue;
const $q = Quasar.useQuasar();
const tab = ref(props.initialTab === 'password' ? 'password' : 'data');
const loading = ref(false);
const savingProfile = ref(false);
const savingFoto = ref(false);
const savingPwd = ref(false);
const showCur = ref(false);
const showNew = ref(false);
const showConf = ref(false);
const fotoInputRef = ref(null);
const pendingFotoPayload = ref(null);
const fotoPreviewDataUrl = ref('');
const avatarLoadError = ref(false);
const fotoPreviewDialog = ref(false);
const profileUser = ref(Object.assign({}, props.user));
const keluarga = ref(null);
const anggotaList = ref([]);
const anggotaDialog = ref(false);
const savingAnggota = ref(false);
const deletingAnggotaKey = ref('');
const anggotaColumns = [
{ name: 'nama_lengkap', label: 'Nama Lengkap & NIK', field: 'nama_lengkap', align: 'left', sortable: true },
{ name: 'hubungan_keluarga', label: 'Hubungan', field: 'hubungan_keluarga', align: 'center', sortable: true },
{ name: 'jenis_kelamin', label: 'L/P', field: 'jenis_kelamin', align: 'center', format: v => v === 'P' ? 'P' : 'L' },
{ name: 'ttl', label: 'Tempat, Tgl Lahir', field: 'tanggal_lahir', align: 'left' },
{ name: 'info', label: 'Pekerjaan & Kontak', field: 'pekerjaan', align: 'left' },
{ name: 'actions', label: 'Aksi', field: 'id', align: 'right' }
];
const accountForm = reactive({ nama_akun: props.user.nama || '' });
const kkForm = reactive({
no_kk: '', kepala_keluarga: '', no_hp: '', email: '', alamat: '', status_hunian: 'Tetap',
foto_kk_url: '', foto_kk_id: '', foto_ktp_url: '', foto_ktp_id: '',
jumlah_kendaraan: '', kontak_darurat: '', catatan_keluarga: ''
});
const kartuWargaDialog = ref(false);
const kartuIncludeRtTtd = ref(true);
const isKartuWargaReady = computed(() => SiwargaAPI.isKeluargaLengkapForKartu(keluarga.value));
const kartuWargaPreviewHtml = computed(() => {
if (!keluarga.value) return '';
return SiwargaAPI.buildKartuWargaHtml(keluarga.value, anggotaList.value, props.settings, {
includeRtTtd: kartuIncludeRtTtd.value
});
});
function openMyKartuWarga() {
if (!isKartuWargaReady.value) return;
kartuWargaDialog.value = true;
}
function printMyKartuWarga() {
if (!isKartuWargaReady.value || !keluarga.value) return;
const ok = SiwargaAPI.openPrintKartuWarga(keluarga.value, anggotaList.value, props.settings, {
includeRtTtd: kartuIncludeRtTtd.value
});
if (!ok) {
$q.notify({ type: 'warning', message: 'Pop-up diblokir browser. Izinkan pop-up untuk mencetak / menyimpan PDF Kartu Warga.' });
}
}
const kkCameraRef = ref(null);
const kkFileRef = ref(null);
const ktpCameraRef = ref(null);
const ktpFileRef = ref(null);
const pendingKkPayload = ref(null);
const pendingKtpPayload = ref(null);
const kkSizeInfo = ref('');
const ktpSizeInfo = ref('');
const compressingDoc = ref('');
const docPreviewDialog = ref(false);
const docPreviewTitle = ref('');
const docPreviewUrl = ref('');
const docPreviewOriginalUrl = ref('');
function formatKb(bytes) {
if (!bytes) return '';
if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(2) + ' MB';
return Math.max(1, Math.round(bytes / 1024)) + ' KB';
}
function resolveDocPreviewUrl(url, fileId) {
const s = String(url || '').trim();
if (!s) return '';
if (s.startsWith('data:') || s.indexOf('drive.google.com/thumbnail') !== -1) return s;
if (s.indexOf('/preview') !== -1) return s;
const fid = String(fileId || '').trim();
if (fid) return 'https://drive.google.com/thumbnail?id=' + fid + '&sz=w1200';
return s;
}
const kkPrivateDataUrl = ref('');
const ktpPrivateDataUrl = ref('');
const kkPreviewSrc = computed(() => {
if (pendingKkPayload.value && pendingKkPayload.value.base64Data) return pendingKkPayload.value.base64Data;
if (kkPrivateDataUrl.value) return kkPrivateDataUrl.value;
return resolveDocPreviewUrl(kkForm.foto_kk_url, kkForm.foto_kk_id);
});
const ktpPreviewSrc = computed(() => {
if (pendingKtpPayload.value && pendingKtpPayload.value.base64Data) return pendingKtpPayload.value.base64Data;
if (ktpPrivateDataUrl.value) return ktpPrivateDataUrl.value;
return resolveDocPreviewUrl(kkForm.foto_ktp_url, kkForm.foto_ktp_id);
});
async function hydratePrivateDocs() {
kkPrivateDataUrl.value = '';
ktpPrivateDataUrl.value = '';
if (kkForm.foto_kk_url && !String(kkForm.foto_kk_url).startsWith('data:')) {
try {
const r = await SiwargaAPI.fetchPrivateDriveFile(kkForm.foto_kk_id, kkForm.foto_kk_url);
if (r && r.dataUrl) kkPrivateDataUrl.value = r.dataUrl;
} catch (e) {}
}
if (kkForm.foto_ktp_url && !String(kkForm.foto_ktp_url).startsWith('data:')) {
try {
const r = await SiwargaAPI.fetchPrivateDriveFile(kkForm.foto_ktp_id, kkForm.foto_ktp_url);
if (r && r.dataUrl) ktpPrivateDataUrl.value = r.dataUrl;
} catch (e) {}
}
}
async function openSecureDoc(kind) {
try {
const fid = kind === 'kk' ? kkForm.foto_kk_id : kkForm.foto_ktp_id;
const url = kind === 'kk' ? kkForm.foto_kk_url : kkForm.foto_ktp_url;
const title = kind === 'kk' ? 'Kartu Keluarga (KK)' : 'KTP Kepala Keluarga';
await SiwargaAPI.openPrivateDriveFile(fid, url, title);
} catch (err) {
$q.notify({ type: 'negative', message: err.message || 'Gagal membuka dokumen.' });
}
}
const hasKkDoc = computed(() => Boolean((pendingKkPayload.value && pendingKkPayload.value.base64Data) || String(kkForm.foto_kk_url || '').trim()));
const hasKtpDoc = computed(() => Boolean((pendingKtpPayload.value && pendingKtpPayload.value.base64Data) || String(kkForm.foto_ktp_url || '').trim()));
function isDocImage(kind) {
const pend = kind === 'kk' ? pendingKkPayload.value : pendingKtpPayload.value;
if (pend) return String(pend.mimeType || '').toLowerCase().startsWith('image/');
const url = String(kind === 'kk' ? kkForm.foto_kk_url : kkForm.foto_ktp_url || '').toLowerCase();
if (!url) return false;
if (url.startsWith('data:application/pdf') || url.indexOf('/preview') !== -1 || /\.pdf(\?|$)/i.test(url)) return false;
return true;
}
const missingRequiredFields = computed(() => {
if (!keluarga.value) return [];
const miss = [];
const hpDigits = String(kkForm.no_hp || '').replace(/[^0-9]/g, '');
const em = String(kkForm.email || '').trim();
if (!hpDigits || hpDigits.length < 8) miss.push('Nomor HP / WhatsApp');
if (!em || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)) miss.push('Email');
return miss;
});
const missingOptionalDocs = computed(() => {
if (!keluarga.value) return [];
const miss = [];
if (!hasKkDoc.value) miss.push('Kartu Keluarga (KK)');
if (!hasKtpDoc.value) miss.push('KTP');
return miss;
});
function triggerDocPick(kind, useCamera) {
const refEl = kind === 'kk'
? (useCamera ? kkCameraRef.value : kkFileRef.value)
: (useCamera ? ktpCameraRef.value : ktpFileRef.value);
if (refEl) {
refEl.value = '';
refEl.click();
}
}
async function onPickDocFile(kind, evt) {
const files = evt && evt.target && evt.target.files;
const file = files && files[0];
if (!file) return;
compressingDoc.value = kind;
try {
const prepared = await SiwargaAPI.readFileAsPayload(file, { maxBytes: 950 * 1024, maxDim: 1600 });
const info = prepared.compressed
? ('Terkompres: ' + formatKb(prepared.originalSize) + ' → ' + formatKb(prepared.finalSize) + ' (siap simpan)')
: ('Ukuran file: ' + formatKb(prepared.finalSize || file.size) + ' (siap simpan)');
if (kind === 'kk') {
pendingKkPayload.value = prepared;
kkSizeInfo.value = info;
} else {
pendingKtpPayload.value = prepared;
ktpSizeInfo.value = info;
}
$q.notify({ type: 'positive', message: (kind === 'kk' ? 'File Kartu Keluarga' : 'File KTP') + ' siap disimpan. Klik "Simpan Perubahan Akun & KK".' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message || 'Gagal memproses file dokumen.' });
} finally {
compressingDoc.value = '';
}
}
function clearPendingDoc(kind) {
if (kind === 'kk') {
pendingKkPayload.value = null;
kkSizeInfo.value = '';
} else {
pendingKtpPayload.value = null;
ktpSizeInfo.value = '';
}
}
function openDocPreview(title, previewUrl, originalUrl) {
docPreviewTitle.value = title;
docPreviewUrl.value = previewUrl;
docPreviewOriginalUrl.value = originalUrl || '';
docPreviewDialog.value = true;
}
const wargaForm = reactive({
id: '', _row_num: 0, nik: '', nama_lengkap: '', jenis_kelamin: 'L', tempat_lahir: '', tanggal_lahir: '',
hubungan_keluarga: 'Anggota', agama: 'Islam', status_perkawinan: 'Belum Kawin', pekerjaan: '', no_hp: ''
});
const pwdForm = reactive({ current_password: '', new_password: '', confirm_password: '' });
const avatarSrc = computed(() => fotoPreviewDataUrl.value || (profileUser.value && profileUser.value.foto_url) || '');
const initials = computed(() => {
const n = (profileUser.value && profileUser.value.nama) || 'U';
return n.split(' ').slice(0, 2).map(s => s[0] || '').join('').toUpperCase();
});
function triggerPickFoto() {
if (fotoInputRef.value) {
fotoInputRef.value.value = '';
fotoInputRef.value.click();
}
}
function onAvatarClick() {
if (avatarSrc.value && !avatarLoadError.value) {
fotoPreviewDialog.value = true;
} else {
triggerPickFoto();
}
}
function resizeProfileImage(file) {
return new Promise((resolve, reject) => {
if (!file) return resolve(null);
if (!file.type || !file.type.startsWith('image/')) {
return reject(new Error('File foto profil harus berupa gambar (JPG, PNG, atau WEBP).'));
}
if (file.size > 10 * 1024 * 1024) {
return reject(new Error('Ukuran file terlalu besar (maksimal 10 MB).'));
}
const reader = new FileReader();
reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
reader.onload = () => {
const dataUrl = reader.result;
const img = new Image();
img.onerror = () => {
if (file.size > 5 * 1024 * 1024) {
return reject(new Error('Ukuran file maksimal 5 MB.'));
}
resolve({
fileName: file.name || 'foto_profil.jpg',
mimeType: file.type || 'image/jpeg',
base64Data: dataUrl
});
};
img.onload = () => {
try {
const maxDim = 600;
let w = img.naturalWidth || img.width;
let h = img.naturalHeight || img.height;
if (w > maxDim || h > maxDim) {
if (w >= h) {
h = Math.round((h * maxDim) / w);
w = maxDim;
} else {
w = Math.round((w * maxDim) / h);
h = maxDim;
}
}
const canvas = document.createElement('canvas');
canvas.width = w;
canvas.height = h;
const ctx = canvas.getContext('2d');
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, w, h);
ctx.drawImage(img, 0, 0, w, h);
const outUrl = canvas.toDataURL('image/jpeg', 0.86);
const baseName = (file.name || 'foto_profil').replace(/\.[^.]+$/, '');
resolve({
fileName: baseName + '.jpg',
mimeType: 'image/jpeg',
base64Data: outUrl
});
} catch (e) {
resolve({
fileName: file.name || 'foto_profil.jpg',
mimeType: file.type || 'image/jpeg',
base64Data: dataUrl
});
}
};
img.src = dataUrl;
};
reader.readAsDataURL(file);
});
}
async function onPickFotoNative(evt) {
const files = evt && evt.target && evt.target.files;
const file = files && files[0];
if (!file) return;
try {
const prepared = await resizeProfileImage(file);
if (prepared && prepared.base64Data) {
pendingFotoPayload.value = prepared;
fotoPreviewDataUrl.value = prepared.base64Data;
avatarLoadError.value = false;
}
} catch (err) {
$q.notify({ type: 'negative', message: err.message || 'Gagal memproses foto profil.' });
}
}
function cancelPendingFoto() {
pendingFotoPayload.value = null;
fotoPreviewDataUrl.value = '';
avatarLoadError.value = false;
if (fotoInputRef.value) fotoInputRef.value.value = '';
}
async function saveFotoOnly() {
if (!pendingFotoPayload.value) return;
savingFoto.value = true;
try {
const res = await SiwargaAPI.call('updateMyProfile', {
nama_akun: accountForm.nama_akun || profileUser.value.nama || props.user.nama,
fotoFilePayload: pendingFotoPayload.value
});
pendingFotoPayload.value = null;
fotoPreviewDataUrl.value = '';
avatarLoadError.value = false;
applyProfileResponse(res);
emit('user-updated', res.user);
$q.notify({ type: 'positive', message: 'Foto profil berhasil diperbarui!' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
savingFoto.value = false;
}
}
function confirmRemoveFoto() {
$q.dialog({
title: 'Hapus Foto Profil',
message: 'Apakah Anda yakin ingin menghapus foto profil saat ini dan kembali ke inisial nama?',
cancel: { label: 'Batal', flat: true, color: 'grey-8' },
ok: { label: 'Ya, Hapus', color: 'negative', unelevated: true },
persistent: true
}).onOk(async () => {
savingFoto.value = true;
try {
const res = await SiwargaAPI.call('updateMyProfile', {
nama_akun: accountForm.nama_akun || profileUser.value.nama || props.user.nama,
hapus_foto: true
});
pendingFotoPayload.value = null;
fotoPreviewDataUrl.value = '';
avatarLoadError.value = false;
applyProfileResponse(res);
emit('user-updated', res.user);
$q.notify({ type: 'info', message: 'Foto profil berhasil dihapus.' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
savingFoto.value = false;
}
});
}
function applyProfileResponse(res) {
if (!res) return;
profileUser.value = res.user || props.user;
avatarLoadError.value = false;
accountForm.nama_akun = profileUser.value.nama || '';
keluarga.value = res.keluarga || null;
anggotaList.value = res.anggota || [];
if (keluarga.value) {
Object.assign(kkForm, {
no_kk: keluarga.value.no_kk || '',
kepala_keluarga: keluarga.value.kepala_keluarga || '',
no_hp: keluarga.value.no_hp || '',
email: keluarga.value.email || '',
alamat: keluarga.value.alamat || '',
status_hunian: keluarga.value.status_hunian === 'Kontrak' ? 'Kontrak' : 'Tetap',
foto_kk_url: keluarga.value.foto_kk_url || '',
foto_kk_id: keluarga.value.foto_kk_id || '',
foto_ktp_url: keluarga.value.foto_ktp_url || '',
foto_ktp_id: keluarga.value.foto_ktp_id || '',
jumlah_kendaraan: keluarga.value.jumlah_kendaraan || '',
kontak_darurat: keluarga.value.kontak_darurat || '',
catatan_keluarga: keluarga.value.catatan_keluarga || ''
});
hydratePrivateDocs();
}
}
function openNewAnggotaDialog() {
Object.assign(wargaForm, {
id: '', _row_num: 0, nik: '', nama_lengkap: '', jenis_kelamin: 'L', tempat_lahir: '', tanggal_lahir: '',
hubungan_keluarga: anggotaList.value.length ? 'Anggota' : 'Kepala Keluarga',
agama: 'Islam', status_perkawinan: 'Belum Kawin', pekerjaan: '', no_hp: ''
});
anggotaDialog.value = true;
}
function openEditAnggotaDialog(member) {
if (!member) return;
Object.assign(wargaForm, {
id: member.id || '',
_row_num: Number(member._row_num || 0),
nik: member.nik || '',
nama_lengkap: member.nama_lengkap || '',
jenis_kelamin: member.jenis_kelamin || 'L',
tempat_lahir: member.tempat_lahir || '',
tanggal_lahir: member.tanggal_lahir ? String(member.tanggal_lahir).substring(0, 10) : '',
hubungan_keluarga: member.hubungan_keluarga || 'Anggota',
agama: member.agama || 'Islam',
status_perkawinan: member.status_perkawinan || 'Belum Kawin',
pekerjaan: member.pekerjaan || '',
no_hp: member.no_hp || ''
});
anggotaDialog.value = true;
}
async function submitAnggota() {
if (!wargaForm.nama_lengkap || !String(wargaForm.nama_lengkap).trim()) {
$q.notify({ type: 'warning', message: 'Nama lengkap anggota keluarga wajib diisi.' });
return;
}
savingAnggota.value = true;
const isEdit = Boolean(wargaForm.id || wargaForm._row_num);
try {
const res = await SiwargaAPI.call('saveMyAnggota', Object.assign({}, wargaForm));
applyProfileResponse(res);
anggotaDialog.value = false;
$q.notify({
type: 'positive',
message: isEdit
? 'Data anggota keluarga berhasil diperbarui di database!'
: 'Anggota keluarga baru berhasil ditambahkan ke database!'
});
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
savingAnggota.value = false;
}
}
function confirmDeleteAnggota(member) {
if (!member) return;
$q.dialog({
title: 'Hapus Anggota Keluarga',
message: 'Yakin ingin menghapus "' + (member.nama_lengkap || '-') + '" (' + (member.hubungan_keluarga || 'Anggota') + ') dari daftar anggota keluarga di database?',
cancel: { label: 'Batal', flat: true, color: 'grey-8' },
ok: { label: 'Ya, Hapus', color: 'negative', unelevated: true },
persistent: true
}).onOk(async () => {
const key = member.id || member._row_num;
deletingAnggotaKey.value = key;
try {
const res = await SiwargaAPI.call('deleteMyAnggota', {
id: member.id || '',
row_num: Number(member._row_num || 0)
});
applyProfileResponse(res);
$q.notify({ type: 'positive', message: 'Anggota keluarga berhasil dihapus dari database.' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
deletingAnggotaKey.value = '';
}
});
}
async function loadProfile() {
loading.value = true;
try {
const res = await SiwargaAPI.call('getMyProfile');
applyProfileResponse(res);
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
loading.value = false;
}
}
async function submitProfile() {
if (keluarga.value && missingRequiredFields.value.length > 0) {
$q.notify({
type: 'negative',
timeout: 5000,
message: 'Data tidak dapat disimpan. Harap lengkapi kolom wajib: ' + missingRequiredFields.value.join(', ') + '.'
});
return;
}
savingProfile.value = true;
try {
const payload = {
nama_akun: accountForm.nama_akun,
keluarga: keluarga.value ? Object.assign({}, kkForm) : null
};
if (pendingFotoPayload.value) {
payload.fotoFilePayload = pendingFotoPayload.value;
}
if (pendingKkPayload.value) {
payload.kkFilePayload = pendingKkPayload.value;
}
if (pendingKtpPayload.value) {
payload.ktpFilePayload = pendingKtpPayload.value;
}
const res = await SiwargaAPI.call('updateMyProfile', payload);
pendingFotoPayload.value = null;
fotoPreviewDataUrl.value = '';
avatarLoadError.value = false;
pendingKkPayload.value = null;
pendingKtpPayload.value = null;
kkSizeInfo.value = '';
ktpSizeInfo.value = '';
applyProfileResponse(res);
emit('user-updated', res.user);
const stillMissingDocs = missingOptionalDocs.value.slice();
if (stillMissingDocs.length > 0) {
$q.notify({ type: 'positive', message: 'Data profil (Email & No. HP) berhasil disimpan!' });
$q.notify({
type: 'warning',
timeout: 7000,
icon: 'assignment_late',
message: 'Pengingat: Dokumen ' + stillMissingDocs.join(' dan ') + ' Anda masih kosong. Silakan unggah kapan saja di menu Profil.'
});
} else {
$q.notify({ type: 'positive', message: 'Informasi akun, Kartu Keluarga & dokumen KK/KTP berhasil disimpan!' });
}
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
savingProfile.value = false;
}
}
async function submitPassword() {
savingPwd.value = true;
try {
const res = await SiwargaAPI.call('changeMyPassword', Object.assign({}, pwdForm));
pwdForm.current_password = '';
pwdForm.new_password = '';
pwdForm.confirm_password = '';
const requireRelogin = res ? (res.require_relogin !== false) : true;
emit('password-changed', {
must_change_password: Boolean(res && res.must_change_password),
require_relogin: requireRelogin,
username: (profileUser.value && profileUser.value.username) || (props.user && props.user.username) || '',
message: (res && res.message) || 'Password berhasil diperbarui!'
});
if (!requireRelogin) {
$q.notify({ type: 'positive', message: (res && res.message) || 'Password berhasil diperbarui!' });
}
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
savingPwd.value = false;
}
}
const roleMeta = computed(() => SiwargaAPI.getRoleMeta(profileUser.value.role || (props.user && props.user.role) || 'warga', props.settings));
const isPetugas = computed(() => {
const r = String((profileUser.value && profileUser.value.role) || (props.user && props.user.role) || '').trim().toLowerCase();
return r === 'security' || r === 'kebersihan';
});
const emailNotifIplEnabled = computed(() => SiwargaAPI.isFeatureEnabled('email_notif_ipl', props.settings));
function isValidEmail(v) {
return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(v || '').trim());
}
onMounted(loadProfile);
return {
tab, loading, savingProfile, savingFoto, savingAnggota, deletingAnggotaKey, savingPwd, showCur, showNew, showConf,
fotoInputRef, pendingFotoPayload, fotoPreviewDataUrl, avatarLoadError, fotoPreviewDialog, avatarSrc,
kkCameraRef, kkFileRef, ktpCameraRef, ktpFileRef, pendingKkPayload, pendingKtpPayload, kkSizeInfo, ktpSizeInfo, compressingDoc,
kkPreviewSrc, ktpPreviewSrc, hasKkDoc, hasKtpDoc, missingRequiredFields, missingOptionalDocs, isValidEmail,
docPreviewDialog, docPreviewTitle, docPreviewUrl, docPreviewOriginalUrl,
kartuWargaDialog, kartuIncludeRtTtd, isKartuWargaReady, kartuWargaPreviewHtml, openMyKartuWarga, printMyKartuWarga,
profileUser, keluarga, anggotaList, anggotaDialog, anggotaColumns,
accountForm, kkForm, wargaForm, pwdForm, initials, roleMeta, isPetugas, emailNotifIplEnabled,
isDocImage, triggerDocPick, onPickDocFile, clearPendingDoc, openDocPreview, openSecureDoc,
triggerPickFoto, onAvatarClick, onPickFotoNative, cancelPendingFoto, saveFotoOnly, confirmRemoveFoto,
openNewAnggotaDialog, openEditAnggotaDialog, submitAnggota, confirmDeleteAnggota, submitProfile, submitPassword,
formatRupiah: SiwargaAPI.formatRupiah, formatDateID: SiwargaAPI.formatDateID
};
}
};