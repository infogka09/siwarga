window.CompPresensi = {
props: ['user', 'settings'],
emits: ['navigate'],
template: `
<div><div class="row items-center justify-between q-mb-md q-col-gutter-sm no-print"><div class="col-12 col-md"><div class="text-subtitle1 text-sm-h6 text-weight-bold text-grey-9 row items-center q-gutter-xs"><q-icon name="badge" color="teal-8" size="26px" /><span>{{ isPetugas ? 'Presensi Harian Petugas' : 'Presensi Security & Petugas Kebersihan' }}</span></div><div class="text-caption text-grey-6">
{{ isPetugas
? (gpsConfig.enabled
? ('Ambil foto selfie langsung dari kamera di area ' + (gpsConfig.label || 'Perumahan GKA') + ' untuk mencatat kehadiran.')
: 'Ambil foto selfie langsung dari kamera untuk mencatat kehadiran (waktu resmi WIB).')
: (gpsConfig.enabled
? 'Pemantauan kehadiran harian Security & Petugas Kebersihan dengan verifikasi foto selfie (< 1 MB) & validasi lokasi GPS radius GKA.'
: 'Pemantauan kehadiran harian Security & Petugas Kebersihan dengan verifikasi foto selfie (< 1 MB) & waktu server WIB.') }}
</div></div><div class="col-12 col-md-auto row q-col-gutter-xs items-center"><div v-if="canManageRoster" class="col-6 col-sm-auto"><q-btn
outline no-caps color="teal-9" icon="groups"
:label="'Daftar Petugas (' + petugasList.length + ')'"
padding="7px 14px" class="full-width bg-white"
@click="openRosterDialog"
/></div><div v-if="canManageConfig" class="col-6 col-sm-auto"><q-btn
outline no-caps
:color="gpsConfig.enabled ? 'teal-9' : 'grey-7'"
:icon="gpsConfig.enabled ? 'my_location' : 'location_off'"
:label="'Atur GPS: ' + (gpsConfig.enabled ? 'ON' : 'OFF')"
padding="7px 14px" class="full-width bg-white"
@click="openGpsConfigDialog"
/></div><div v-if="!isPetugas && canSubmit" class="col-6 col-sm-auto"><q-btn
unelevated no-caps color="indigo-8" icon="photo_camera_front"
:label="showTestPunch ? 'Tutup Simulasi' : 'Simulasi Absen'"
padding="7px 14px" class="full-width"
@click="showTestPunch = !showTestPunch"
/></div><div v-if="!isPetugas && filteredList.length" class="col-6 col-sm-auto"><q-btn
outline no-caps color="green-9" icon="table_view" label="Export Excel"
padding="7px 14px" class="full-width bg-white"
:loading="exportingExcel"
@click="exportPresensiExcel"
/></div><div v-if="!isPetugas && filteredList.length" class="col-6 col-sm-auto"><q-btn
outline no-caps color="red-8" icon="picture_as_pdf" label="Export PDF"
padding="7px 14px" class="full-width bg-white"
:loading="exportingPdf"
@click="exportPresensiPdf"
/></div></div></div><q-card v-if="isPetugas || showTestPunch" flat class="surface-card q-mb-md overflow-hidden"><div class="q-pa-md text-white" style="background: linear-gradient(135deg, var(--siwarga-primary, #0f766e) 0%, var(--siwarga-primary-dark, #115e59) 100%);"><div class="row items-center justify-between q-col-gutter-sm"><div class="col-12 col-sm"><div class="row items-center q-gutter-xs"><q-badge color="amber-4" text-color="teal-10" class="text-weight-bold q-px-sm">
{{ useKioskPicker ? 'POS PRESENSI BERSAMA' : unitLabelSelf }}
</q-badge><q-badge v-if="useKioskPicker && activePetugasObj" :color="activePetugasObj.unit_role === 'security' ? 'indigo-3' : 'teal-2'" text-color="grey-10" class="text-weight-bold q-px-sm">
{{ activePetugasObj.unit_label }}
</q-badge><span class="text-caption text-teal-1">{{ user && user.username }}</span></div><div class="text-h6 text-weight-bold q-mt-xs">
{{ useKioskPicker ? (activePetugasObj ? activePetugasObj.nama : 'Silakan Pilih Nama Petugas di Bawah') : ((user && user.nama) || 'Petugas') }}
</div><div class="text-caption text-teal-1">{{ liveDateText }}</div></div><div class="col-12 col-sm-auto text-left text-sm-right"><div class="text-h4 text-weight-bolder mono-num" style="letter-spacing: 1px;">{{ liveClockText }}</div><div class="text-caption text-teal-2">Waktu resmi dicatat server (WIB)</div></div></div></div><q-card-section :class="$q.screen.lt.sm ? 'q-pa-md' : 'q-pa-lg'"><div
v-if="gpsConfig.enabled"
class="q-pa-sm q-px-md rounded-borders q-mb-md row items-center justify-between q-col-gutter-sm"
:style="gpsStatusBannerStyle"
><div class="col-12 col-sm row no-wrap items-center q-gutter-sm"><q-spinner v-if="gpsLoading" color="teal-8" size="22px" /><q-icon v-else :name="gpsStatusIcon" :color="gpsStatusColor" size="24px" /><div><div class="text-subtitle2 text-weight-bold" :class="'text-' + gpsStatusColor">
{{ gpsStatusTitle }}
</div><div class="text-caption text-grey-8">
{{ gpsStatusSubtitle }}
</div></div></div><div class="col-12 col-sm-auto"><q-btn
outline dense no-caps color="teal-9" icon="refresh" label="Cek Ulang GPS"
class="full-width bg-white q-px-sm"
:loading="gpsLoading"
@click="detectGpsLocation"
/></div></div><div
v-else
class="q-pa-xs q-px-md rounded-borders q-mb-md row items-center q-gutter-sm"
style="background: #f8fafc; border: 1px solid #cbd5e1;"
><q-icon name="photo_camera" color="teal-8" size="20px" /><div class="text-caption text-grey-8">
Mode Presensi: <strong>Foto Selfie + Waktu Server WIB</strong> (tanpa pengecekan lokasi GPS).
</div></div><div v-if="useKioskPicker" class="q-mb-md"><div class="row items-center justify-between q-mb-xs"><div class="text-subtitle2 text-weight-bold text-teal-10">
1. Pilih Nama Anda (Security / Kebersihan):
</div><q-badge v-if="activePetugasObj" color="positive" class="q-px-sm">
Terpilih: {{ activePetugasObj.nama }}
</q-badge><q-badge v-else color="amber-8" text-color="white" class="q-px-sm">
Wajib pilih nama dulu
</q-badge></div><div class="row q-col-gutter-sm"><div v-for="pt in petugasList" :key="pt.id" class="col-6 col-sm-4 col-md-3"><div
class="q-pa-sm rounded-borders cursor-pointer full-height transition-generic"
:style="selectedPetugasId === pt.id
? 'background: #ecfdf5; border: 2px solid #0f766e; box-shadow: 0 2px 8px rgba(15,118,110,0.18);'
: 'background: #ffffff; border: 1.5px solid #cbd5e1;'"
@click="selectKioskPetugas(pt)"
><div class="row no-wrap items-center justify-between q-mb-xs"><q-badge
:color="pt.unit_role === 'security' ? 'indigo-8' : 'teal-8'"
style="font-size: 10px;"
>
{{ pt.unit_role === 'security' ? 'Security' : 'Kebersihan' }}
</q-badge><q-icon
v-if="selectedPetugasId === pt.id"
name="check_circle" color="teal-8" size="18px"
/></div><div class="text-subtitle2 text-weight-bold text-grey-9 ellipsis" style="line-height: 1.25;">
{{ pt.nama }}
</div><div class="text-caption q-mt-xs" style="font-size: 11px;"><span v-if="pt.active_masuk" class="text-blue-9 text-weight-bold">
● Sedang Tugas ({{ pt.active_masuk.waktu_wib.substring(0, 5) }})
</span><span v-else-if="pt.today_masuk" class="text-green-9 text-weight-medium">
Masuk {{ pt.today_masuk.waktu_wib.substring(0, 5) }}
</span><span v-else class="text-grey-6">Belum masuk</span><span v-if="!pt.active_masuk && pt.today_pulang" class="text-deep-orange-9 text-weight-medium">
· Pulang {{ pt.today_pulang.waktu_wib.substring(0, 5) }}
</span></div></div></div></div></div><div v-if="!useKioskPicker || activePetugasObj" class="row q-col-gutter-sm q-mb-md"><div class="col-6"><div class="q-pa-sm rounded-borders full-height" :style="effectiveTodayMasuk ? 'background:#f0fdf4; border:1px solid #86efac;' : 'background:#f8fafc; border:1px solid #e2e8f0;'"><div class="text-caption text-grey-7">
Absen Masuk Hari Ini{{ activePetugasObj ? (' · ' + activePetugasObj.nama) : '' }}
</div><div class="text-subtitle1 text-weight-bolder mono-num q-mt-xs" :class="effectiveTodayMasuk ? 'text-green-9' : 'text-grey-5'">
{{ effectiveTodayMasuk ? (effectiveTodayMasuk.waktu_wib.substring(0, 5) + ' WIB') : 'Belum Absen' }}
</div><div v-if="effectiveTodayMasuk" class="text-caption text-green-8">
{{ effectiveTodayMasuk.shift }} · {{ effectiveTodayMasuk.status_lokasi }}
</div></div></div><div class="col-6"><div class="q-pa-sm rounded-borders full-height" :style="effectiveTodayPulang ? 'background:#fff7ed; border:1px solid #fdba74;' : 'background:#f8fafc; border:1px solid #e2e8f0;'"><div class="text-caption text-grey-7">
Absen Pulang Hari Ini{{ activePetugasObj ? (' · ' + activePetugasObj.nama) : '' }}
</div><div class="text-subtitle1 text-weight-bolder mono-num q-mt-xs" :class="effectiveTodayPulang ? 'text-deep-orange-9' : 'text-grey-5'">
{{ effectiveTodayPulang ? (effectiveTodayPulang.waktu_wib.substring(0, 5) + ' WIB') : 'Belum Absen' }}
</div><div v-if="effectiveTodayPulang" class="text-caption text-deep-orange-8">
{{ effectiveTodayPulang.shift }} · {{ effectiveTodayPulang.status_lokasi }}
</div></div></div></div><div class="q-mb-md"><div class="text-subtitle2 text-weight-bold text-grey-9 q-mb-xs">
{{ useKioskPicker ? '2. Pilih Shift & Jam Bertugas:' : 'Pilih Shift & Jam Bertugas:' }}
<span v-if="effectiveActiveMasuk" class="text-caption text-blue-9 text-weight-medium">
(Terkunci sesuai shift saat Absen Masuk)
</span></div><div class="row q-col-gutter-sm"><div
v-for="sh in visibleShiftOptions"
:key="sh.value"
:class="visibleShiftOptions.length === 1 ? 'col-12 col-sm-6' : (visibleShiftOptions.length === 2 ? 'col-6' : 'col-12 col-sm-4')"
><q-btn
:unelevated="selectedShift === sh.value"
:outline="selectedShift !== sh.value"
:disable="Boolean(effectiveActiveMasuk && selectedShift !== sh.value)"
no-caps
:color="selectedShift === sh.value ? 'teal-8' : 'grey-8'"
class="full-width"
style="min-height: 54px; border-radius: 10px;"
@click="selectedShift = sh.value"
><div class="column items-center"><div class="text-weight-bold" style="font-size: 13.5px; line-height: 1.2;">{{ sh.title }}</div><div class="text-caption" :style="selectedShift === sh.value ? 'opacity: 0.92; font-size: 11.5px;' : 'color: #64748b; font-size: 11.5px;'">
{{ sh.jam }}
</div></div></q-btn></div></div></div><div
v-if="effectiveActiveMasuk"
class="q-pa-sm q-px-md rounded-borders q-mb-md row no-wrap items-center q-gutter-sm"
style="background: #eff6ff; border: 1.5px solid #93c5fd;"
><q-icon name="info" color="blue-8" size="24px" class="col-auto" /><div class="col text-caption text-blue-10" style="line-height: 1.4;"><strong>{{ activeTargetNama }} sedang bertugas</strong> — tercatat Masuk pada
<strong>{{ effectiveActiveMasuk.waktu_wib.substring(0, 5) }} WIB</strong><span v-if="effectiveActiveMasuk.tanggal !== todayDateStr"> ({{ formatDateID(effectiveActiveMasuk.tanggal) }})</span>
· <strong>{{ effectiveActiveMasuk.shift }}</strong>.<br/>
Tombol <strong>ABSEN MASUK</strong> dikunci otomatis agar tidak salah pencet. Ketuk tombol <strong>ABSEN PULANG</strong> di bawah untuk mengakhiri shift.
</div></div><div class="text-subtitle2 text-weight-bold text-grey-9 q-mb-xs" v-if="useKioskPicker">
3. Ketuk Tombol Absen &amp; Ambil Foto Selfie:
</div><div class="row q-col-gutter-md"><div class="col-12 col-sm-6"><q-btn
unelevated no-caps
:color="effectiveActiveMasuk ? 'grey-5' : 'positive'"
:icon="effectiveActiveMasuk ? 'check_circle' : 'login'"
:disable="Boolean(effectiveActiveMasuk)"
class="full-width text-weight-bold"
style="min-height: 62px; font-size: 16px; border-radius: 12px;"
@click="openSelfieDialog('Masuk')"
><div class="q-ml-sm text-left"><div>{{ effectiveActiveMasuk ? 'SUDAH ABSEN MASUK' : 'ABSEN MASUK' }}</div><div class="text-caption" style="opacity: 0.92; font-weight: 400;">
{{ effectiveActiveMasuk ? ('Masuk ' + effectiveActiveMasuk.waktu_wib.substring(0, 5) + ' WIB · Silakan Absen Pulang') : 'Ketuk untuk ambil foto selfie' }}
</div></div></q-btn></div><div class="col-12 col-sm-6"><q-btn
unelevated no-caps
:color="(!useKioskPicker || activePetugasObj) && !effectiveActiveMasuk ? 'grey-5' : 'deep-orange-7'"
icon="logout"
:disable="Boolean((!useKioskPicker || activePetugasObj) && !effectiveActiveMasuk)"
class="full-width text-weight-bold"
style="min-height: 62px; font-size: 16px; border-radius: 12px;"
@click="openSelfieDialog('Pulang')"
><div class="q-ml-sm text-left"><div>ABSEN PULANG</div><div class="text-caption" style="opacity: 0.92; font-weight: 400;">
{{ effectiveActiveMasuk ? ('Akhiri ' + effectiveActiveMasuk.shift + ' (ambil selfie)') : ((!useKioskPicker || activePetugasObj) ? 'Belum tercatat Absen Masuk' : 'Pilih nama petugas terlebih dahulu') }}
</div></div></q-btn><div v-if="(!useKioskPicker || activePetugasObj) && !effectiveActiveMasuk" class="text-right q-mt-xs"><q-btn
flat dense no-caps size="xs" color="deep-orange-8"
label="Lupa absen masuk sebelumnya? Tetap Absen Pulang"
@click="openSelfieDialog('Pulang')"
/></div></div></div></q-card-section></q-card><q-card v-if="!isPetugas" flat class="surface-card q-mb-md"><q-card-section :class="$q.screen.lt.sm ? 'q-pa-sm' : 'q-pa-md'"><div class="row items-center justify-between q-mb-sm q-col-gutter-xs"><div class="col"><div class="text-subtitle2 text-weight-bold text-teal-10 row items-center q-gutter-xs"><q-icon name="shield" size="20px" /><span>Status Tugas Petugas Hari Ini ({{ formatDateID(todayDateStr) }})</span></div><div class="text-caption text-grey-7">
Titik Area GPS: <strong>{{ gpsConfig.label }}</strong> · Radius <strong>{{ gpsConfig.radius_m }} m</strong><span v-if="!gpsConfig.enabled" class="text-amber-9"> (Validasi GPS Nonaktif)</span><span v-else-if="gpsConfig.strict" class="text-red-8"> (Mode Ketat: Wajib Dalam Radius)</span></div></div><div class="col-auto"><q-btn flat dense round icon="refresh" color="teal-8" :loading="loading" @click="loadPresensi"><q-tooltip>Muat Ulang Data Presensi</q-tooltip></q-btn></div></div><div v-if="petugasList.length" class="row q-col-gutter-sm"><div v-for="pt in petugasList" :key="pt.id" class="col-12 col-sm-6 col-md-4"><div class="q-pa-sm rounded-borders full-height" style="background: #f8fafc; border: 1px solid #e2e8f0;"><div class="row no-wrap items-center justify-between q-mb-xs"><div class="text-weight-bold text-grey-9 ellipsis">{{ pt.nama }}</div><q-badge :color="pt.role === 'security' ? 'indigo-8' : 'teal-8'" class="q-px-sm">{{ pt.unit_label }}</q-badge></div><div class="row q-col-gutter-xs text-caption"><div class="col-6"><div class="q-pa-xs rounded-borders" :class="pt.today_masuk ? 'bg-green-1 text-green-10' : 'bg-grey-2 text-grey-6'"><div><strong>Masuk:</strong> {{ pt.today_masuk ? (pt.today_masuk.waktu_wib.substring(0, 5) + ' WIB') : 'Belum' }}</div><div v-if="pt.today_masuk" style="font-size: 11px;">
{{ pt.today_masuk.shift }} · {{ pt.today_masuk.status_lokasi }}
</div></div></div><div class="col-6"><div class="q-pa-xs rounded-borders" :class="pt.today_pulang ? 'bg-orange-1 text-deep-orange-10' : 'bg-grey-2 text-grey-6'"><div><strong>Pulang:</strong> {{ pt.today_pulang ? (pt.today_pulang.waktu_wib.substring(0, 5) + ' WIB') : 'Belum' }}</div><div v-if="pt.today_pulang" style="font-size: 11px;">
{{ pt.today_pulang.shift }} · {{ pt.today_pulang.status_lokasi }}
</div></div></div></div></div></div></div><div v-else class="q-pa-md rounded-borders bg-amber-1 text-amber-10 row items-center justify-between q-col-gutter-sm" style="border: 1px solid #fcd34d;"><div class="col-12 col-sm text-caption"><q-icon name="info" size="18px" class="q-mr-xs" />
Belum ada akun petugas terdaftar. Tambahkan akun dengan peran <strong>Security</strong> atau <strong>Petugas Kebersihan</strong> (username singkat misal <code>SEC01</code> / <code>KBR01</code> + PIN 6 digit acak) di menu <strong>Pengaturan &amp; Akun</strong>.
</div><div v-if="canDelete" class="col-12 col-sm-auto"><q-btn unelevated dense no-caps color="teal-8" icon="person_add" label="Kelola Akun Petugas" class="q-px-sm" @click="$emit('navigate', 'settings')" /></div></div></q-card-section></q-card><q-card flat class="surface-card"><q-card-section :class="$q.screen.lt.sm ? 'q-pa-sm' : 'q-pa-md'"><div class="row items-center justify-between q-col-gutter-sm q-mb-sm"><div class="col-12 col-sm-auto"><div class="text-subtitle2 text-weight-bold text-grey-9">
{{ isPetugas ? (useKioskPicker ? 'Riwayat Presensi Pos GKA' : 'Riwayat Presensi Saya') : 'Rekap & Log Presensi Petugas' }}
</div></div><div class="col-12 col-sm-auto row items-center q-gutter-xs no-print"><q-btn-toggle
v-model="rekapViewMode"
dense unelevated no-caps size="sm"
toggle-color="teal-9"
color="grey-2"
text-color="grey-8"
:options="[
{ label: 'Per Hari & Shift', value: 'grouped', icon: 'view_agenda' },
{ label: 'Log Detail', value: 'detail', icon: 'table_rows' }
]"
style="border: 1px solid #cbd5e1;"
/><q-btn
v-if="groupedDailyPresensi.length"
outline dense no-caps size="sm"
color="green-8" icon="content_copy"
label="Salin Teks WA"
class="q-px-sm"
@click="copyRekapWa(null)"
><q-tooltip>Salin seluruh rekap per hari & shift untuk ditempel ke WhatsApp</q-tooltip></q-btn></div></div><div class="row q-col-gutter-sm q-mb-md items-stretch"><div :class="gpsConfig.enabled ? 'col-6 col-sm-3' : 'col-6'"><div class="full-height q-pa-sm rounded-borders bg-grey-1" style="border: 1px solid #e2e8f0;"><div class="text-caption text-grey-7">Total Presensi</div><div class="text-h6 text-weight-bolder text-grey-9 mono-num">{{ summary.total }}</div><div class="text-caption text-grey-6" style="font-size: 11px;">{{ summary.masuk }} Masuk · {{ summary.pulang }} Pulang</div></div></div><div v-if="gpsConfig.enabled" class="col-6 col-sm-3"><div class="full-height q-pa-sm rounded-borders" style="background: #f0fdf4; border: 1px solid #bbf7d0;"><div class="text-caption text-green-9">Dalam Area GKA</div><div class="text-h6 text-weight-bolder text-green-9 mono-num">{{ summary.dalamArea }}</div><div class="text-caption text-green-8" style="font-size: 11px;">Terverifikasi GPS ≤ {{ gpsConfig.radius_m }} m</div></div></div><div v-if="gpsConfig.enabled" class="col-6 col-sm-3"><div class="full-height q-pa-sm rounded-borders" style="background: #fff7ed; border: 1px solid #fed7aa;"><div class="text-caption text-deep-orange-9">Di Luar Area</div><div class="text-h6 text-weight-bolder text-deep-orange-9 mono-num">{{ summary.luarArea }}</div><div class="text-caption text-deep-orange-8" style="font-size: 11px;">Melebihi radius {{ gpsConfig.radius_m }} m</div></div></div><div :class="gpsConfig.enabled ? 'col-6 col-sm-3' : 'col-6'"><div class="full-height q-pa-sm rounded-borders" style="background: #eef2ff; border: 1px solid #c7d2fe;"><div class="text-caption text-indigo-9">Unit Bertugas</div><div class="text-subtitle1 text-weight-bolder text-indigo-9 mono-num q-mt-xs">{{ summary.security }} Sec · {{ summary.kebersihan }} Kbr</div><div class="text-caption text-indigo-8" style="font-size: 11px;">Sesuai filter tampilan</div></div></div></div><div class="row q-col-gutter-sm q-mb-md no-print"><div class="col-6 col-sm-3"><q-input
v-model="filterBulan"
type="month" outlined dense
label="Bulan"
@update:model-value="loadPresensi"
/></div><div v-if="!isPetugas" class="col-6 col-sm-3"><q-select
v-model="filterUnit"
:options="[{ label: 'Semua Unit', value: 'semua' }, { label: 'Security', value: 'security' }, { label: 'Petugas Kebersihan', value: 'kebersihan' }]"
option-value="value" option-label="label"
emit-value map-options outlined dense
label="Unit Petugas"
/></div><div class="col-6 col-sm-2"><q-select
v-model="filterJenis"
:options="['Semua', 'Masuk', 'Pulang']"
outlined dense label="Jenis"
/></div><div :class="isPetugas ? 'col-6 col-sm-7' : 'col-6 col-sm-4'"><q-input v-model="searchText" outlined dense clearable placeholder="Cari nama petugas, shift, catatan..."><template #prepend><q-icon name="search" /></template></q-input></div></div><div v-if="loading" class="text-center q-pa-lg"><q-spinner color="teal-8" size="32px" /><div class="text-caption text-grey-6 q-mt-sm">Memuat riwayat presensi petugas...</div></div><div v-else-if="!filteredList.length" class="text-center q-pa-xl bg-grey-1 rounded-borders text-grey-6" style="border: 1px dashed #cbd5e1;"><q-icon name="fact_check" size="46px" color="grey-4" /><div class="text-subtitle2 text-grey-7 q-mt-sm">Belum ada catatan presensi pada bulan/filter ini.</div></div><div v-else-if="rekapViewMode === 'grouped'"><div
v-if="perPetugasSummary.length"
class="q-mb-md rounded-borders bg-white overflow-hidden"
style="border: 1px solid #cbd5e1;"
><div
class="row no-wrap items-center justify-between q-px-sm q-px-sm-md q-py-sm cursor-pointer"
style="background: #f8fafc; border-bottom: 1px solid #e2e8f0;"
@click="showPetugasRekap = !showPetugasRekap"
><div class="col row items-center q-gutter-xs" style="min-width: 0;"><q-icon name="groups" size="18px" color="teal-9" class="col-auto" /><span class="text-subtitle2 text-weight-bold text-grey-9">Ringkasan Kehadiran Per Petugas</span><q-badge color="teal-9" class="q-px-sm">{{ perPetugasSummary.length }} petugas</q-badge></div><div class="col-auto"><q-btn flat dense round size="sm" color="grey-7" :icon="showPetugasRekap ? 'expand_less' : 'expand_more'" /></div></div><div v-show="showPetugasRekap" :class="$q.screen.lt.md ? 'q-pa-xs' : 'q-pa-sm'" style="overflow-x: auto;"><div v-if="$q.screen.lt.md" class="column q-gutter-y-xs"><div
v-for="p in perPetugasSummary"
:key="p.key"
class="q-pa-sm rounded-borders bg-grey-1"
style="border: 1px solid #e2e8f0;"
><div class="row no-wrap items-center justify-between q-gutter-xs q-mb-xs"><div class="col row items-center q-gutter-xs" style="min-width: 0;"><span class="text-body2 text-weight-bold text-grey-9 ellipsis">{{ p.nama }}</span><q-badge :color="p.unit_role === 'security' ? 'indigo-8' : 'teal-8'" style="font-size: 10px;">{{ p.unit_label }}</q-badge></div><div class="col-auto"><q-badge v-if="p.lupaPulangCount > 0" color="negative" style="font-size: 10px;">{{ p.lupaPulangCount }} belum pulang</q-badge><q-badge v-else-if="p.sedangTugasCount > 0" color="blue-7" style="font-size: 10px;">Sedang bertugas</q-badge><q-badge v-else color="positive" style="font-size: 10px;">Lengkap</q-badge></div></div><div class="row q-col-gutter-xs"><div class="col-6"><div class="q-pa-xs rounded-borders bg-white" style="border: 1px solid #e2e8f0;"><div class="text-caption text-grey-6" style="font-size: 10px; line-height: 1.2;">Hadir</div><div class="text-caption mono-num text-weight-bold text-teal-10" style="line-height: 1.3;">
{{ p.hadir }}x <span class="text-grey-7 text-weight-regular">({{ p.shiftBreakdown }})</span></div></div></div><div class="col-6"><div class="q-pa-xs rounded-borders bg-white" style="border: 1px solid #e2e8f0;"><div class="text-caption text-grey-6" style="font-size: 10px; line-height: 1.2;">Total Jam Kerja</div><div class="text-caption mono-num text-weight-bold text-indigo-10" style="line-height: 1.3;">
{{ p.totalJamLabel }} <span class="text-grey-7 text-weight-regular">· {{ p.pulang }}x plg</span></div></div></div></div><div v-if="p.telatCount > 0" class="q-mt-xs row items-center q-gutter-xs"><q-badge color="negative" style="font-size: 10.5px;">Telat (&gt;15m): {{ p.telatCount }}x</q-badge></div></div></div><table v-else class="full-width" style="border-collapse: collapse; font-size: 12.5px;"><thead><tr style="background: #f1f5f9; color: #334155;"><th class="text-left q-pa-xs q-px-sm" style="border: 1px solid #e2e8f0;">Nama Petugas</th><th class="text-left q-pa-xs q-px-sm" style="border: 1px solid #e2e8f0;">Unit</th><th class="text-center q-pa-xs" style="border: 1px solid #e2e8f0;">Hadir (Rincian Shift)</th><th class="text-center q-pa-xs" style="border: 1px solid #e2e8f0;">Pulang</th><th class="text-center q-pa-xs" style="border: 1px solid #e2e8f0;">Total Jam Kerja</th><th class="text-center q-pa-xs" style="border: 1px solid #e2e8f0;">Telat (&gt;15m)</th><th class="text-center q-pa-xs" style="border: 1px solid #e2e8f0;">Status Pulang</th></tr></thead><tbody><tr v-for="p in perPetugasSummary" :key="p.key"><td class="q-pa-xs q-px-sm text-weight-bold text-grey-9" style="border: 1px solid #e2e8f0;">{{ p.nama }}</td><td class="q-pa-xs q-px-sm" style="border: 1px solid #e2e8f0;"><q-badge :color="p.unit_role === 'security' ? 'indigo-8' : 'teal-8'">{{ p.unit_label }}</q-badge></td><td class="text-center q-pa-xs mono-num" style="border: 1px solid #e2e8f0;"><span class="text-weight-bold text-teal-10">{{ p.hadir }}x</span><span class="text-caption text-grey-7"> ({{ p.shiftBreakdown }})</span></td><td class="text-center q-pa-xs mono-num text-weight-bold text-grey-8" style="border: 1px solid #e2e8f0;">{{ p.pulang }}x</td><td class="text-center q-pa-xs mono-num text-weight-bold text-indigo-10" style="border: 1px solid #e2e8f0;">{{ p.totalJamLabel }}</td><td class="text-center q-pa-xs mono-num" style="border: 1px solid #e2e8f0;"><q-badge v-if="p.telatCount > 0" color="negative">{{ p.telatCount }}x</q-badge><span v-else class="text-green-8">0</span></td><td class="text-center q-pa-xs" style="border: 1px solid #e2e8f0;"><q-badge v-if="p.lupaPulangCount > 0" color="negative">{{ p.lupaPulangCount }} belum pulang</q-badge><q-badge v-else-if="p.sedangTugasCount > 0" color="blue-7">Sedang bertugas</q-badge><span v-else class="text-green-8 text-weight-medium">Lengkap</span></td></tr></tbody></table></div></div><div class="row q-col-gutter-md"><div
v-for="grp in groupedDailyPresensi"
:key="grp.key"
class="col-12 col-lg-6"
><div class="full-height column rounded-borders bg-white overflow-hidden" style="border: 1px solid #cbd5e1;"><div class="row no-wrap items-center justify-between q-px-sm q-px-sm-md q-py-sm" style="background: #f0fdfa; border-bottom: 1px solid #99f6e4; gap: 6px;"><div class="col row no-wrap items-start q-gutter-xs" style="min-width: 0;"><q-icon name="event_note" size="18px" color="teal-9" class="col-auto q-mt-xs" /><div class="col text-subtitle2 text-weight-bolder text-teal-10" style="line-height: 1.25; word-break: break-word;">{{ grp.headerTitle }}</div></div><div class="col-auto row no-wrap items-center q-gutter-xs no-print"><q-badge color="teal-9" class="q-px-xs q-px-sm-sm">{{ grp.rows.length }} ptg</q-badge><q-btn
flat dense round size="sm"
color="green-8" icon="content_copy"
@click="copyRekapWa(grp)"
><q-tooltip>Salin teks rekap grup ini ke WhatsApp</q-tooltip></q-btn></div></div><div class="col q-pa-xs q-pa-sm-sm"><div v-if="$q.screen.lt.sm" class="column q-gutter-y-xs"><div
v-for="row in grp.rows"
:key="row.id"
class="q-pa-xs rounded-borders bg-grey-1"
style="border: 1px solid #e2e8f0;"
><div class="row no-wrap items-center justify-between q-gutter-xs q-mb-xs"><div class="col text-body2 text-weight-bold ellipsis" :class="row.lateMin > 0 ? 'text-negative' : 'text-grey-9'">
{{ row.nama }}
</div><div class="col-auto"><q-badge v-if="row.durationMin > 0" color="indigo-9" class="mono-num q-px-xs">{{ formatDurationHM(row.durationMin) }}</q-badge><q-badge v-else-if="!row.pulang && row.statusPulang === 'active'" outline color="blue-8" class="q-px-xs">Berjalan</q-badge><span v-else class="text-caption text-grey-5">-</span></div></div><div class="row q-col-gutter-xs"><div class="col-6"><div
class="full-height q-pa-xs rounded-borders bg-white"
:style="row.lateMin > 0 ? 'border: 1px solid #fca5a5; border-left: 3px solid #dc2626;' : 'border: 1px solid #bbf7d0; border-left: 3px solid #16a34a;'"
><div class="row no-wrap items-center justify-between"><span class="text-caption text-grey-7" style="font-size: 10px;">Jam Masuk</span><div v-if="row.masuk" class="row no-wrap items-center no-print"><q-btn flat dense round size="xs" color="teal-9" icon="photo_camera" @click="openSelfiePreview(row.masuk)" /><q-btn v-if="canDelete" flat dense round size="xs" color="negative" icon="delete" @click="deletePresensi(row.masuk)" /></div></div><div v-if="row.masuk" class="cursor-pointer" @click="openSelfiePreview(row.masuk)"><div class="text-caption mono-num text-weight-bold" :class="row.lateMin > 0 ? 'text-negative' : 'text-green-9'">
{{ shortTimeWib(row.masuk.waktu_wib) }} WIB
</div><div v-if="row.lateMin > 0" class="text-caption text-negative text-weight-bold" style="font-size: 10px; line-height: 1.2;">
Telat +{{ formatDurationHM(row.lateMin) }}
</div><div v-if="gpsConfig.enabled && row.masuk.status_lokasi === 'Di Luar Area'" class="text-caption text-deep-orange-9 text-weight-bold" style="font-size: 10px;">
Luar Area
</div></div><div v-else class="text-caption text-grey-5">-</div></div></div><div class="col-6"><div
class="full-height q-pa-xs rounded-borders bg-white"
:style="!row.pulang && row.statusPulang === 'missing'
? 'border: 1px solid #fca5a5; border-left: 3px solid #dc2626;'
: (!row.pulang ? 'border: 1px solid #bfdbfe; border-left: 3px solid #2563eb;' : 'border: 1px solid #fed7aa; border-left: 3px solid #ea580c;')"
><div class="row no-wrap items-center justify-between"><span class="text-caption text-grey-7" style="font-size: 10px;">Jam Pulang</span><div v-if="row.pulang" class="row no-wrap items-center no-print"><q-btn flat dense round size="xs" color="teal-9" icon="photo_camera" @click="openSelfiePreview(row.pulang)" /><q-btn v-if="canDelete" flat dense round size="xs" color="negative" icon="delete" @click="deletePresensi(row.pulang)" /></div></div><div v-if="row.pulang" class="cursor-pointer" @click="openSelfiePreview(row.pulang)"><div class="text-caption mono-num text-deep-orange-9 text-weight-bold">
{{ formatItemTimeLabel(row.pulang, grp.tanggal) }}
</div><div v-if="gpsConfig.enabled && row.pulang.status_lokasi === 'Di Luar Area'" class="text-caption text-negative text-weight-bold" style="font-size: 10px;">
Luar Area
</div></div><div v-else-if="row.statusPulang === 'missing'" class="text-caption text-negative text-weight-bold" style="font-size: 11px;">
Belum pulang
</div><div v-else class="text-caption text-blue-8 text-weight-medium" style="font-size: 11px;">
Sedang bertugas
</div></div></div></div><div v-if="(row.masuk && row.masuk.catatan) || (row.pulang && row.pulang.catatan)" class="q-mt-xs text-caption text-grey-7 text-italic" style="font-size: 10.5px;"><span v-if="row.masuk && row.masuk.catatan">Masuk: {{ row.masuk.catatan }}</span><span v-if="row.masuk && row.masuk.catatan && row.pulang && row.pulang.catatan"> · </span><span v-if="row.pulang && row.pulang.catatan">Pulang: {{ row.pulang.catatan }}</span></div></div></div><div v-else style="overflow-x: auto;"><table class="full-width" style="border-collapse: collapse; font-size: 12.5px;"><thead><tr style="background: #f8fafc; color: #334155;"><th class="text-left q-pa-xs q-px-sm" style="border: 1px solid #e2e8f0;">Nama Petugas</th><th class="text-left q-pa-xs q-px-sm" style="border: 1px solid #e2e8f0;">Jam Masuk</th><th class="text-left q-pa-xs q-px-sm" style="border: 1px solid #e2e8f0;">Jam Pulang</th><th class="text-center q-pa-xs" style="border: 1px solid #e2e8f0; width: 78px;">Durasi</th></tr></thead><tbody><tr v-for="row in grp.rows" :key="row.id"><td class="q-pa-xs q-px-sm" style="border: 1px solid #e2e8f0; vertical-align: top;"><div class="text-weight-bold leading-tight" :class="row.lateMin > 0 ? 'text-negative' : 'text-grey-9'">
{{ row.nama }}
</div><div v-if="row.masuk && row.masuk.catatan" class="text-caption text-grey-7 text-italic" style="font-size: 11px;">
Masuk: {{ row.masuk.catatan }}
</div><div v-if="row.pulang && row.pulang.catatan" class="text-caption text-grey-7 text-italic" style="font-size: 11px;">
Pulang: {{ row.pulang.catatan }}
</div></td><td class="q-pa-xs q-px-sm" style="border: 1px solid #e2e8f0; vertical-align: top;"><div v-if="row.masuk" class="row no-wrap items-center justify-between q-gutter-xs"><div class="cursor-pointer" @click="openSelfiePreview(row.masuk)"><div class="mono-num" :class="row.lateMin > 0 ? 'text-negative text-weight-bold' : 'text-green-9 text-weight-bold'">
{{ shortTimeWib(row.masuk.waktu_wib) }} WIB
</div><div v-if="row.lateMin > 0" class="text-caption text-negative text-weight-bold" style="font-size: 10.5px;">
Telat +{{ formatDurationHM(row.lateMin) }}
</div><div v-if="gpsConfig.enabled && row.masuk.status_lokasi === 'Di Luar Area'" class="text-caption text-deep-orange-9 text-weight-bold" style="font-size: 10.5px;">
Luar Area
</div></div><div class="row no-wrap items-center no-print"><q-btn flat dense round size="xs" color="teal-9" icon="photo_camera" @click="openSelfiePreview(row.masuk)"><q-tooltip>Selfie Masuk ({{ row.masuk.foto_size_kb || 0 }} KB)</q-tooltip></q-btn><q-btn v-if="canDelete" flat dense round size="xs" color="negative" icon="delete" @click="deletePresensi(row.masuk)"><q-tooltip>Hapus Presensi Masuk</q-tooltip></q-btn></div></div><span v-else class="text-grey-5">-</span></td><td class="q-pa-xs q-px-sm" style="border: 1px solid #e2e8f0; vertical-align: top;"><div v-if="row.pulang" class="row no-wrap items-center justify-between q-gutter-xs"><div class="cursor-pointer" @click="openSelfiePreview(row.pulang)"><div class="mono-num text-deep-orange-9 text-weight-bold">
{{ formatItemTimeLabel(row.pulang, grp.tanggal) }}
</div><div v-if="gpsConfig.enabled && row.pulang.status_lokasi === 'Di Luar Area'" class="text-caption text-negative text-weight-bold" style="font-size: 10.5px;">
Luar Area
</div></div><div class="row no-wrap items-center no-print"><q-btn flat dense round size="xs" color="teal-9" icon="photo_camera" @click="openSelfiePreview(row.pulang)"><q-tooltip>Selfie Pulang ({{ row.pulang.foto_size_kb || 0 }} KB)</q-tooltip></q-btn><q-btn v-if="canDelete" flat dense round size="xs" color="negative" icon="delete" @click="deletePresensi(row.pulang)"><q-tooltip>Hapus Presensi Pulang</q-tooltip></q-btn></div></div><q-badge v-else-if="row.statusPulang === 'missing'" color="negative" class="q-px-xs">Belum pulang</q-badge><q-badge v-else color="blue-7" class="q-px-xs">Sedang bertugas</q-badge></td><td class="text-center q-pa-xs mono-num" style="border: 1px solid #e2e8f0; vertical-align: top;"><span v-if="row.durationMin > 0" class="text-weight-bold text-indigo-10">{{ formatDurationHM(row.durationMin) }}</span><span v-else-if="!row.pulang && row.statusPulang === 'active'" class="text-caption text-blue-8 text-italic">Berjalan</span><span v-else class="text-grey-5">-</span></td></tr></tbody></table></div></div></div></div></div></div><div v-else-if="$q.screen.lt.md" class="column q-gutter-y-sm"><div
v-for="r in filteredList"
:key="r.id"
class="ipl-mobile-card"
:style="'border-left: 4px solid ' + (r.jenis === 'Masuk' ? '#16a34a' : '#ea580c') + ';'"
><div class="row no-wrap items-center justify-between q-gutter-xs q-mb-xs"><div class="row items-center q-gutter-xs"><q-badge :color="r.jenis === 'Masuk' ? 'positive' : 'deep-orange-7'" class="q-px-sm">{{ r.jenis }}</q-badge><q-badge :color="r.unit_role === 'security' ? 'indigo-8' : 'teal-8'">{{ r.unit_label }}</q-badge><q-badge outline color="grey-8">Shift {{ r.shift }}</q-badge></div><div class="text-caption text-weight-bold text-teal-10 mono-num">{{ r.waktu_wib.substring(0, 5) }} WIB</div></div><div class="text-subtitle2 text-weight-bold text-grey-9">{{ r.nama_petugas }}</div><div class="text-caption text-grey-7">{{ formatDateID(r.tanggal) }}</div><div class="row items-center justify-between q-mt-xs q-pa-xs q-px-sm rounded-borders bg-grey-1" style="border: 1px solid #eef2f6;"><div class="text-caption row items-center q-gutter-xs"><q-icon :name="lokasiIcon(r.status_lokasi)" :color="lokasiColor(r.status_lokasi)" size="16px" /><span :class="'text-weight-bold text-' + lokasiColor(r.status_lokasi)">{{ r.status_lokasi }}</span><span v-if="r.jarak_meter !== ''" class="text-grey-7">({{ r.jarak_meter }} m)</span></div><a
v-if="r.gps_lat && r.gps_lng"
:href="'https://www.google.com/maps?q=' + r.gps_lat + ',' + r.gps_lng"
target="_blank" rel="noopener"
class="text-caption text-teal-9"
style="text-decoration: none;"
><q-icon name="map" size="14px" /> Peta
</a></div><div v-if="r.catatan" class="text-caption text-grey-8 q-mt-xs">{{ r.catatan }}</div><div class="row items-center justify-end q-gutter-xs q-mt-sm q-pt-xs no-print" style="border-top: 1px dashed #e2e8f0;"><q-btn outline dense no-caps size="sm" color="teal-9" icon="photo_camera" :label="'Lihat Selfie (' + (r.foto_size_kb || 0) + ' KB)'" class="q-px-sm" @click="openSelfiePreview(r)" /><q-btn v-if="canDelete" flat dense round size="sm" color="negative" icon="delete" @click="deletePresensi(r)" /></div></div></div><q-table
v-else
flat bordered wrap-cells
:rows="filteredList"
:columns="tableColumns"
row-key="id"
:pagination="{ rowsPerPage: 20 }"
><template #body-cell-waktu="props"><q-td :props="props" class="no-wrap-cell"><div class="text-weight-bold text-grey-9">{{ formatDateID(props.row.tanggal) }}</div><div class="text-caption text-teal-9 mono-num">{{ props.row.waktu_wib }} WIB</div></q-td></template><template #body-cell-petugas="props"><q-td :props="props"><div class="text-weight-bold text-grey-9">{{ props.row.nama_petugas }}</div><div class="row items-center q-gutter-xs q-mt-xs"><q-badge :color="props.row.unit_role === 'security' ? 'indigo-8' : 'teal-8'" class="q-px-sm">{{ props.row.unit_label }}</q-badge><span class="text-caption text-grey-6">{{ props.row.username }}</span></div></q-td></template><template #body-cell-jenis="props"><q-td :props="props" class="text-center no-wrap-cell"><q-badge :color="props.row.jenis === 'Masuk' ? 'positive' : 'deep-orange-7'" class="q-px-sm q-py-xs">{{ props.row.jenis }}</q-badge><div class="text-caption text-grey-7 q-mt-xs">Shift {{ props.row.shift }}</div></q-td></template><template #body-cell-lokasi="props"><q-td :props="props"><div class="row items-center q-gutter-xs"><q-badge :color="lokasiColor(props.row.status_lokasi)" class="q-px-sm">{{ props.row.status_lokasi }}</q-badge><span v-if="props.row.jarak_meter !== ''" class="text-caption text-grey-8 mono-num">{{ props.row.jarak_meter }} m</span></div><div v-if="props.row.gps_lat && props.row.gps_lng" class="text-caption q-mt-xs"><a
:href="'https://www.google.com/maps?q=' + props.row.gps_lat + ',' + props.row.gps_lng"
target="_blank" rel="noopener"
class="text-teal-9"
><q-icon name="place" size="13px" /> {{ props.row.gps_lat }}, {{ props.row.gps_lng }}
</a></div></q-td></template><template #body-cell-catatan="props"><q-td :props="props"><div class="text-caption text-grey-8">{{ props.row.catatan || '-' }}</div></q-td></template><template #body-cell-actions="props"><q-td :props="props" class="no-wrap-cell text-right q-gutter-xs no-print"><q-btn outline dense no-caps size="sm" color="teal-9" icon="photo_camera" label="Selfie" class="q-px-sm" @click="openSelfiePreview(props.row)"><q-tooltip>Lihat Foto Selfie ({{ props.row.foto_size_kb || 0 }} KB · Privat)</q-tooltip></q-btn><q-btn v-if="canDelete" flat dense round size="sm" color="negative" icon="delete" @click="deletePresensi(props.row)"><q-tooltip>Hapus Presensi & Foto Drive</q-tooltip></q-btn></q-td></template></q-table></q-card-section></q-card><q-dialog v-model="selfieDialog" persistent :maximized="$q.screen.lt.sm" @hide="stopCameraStream"><q-card
class="column no-wrap bg-white"
:style="$q.screen.lt.sm ? 'width:100vw; max-width:100vw; height:100dvh; max-height:100dvh;' : 'width: 480px; max-width: 94vw; max-height: 92dvh; border-radius: 14px;'"
><q-card-section class="col-auto text-white q-py-sm q-px-md" :class="captureJenis === 'Masuk' ? 'bg-positive' : 'bg-deep-orange-7'"><div class="row no-wrap items-center justify-between"><div class="col q-pr-sm"><div class="text-subtitle1 text-weight-bold leading-tight">
Selfie {{ captureJenis }} · {{ activeTargetNama }}
</div><div class="text-caption" style="opacity: 0.94;">
{{ selectedShift }} · {{ !capturedPreview ? 'Langkah 1/2: Tekan AMBIL FOTO di bawah' : 'Langkah 2/2: Cek foto lalu tekan KIRIM' }}
</div></div><div class="col-auto"><q-btn flat round dense icon="close" color="white" v-close-popup /></div></div></q-card-section><q-card-section class="col scroll q-pa-sm q-px-md"><div v-if="gpsConfig.enabled" class="q-pa-xs q-px-sm rounded-borders q-mb-sm row items-center justify-between" :style="gpsStatusBannerStyle"><div class="text-caption row items-center q-gutter-xs"><q-icon :name="gpsStatusIcon" :color="gpsStatusColor" size="18px" /><strong :class="'text-' + gpsStatusColor">{{ gpsStatusTitle }}</strong></div><q-btn flat dense no-caps size="xs" color="teal-9" icon="my_location" label="Perbarui" :loading="gpsLoading" @click="detectGpsLocation" /></div><input
ref="nativeCameraInputRef"
type="file"
accept="image/*"
capture="user"
style="display: none;"
@change="onNativeCameraPicked"
/><div v-if="!capturedPreview" class="text-center"><div
v-if="cameraActive"
class="relative-position rounded-borders overflow-hidden bg-black q-mx-auto"
style="width: 100%; max-width: 420px; height: clamp(200px, 46dvh, 340px);"
><video
ref="cameraVideoRef"
autoplay playsinline muted
style="width: 100%; height: 100%; object-fit: cover; transform: scaleX(-1);"
></video><div
class="absolute-bottom q-pa-xs text-white text-caption"
style="background: rgba(0, 0, 0, 0.58);"
>
Hadapkan wajah ke kamera, lalu tekan <strong>AMBIL FOTO</strong></div></div><div v-else class="q-pa-md rounded-borders bg-grey-2 text-grey-8 q-my-xs" style="border: 1px dashed #94a3b8;"><q-icon name="photo_camera_front" size="46px" color="teal-8" /><div class="text-subtitle2 text-weight-bold q-mt-xs">
{{ cameraError || 'Menyiapkan kamera depan...' }}
</div><div class="text-caption text-grey-7 q-mt-xs">
Tekan tombol <strong>Buka Kamera Selfie</strong> di bawah untuk langsung memotret.
</div></div><div v-if="cameraActive && $q.screen.lt.md" class="q-mt-xs"><q-btn
flat dense no-caps size="sm" color="indigo-8" icon="photo_camera"
label="Kamera bermasalah? Gunakan aplikasi Kamera HP"
@click="triggerNativeCamera"
/></div></div><div v-else><div class="rounded-borders overflow-hidden bg-grey-10 text-center relative-position" style="border: 2px solid var(--siwarga-primary, #0f766e);"><img :src="capturedPreview" alt="Pratinjau Selfie" style="max-width: 100%; max-height: clamp(185px, 42dvh, 320px); object-fit: contain; display: block; margin: 0 auto;" /></div><div class="row items-center justify-between q-mt-xs q-mb-sm"><q-badge color="positive" class="q-px-sm q-py-xs"><q-icon name="check_circle" size="14px" class="q-mr-xs" />
Foto siap ({{ capturedSizeKb }} KB · &lt; 1 MB)
</q-badge><span class="text-caption text-grey-7">Pastikan wajah terlihat jelas</span></div><q-input
v-model.trim="captureCatatan"
outlined dense
label="Catatan Singkat (Opsional)"
placeholder="Contoh: Pos gerbang aman, serah terima shift lancar"
/></div></q-card-section><q-separator /><q-card-actions class="col-auto bg-grey-1 q-px-md q-py-sm" style="padding-bottom: max(10px, env(safe-area-inset-bottom));"><div v-if="!capturedPreview" class="row full-width q-col-gutter-sm items-center"><div class="col-4"><q-btn outline no-caps color="grey-7" label="Batal" class="full-width bg-white" style="min-height: 48px; border-radius: 10px;" v-close-popup /></div><div class="col-8"><q-btn
v-if="cameraActive"
unelevated no-caps color="teal-8" icon="camera_alt"
label="AMBIL FOTO SELFIE"
class="full-width text-weight-bold"
style="min-height: 48px; font-size: 15px; border-radius: 10px;"
@click="captureFromVideo"
/><q-btn
v-else
unelevated no-caps color="indigo-8" icon="photo_camera"
label="BUKA KAMERA SELFIE"
class="full-width text-weight-bold"
style="min-height: 48px; font-size: 15px; border-radius: 10px;"
@click="triggerNativeCamera"
/></div></div><div v-else class="row full-width q-col-gutter-sm items-center"><div class="col-5"><q-btn
outline no-caps color="deep-orange-8" icon="replay"
label="Ulangi Foto"
class="full-width bg-white text-weight-medium"
style="min-height: 48px; border-radius: 10px;"
:disable="submitting"
@click="retakeSelfie"
/></div><div class="col-7"><q-btn
unelevated no-caps
:color="captureJenis === 'Masuk' ? 'positive' : 'deep-orange-7'"
icon="send"
:label="'KIRIM PRESENSI ' + captureJenis.toUpperCase()"
class="full-width text-weight-bold"
style="min-height: 48px; font-size: 14px; border-radius: 10px;"
:disable="!capturedPayload"
:loading="submitting"
@click="submitPresensi"
/></div></div></q-card-actions></q-card></q-dialog><q-dialog v-model="previewDialog"><q-card style="width: 540px; max-width: 96vw;"><q-card-section class="bg-teal-9 text-white row no-wrap items-center justify-between q-py-sm q-px-md"><div class="col q-pr-sm"><div class="text-subtitle2 text-weight-bold">
{{ previewItem.nama_petugas }} ({{ previewItem.unit_label }})
</div><div class="text-caption text-teal-2">
{{ previewItem.jenis }} · Shift {{ previewItem.shift }} · {{ formatDateID(previewItem.tanggal) }} {{ previewItem.waktu_wib }} WIB
</div></div><q-btn flat round dense icon="close" color="white" v-close-popup /></q-card-section><q-card-section class="bg-grey-10 text-center q-pa-sm" style="min-height: 240px;"><div v-if="previewLoading" class="q-pa-xl text-white"><q-spinner color="teal-3" size="36px" /><div class="text-caption q-mt-sm">Memuat foto selfie terenkripsi dari Google Drive...</div></div><img
v-else-if="previewDataUrl"
:src="previewDataUrl"
alt="Foto Selfie Presensi"
style="max-width: 100%; max-height: 68vh; object-fit: contain; border-radius: 6px;"
/><div v-else class="q-pa-xl text-grey-4"><q-icon name="broken_image" size="42px" /><div class="text-caption q-mt-xs">{{ previewError || 'Foto selfie tidak dapat dimuat.' }}</div></div></q-card-section><q-card-section class="q-py-sm q-px-md bg-grey-1"><div class="row items-center justify-between text-caption"><div><q-badge :color="lokasiColor(previewItem.status_lokasi)" class="q-mr-xs">{{ previewItem.status_lokasi }}</q-badge><span v-if="previewItem.jarak_meter !== ''" class="text-grey-8">Jarak {{ previewItem.jarak_meter }} meter dari titik GKA</span></div><a
v-if="previewItem.gps_lat && previewItem.gps_lng"
:href="'https://www.google.com/maps?q=' + previewItem.gps_lat + ',' + previewItem.gps_lng"
target="_blank" rel="noopener"
class="text-teal-9 text-weight-bold"
>
Buka Google Maps
</a></div></q-card-section></q-card></q-dialog><q-dialog v-model="gpsConfigDialog" persistent :maximized="$q.screen.lt.sm"><q-card :style="$q.screen.lt.sm ? 'width:100vw;height:100vh;' : 'width: 540px; max-width: 95vw; border-radius: 12px;'" class="column no-wrap"><q-card-section class="bg-teal-8 text-white col-auto"><div class="row no-wrap items-start justify-between"><div class="col q-pr-sm"><div class="text-subtitle1 text-weight-bold">Pengaturan Titik Lokasi GPS (Radius GKA)</div><div class="text-caption text-teal-1">Tentukan koordinat Pos Gerbang / Pusat Perumahan GKA & batas radius presensi</div></div><q-btn flat round dense icon="close" color="white" v-close-popup /></div></q-card-section><q-card-section class="col scroll q-pa-md"><div
class="q-pa-sm q-px-md rounded-borders q-mb-md row items-center justify-between q-col-gutter-sm"
:style="gpsForm.enabled
? 'background: #f0fdf4; border: 1.5px solid #22c55e;'
: 'background: #f8fafc; border: 1.5px solid #cbd5e1;'"
><div class="col"><div class="row items-center q-gutter-xs"><span class="text-subtitle2 text-weight-bold text-grey-9">Validasi Lokasi GPS Presensi</span><q-badge :color="gpsForm.enabled ? 'positive' : 'grey-6'" class="text-weight-bold" style="font-size: 10px;">
{{ gpsForm.enabled ? 'AKTIF (ON)' : 'NONAKTIF (OFF)' }}
</q-badge></div><div class="text-caption text-grey-7 q-mt-xs">
{{ gpsForm.enabled
? 'Saat ON, sistem membaca lokasi GPS HP petugas dan memvalidasi jaraknya terhadap titik radius perumahan.'
: 'Saat OFF, presensi petugas berjalan murni foto selfie + jam WIB tanpa meminta/membaca lokasi GPS.' }}
</div></div><div class="col-auto"><q-toggle v-model="gpsForm.enabled" color="positive" keep-color :label="gpsForm.enabled ? 'ON' : 'OFF'" class="text-weight-bold" /></div></div><template v-if="gpsForm.enabled"><div class="q-pa-sm rounded-borders bg-teal-1 text-teal-10 text-caption q-mb-md" style="border: 1px solid var(--siwarga-primary-border, #99f6e4);"><div class="text-weight-bold q-mb-xs">Cara Paling Mudah:</div>
Berdiri di area Pos Gerbang / Balai Warga Perumahan GKA, lalu klik tombol <strong>Ambil Titik Lokasi Saya Sekarang</strong> di bawah ini.
<div class="q-mt-sm"><q-btn
unelevated dense no-caps color="teal-8" icon="my_location"
label="Ambil Titik Lokasi Saya Sekarang (GPS)"
class="q-px-sm"
:loading="detectingPin"
@click="fillGpsConfigFromCurrentLocation"
/></div></div><div class="row q-col-gutter-md"><div class="col-12"><q-input v-model.trim="gpsForm.label" outlined dense label="Nama Titik Pusat Lokasi" placeholder="Contoh: Pos Gerbang Perumahan Griya Kedaung Asri" /></div><div class="col-6"><q-input v-model.number="gpsForm.lat" type="number" step="0.000001" outlined dense label="Latitude *" /></div><div class="col-6"><q-input v-model.number="gpsForm.lng" type="number" step="0.000001" outlined dense label="Longitude *" /></div><div class="col-12"><q-input
v-model.number="gpsForm.radius_m"
type="number" outlined dense suffix="meter"
label="Radius Area Diizinkan (30 - 5000 meter) *"
hint="Rekomendasi untuk satu komplek perumahan: 200 – 350 meter"
/></div><div class="col-12"><q-toggle
v-model="gpsForm.strict"
color="deep-orange-7"
label="Mode Ketat: Tolak presensi jika petugas berada di luar radius / GPS mati"
/><div class="text-caption text-grey-6 q-pl-md">
Jika dimatikan, petugas di luar radius tetap bisa kirim selfie namun otomatis ditandai <strong>Di Luar Area</strong> untuk dipantau pengurus &amp; warga.
</div></div></div></template></q-card-section><q-separator /><q-card-actions class="col-auto bg-grey-1 q-px-md q-py-sm justify-end q-gutter-sm"><q-btn outline no-caps color="grey-7" label="Batal" class="bg-white" v-close-popup /><q-btn unelevated no-caps color="teal-8" icon="save" :label="gpsForm.enabled ? 'Simpan Titik GPS (ON)' : 'Simpan (GPS OFF)'" :loading="savingGpsConfig" @click="saveGpsConfig" /></q-card-actions></q-card></q-dialog><q-dialog v-model="rosterDialog" :maximized="$q.screen.lt.sm"><q-card
class="column no-wrap bg-white"
:style="$q.screen.lt.sm ? 'width:100vw; max-width:100vw; height:100dvh;' : 'width: 600px; max-width: 96vw; max-height: 90dvh; border-radius: 14px;'"
><q-card-section class="col-auto bg-teal-9 text-white row no-wrap items-center justify-between q-py-sm q-px-md"><div><div class="text-subtitle1 text-weight-bold">Kelola Daftar Petugas &amp; Mode 1 Akun Bersama</div><div class="text-caption text-teal-2">Atur nama Security &amp; Petugas Kebersihan untuk dipilih langsung di PC/HP Pos Security</div></div><q-btn flat round dense icon="close" color="white" v-close-popup /></q-card-section><q-card-section class="col scroll q-pa-md"><div
class="q-pa-sm q-px-md rounded-borders q-mb-md row items-center justify-between q-col-gutter-sm"
:style="rosterKioskForm
? 'background: #f0fdf4; border: 1.5px solid #22c55e;'
: 'background: #f8fafc; border: 1.5px solid #cbd5e1;'"
><div class="col"><div class="row items-center q-gutter-xs"><span class="text-subtitle2 text-weight-bold text-grey-9">Mode 1 Akun Dipakai Rame-Rame</span><q-badge :color="rosterKioskForm ? 'positive' : 'grey-6'" style="font-size: 10px;">
{{ rosterKioskForm ? 'AKTIF (ON)' : 'NONAKTIF (OFF)' }}
</q-badge></div><div class="text-caption text-grey-7 q-mt-xs">
{{ rosterKioskForm
? 'Cukup login 1 akun di PC/HP Pos Security. Petugas tinggal pilih nama & shift lalu foto selfie.'
: 'Setiap petugas harus login memakai akun & PIN masing-masing.' }}
</div></div><div class="col-auto"><q-toggle v-model="rosterKioskForm" color="positive" keep-color :label="rosterKioskForm ? 'ON' : 'OFF'" class="text-weight-bold" /></div></div><div class="q-pa-sm rounded-borders bg-grey-1 q-mb-md" style="border: 1px solid #e2e8f0;"><div class="text-caption text-weight-bold text-grey-8 q-mb-xs">Tambah Nama Petugas Baru:</div><div class="row q-col-gutter-xs items-center"><div class="col-12 col-sm-6"><q-input
v-model.trim="newPetugasNama"
outlined dense bg-color="white"
placeholder="Nama petugas (misal: Pak Asep)"
@keyup.enter="addRosterItem"
/></div><div class="col-7 col-sm-4"><q-select
v-model="newPetugasUnit"
:options="[{ label: 'Security', value: 'security' }, { label: 'Petugas Kebersihan', value: 'kebersihan' }]"
option-value="value" option-label="label"
emit-value map-options outlined dense bg-color="white"
/></div><div class="col-5 col-sm-2"><q-btn unelevated no-caps color="teal-8" icon="add" label="Tambah" class="full-width" style="height: 40px;" @click="addRosterItem" /></div></div></div><div class="text-caption text-weight-bold text-grey-8 q-mb-xs">
Daftar Petugas ({{ rosterItemsForm.length }} orang):
</div><div v-if="!rosterItemsForm.length" class="text-center q-pa-md bg-amber-1 text-amber-10 rounded-borders text-caption">
Belum ada nama petugas. Tambahkan minimal 1 nama Security atau Petugas Kebersihan di atas.
</div><div v-else class="q-gutter-xs"><div
v-for="(item, idx) in rosterItemsForm"
:key="item.id || idx"
class="q-pa-xs q-px-sm rounded-borders row items-center q-col-gutter-xs"
:style="item.aktif ? 'background: #ffffff; border: 1px solid #cbd5e1;' : 'background: #f1f5f9; border: 1px dashed #cbd5e1; opacity: 0.72;'"
><div class="col-12 col-sm-5"><q-input v-model.trim="item.nama" outlined dense bg-color="white" placeholder="Nama petugas" /></div><div class="col-7 col-sm-4"><q-select
v-model="item.unit_role"
:options="[{ label: 'Security', value: 'security' }, { label: 'Petugas Kebersihan', value: 'kebersihan' }]"
option-value="value" option-label="label"
emit-value map-options outlined dense bg-color="white"
/></div><div class="col-3 col-sm-2 text-center"><q-toggle v-model="item.aktif" dense color="positive" :label="item.aktif ? 'Aktif' : 'Off'" /></div><div class="col-2 col-sm-1 text-right"><q-btn flat round dense size="sm" icon="delete" color="negative" @click="removeRosterItem(idx)" /></div></div></div><div class="q-mt-md q-pa-sm rounded-borders bg-blue-1 text-blue-10 text-caption"><strong>Jadwal Shift GKA:</strong><br/>
• Security: <strong>Shift Pagi (08.00 - 20.00)</strong> &amp; <strong>Shift Malam (20.00 - 08.00)</strong><br/>
• Petugas Kebersihan: <strong>08.00 - 16.30</strong> (otomatis terpilih saat nama petugas kebersihan diklik)
</div></q-card-section><q-separator /><q-card-actions class="col-auto bg-grey-1 q-px-md q-py-sm justify-end q-gutter-sm"><q-btn outline no-caps color="grey-7" label="Batal" class="bg-white" v-close-popup /><q-btn unelevated no-caps color="teal-8" icon="save" label="Simpan Daftar Petugas" :loading="savingRoster" @click="saveRosterConfig" /></q-card-actions></q-card></q-dialog></div>
`,
setup(props) {
const { ref, reactive, computed, onMounted, onUnmounted, watch, nextTick } = Vue;
const $q = Quasar.useQuasar();
const loading = ref(false);
const submitting = ref(false);
const exportingExcel = ref(false);
const exportingPdf = ref(false);
const showTestPunch = ref(false);
const list = ref([]);
const petugasList = ref([]);
const rosterAll = ref([]);
const kioskMode = ref(true);
const selectedPetugasId = ref('');
const todayDateStr = ref(getLocalTodayStr());
const todayMasuk = ref(null);
const todayPulang = ref(null);
const myActiveMasuk = ref(null);
const isPetugas = ref(false);
const canSubmit = ref(false);
const canManageConfig = ref(false);
const canManageRoster = ref(false);
const canDelete = ref(false);
const gpsConfig = reactive({
enabled: true,
strict: false,
lat: -6.3080,
lng: 106.7365,
radius_m: 250,
label: 'Pos Gerbang Perumahan Griya Kedaung Asri'
});
const filterBulan = ref(getLocalTodayStr().substring(0, 7));
const filterUnit = ref('semua');
const filterJenis = ref('Semua');
const searchText = ref('');
const liveClockText = ref('--:--:--');
const liveDateText = ref('');
let clockTimer = null;
function updateLiveClock() {
const now = new Date();
try {
liveClockText.value = new Intl.DateTimeFormat('id-ID', {
timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
}).format(now).replace(/\./g, ':');
liveDateText.value = new Intl.DateTimeFormat('id-ID', {
timeZone: 'Asia/Jakarta', weekday: 'long', day: 'numeric', month: 'long', year: 'numeric'
}).format(now);
} catch (e) {
liveClockText.value = now.toTimeString().substring(0, 8);
liveDateText.value = SiwargaAPI.formatDateID(getLocalTodayStr());
}
}
function getLocalTodayStr() {
const now = new Date();
return now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
}
const unitLabelSelf = computed(() => {
const r = String((props.user && props.user.role) || '').toLowerCase();
if (r === 'security') return 'Security RT';
if (r === 'kebersihan') return 'Petugas Kebersihan';
return (props.user && props.user.role_label) || 'Petugas';
});
const useKioskPicker = computed(() => Boolean(kioskMode.value && petugasList.value.length > 0));
const activePetugasObj = computed(() => {
if (!useKioskPicker.value || !selectedPetugasId.value) return null;
return petugasList.value.find(p => p.id === selectedPetugasId.value) || null;
});
const activeTargetNama = computed(() => {
if (activePetugasObj.value) return activePetugasObj.value.nama;
return (props.user && props.user.nama) || 'Petugas';
});
const activeTargetUnitLabel = computed(() => {
if (activePetugasObj.value) return activePetugasObj.value.unit_label;
return unitLabelSelf.value;
});
const effectiveTodayMasuk = computed(() => {
if (useKioskPicker.value) return activePetugasObj.value ? activePetugasObj.value.today_masuk : null;
return todayMasuk.value;
});
const effectiveTodayPulang = computed(() => {
if (useKioskPicker.value) return activePetugasObj.value ? activePetugasObj.value.today_pulang : null;
return todayPulang.value;
});
const effectiveActiveMasuk = computed(() => {
if (useKioskPicker.value) return activePetugasObj.value ? (activePetugasObj.value.active_masuk || null) : null;
return myActiveMasuk.value;
});
const ALL_SHIFT_OPTIONS = [
{ value: 'Pagi (08.00 - 20.00)', title: 'SHIFT PAGI', jam: '08.00 - 20.00', unit: 'security' },
{ value: 'Malam (20.00 - 08.00)', title: 'SHIFT MALAM', jam: '20.00 - 08.00', unit: 'security' },
{ value: 'Kebersihan (08.00 - 16.30)', title: 'PETUGAS KEBERSIHAN', jam: '08.00 - 16.30', unit: 'kebersihan' }
];
function suggestDefaultShift(unitRole) {
if (unitRole === 'kebersihan') return 'Kebersihan (08.00 - 16.30)';
let wibHour = new Date().getHours();
try {
const hStr = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Jakarta', hour: '2-digit', hour12: false }).format(new Date());
wibHour = parseInt(hStr, 10);
} catch (e) {}
return (wibHour >= 5 && wibHour < 18) ? 'Pagi (08.00 - 20.00)' : 'Malam (20.00 - 08.00)';
}
const visibleShiftOptions = computed(() => {
const unit = activePetugasObj.value
? activePetugasObj.value.unit_role
: (!useKioskPicker.value ? String((props.user && props.user.role) || '').toLowerCase() : '');
if (unit === 'security') return ALL_SHIFT_OPTIONS.filter(s => s.unit === 'security');
if (unit === 'kebersihan') return ALL_SHIFT_OPTIONS.filter(s => s.unit === 'kebersihan');
return ALL_SHIFT_OPTIONS;
});
const selectedShift = ref(suggestDefaultShift('security'));
function selectKioskPetugas(pt) {
selectedPetugasId.value = pt.id;
if (pt && pt.active_masuk && pt.active_masuk.shift) {
selectedShift.value = pt.active_masuk.shift;
} else {
selectedShift.value = suggestDefaultShift(pt.unit_role);
}
}
const gpsLoading = ref(false);
const gpsCurrent = reactive({ lat: null, lng: null, accuracy: null, distance: null, error: '' });
function calcHaversine(lat1, lng1, lat2, lng2) {
const toRad = d => (d * Math.PI) / 180;
const R = 6371000;
const dLat = toRad(lat2 - lat1);
const dLng = toRad(lng2 - lng1);
const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}
function recomputeGpsDistance() {
if (typeof gpsCurrent.lat === 'number' && typeof gpsCurrent.lng === 'number') {
gpsCurrent.distance = calcHaversine(gpsCurrent.lat, gpsCurrent.lng, Number(gpsConfig.lat), Number(gpsConfig.lng));
} else {
gpsCurrent.distance = null;
}
}
function detectGpsLocation() {
if (!gpsConfig.enabled) {
gpsLoading.value = false;
gpsCurrent.lat = null;
gpsCurrent.lng = null;
gpsCurrent.accuracy = null;
gpsCurrent.distance = null;
gpsCurrent.error = '';
return;
}
if (!navigator.geolocation) {
gpsCurrent.error = 'Perangkat/browser tidak mendukung GPS.';
return;
}
gpsLoading.value = true;
gpsCurrent.error = '';
navigator.geolocation.getCurrentPosition(
(pos) => {
gpsCurrent.lat = Number(pos.coords.latitude.toFixed(6));
gpsCurrent.lng = Number(pos.coords.longitude.toFixed(6));
gpsCurrent.accuracy = Math.round(pos.coords.accuracy || 0);
recomputeGpsDistance();
gpsLoading.value = false;
},
(err) => {
gpsCurrent.error = err && err.code === 1
? 'Izin lokasi ditolak. Aktifkan izin Lokasi/GPS di browser HP Anda.'
: 'Gagal mendapatkan sinyal GPS. Pastikan GPS HP aktif.';
gpsCurrent.distance = null;
gpsLoading.value = false;
},
{ enableHighAccuracy: true, timeout: 12000, maximumAge: 15000 }
);
}
const gpsInRadius = computed(() => {
if (gpsCurrent.distance === null) return null;
return gpsCurrent.distance <= Number(gpsConfig.radius_m || 250);
});
const gpsStatusColor = computed(() => {
if (!gpsConfig.enabled) return 'grey-7';
if (gpsInRadius.value === true) return 'positive';
if (gpsInRadius.value === false) return 'deep-orange-8';
return 'amber-9';
});
const gpsStatusIcon = computed(() => {
if (!gpsConfig.enabled) return 'location_off';
if (gpsInRadius.value === true) return 'verified_user';
if (gpsInRadius.value === false) return 'wrong_location';
return 'gps_not_fixed';
});
const gpsStatusTitle = computed(() => {
if (gpsLoading.value) return 'Mendeteksi lokasi GPS Anda...';
if (!gpsConfig.enabled) return 'Validasi GPS Sedang Nonaktif';
if (gpsInRadius.value === true) return 'Lokasi Valid · Dalam Area GKA (' + gpsCurrent.distance + ' m)';
if (gpsInRadius.value === false) return 'Di Luar Radius GKA (' + gpsCurrent.distance + ' m · maks ' + gpsConfig.radius_m + ' m)';
return gpsCurrent.error || 'Lokasi GPS Belum Terdeteksi';
});
const gpsStatusSubtitle = computed(() => {
if (gpsCurrent.lat !== null && gpsCurrent.lng !== null) {
return 'Titik: ' + gpsConfig.label + ' · Akurasi GPS ±' + (gpsCurrent.accuracy || 0) + ' m';
}
return 'Titik acuan: ' + gpsConfig.label + ' (radius ' + gpsConfig.radius_m + ' m)';
});
const gpsStatusBannerStyle = computed(() => {
if (gpsInRadius.value === true) return 'background:#f0fdf4; border:1px solid #86efac;';
if (gpsInRadius.value === false) return 'background:#fff7ed; border:1px solid #fdba74;';
return 'background:#fffbeb; border:1px solid #fde68a;';
});
const selfieDialog = ref(false);
const captureJenis = ref('Masuk');
const captureCatatan = ref('');
const cameraVideoRef = ref(null);
const nativeCameraInputRef = ref(null);
const cameraActive = ref(false);
const cameraError = ref('');
const capturedPreview = ref('');
const capturedPayload = ref(null);
const capturedSizeKb = ref(0);
let mediaStream = null;
function stopCameraStream() {
if (mediaStream) {
try { mediaStream.getTracks().forEach(t => t.stop()); } catch (e) {}
mediaStream = null;
}
cameraActive.value = false;
}
async function startFrontCamera() {
stopCameraStream();
cameraError.value = '';
if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
cameraError.value = 'Gunakan tombol "Buka Kamera HP (Selfie)" di bawah.';
return;
}
try {
mediaStream = await navigator.mediaDevices.getUserMedia({
video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
audio: false
});
cameraActive.value = true;
await nextTick();
if (cameraVideoRef.value) {
cameraVideoRef.value.srcObject = mediaStream;
try { await cameraVideoRef.value.play(); } catch (e) {}
}
} catch (err) {
cameraError.value = 'Kamera browser belum diizinkan. Gunakan tombol "Buka Kamera HP (Selfie)" di bawah.';
cameraActive.value = false;
}
}
async function openSelfieDialog(jenis) {
if (useKioskPicker.value && !activePetugasObj.value) {
$q.notify({ type: 'warning', icon: 'person_search', message: 'Silakan pilih Nama Petugas terlebih dahulu!' });
return;
}
if (jenis === 'Pulang') {
const targetNamaKey = String(activeTargetNama.value || '').trim().toLowerCase();
const nowMs = Date.now();
let matchedShift = '';
let latestMasukTs = -1;
list.value.forEach(r => {
if (String(r.jenis || '').toLowerCase() !== 'masuk') return;
if (String(r.nama_petugas || '').trim().toLowerCase() !== targetNamaKey) return;
const ts = toRecordTimestamp(r.tanggal, r.waktu_wib);
const nowWibMs = nowMs + (7 * 3600 * 1000);
const diff = nowWibMs - ts;
if (diff >= 0 && diff <= 24 * 3600 * 1000 && ts > latestMasukTs) {
latestMasukTs = ts;
matchedShift = String(r.shift || '').trim();
}
});
if (matchedShift && visibleShiftOptions.value.some(opt => opt.value === matchedShift)) {
selectedShift.value = matchedShift;
}
}
captureJenis.value = jenis;
captureCatatan.value = '';
capturedPreview.value = '';
capturedPayload.value = null;
capturedSizeKb.value = 0;
selfieDialog.value = true;
if (gpsConfig.enabled) detectGpsLocation();
await nextTick();
startFrontCamera();
}
function compressWithWatermark(sourceEl, srcW, srcH, mirror) {
const maxDim = 800;
let w = srcW || 640;
let h = srcH || 640;
if (w > maxDim || h > maxDim) {
const scale = Math.min(maxDim / w, maxDim / h);
w = Math.round(w * scale);
h = Math.round(h * scale);
}
const canvas = document.createElement('canvas');
canvas.width = w;
canvas.height = h;
const ctx = canvas.getContext('2d');
ctx.save();
if (mirror) {
ctx.translate(w, 0);
ctx.scale(-1, 1);
}
ctx.drawImage(sourceEl, 0, 0, w, h);
ctx.restore();
const barH = Math.max(66, Math.round(h * 0.14));
ctx.fillStyle = 'rgba(15, 23, 42, 0.72)';
ctx.fillRect(0, h - barH, w, barH);
ctx.fillStyle = '#ffffff';
const fontLg = Math.max(13, Math.round(w * 0.024));
const fontSm = Math.max(11, Math.round(w * 0.019));
ctx.font = 'bold ' + fontLg + 'px sans-serif';
const namaTxt = activeTargetNama.value + ' (' + activeTargetUnitLabel.value + ') · ' + captureJenis.value.toUpperCase() + ' · ' + selectedShift.value;
ctx.fillText(namaTxt.slice(0, 68), 12, h - barH + fontLg + 8);
ctx.font = fontSm + 'px sans-serif';
ctx.fillStyle = '#e2e8f0';
const timeTxt = liveDateText.value + ' · ' + liveClockText.value + ' WIB · SIWARGA GKA';
ctx.fillText(timeTxt.slice(0, 74), 12, h - barH + fontLg + fontSm + 15);
const gpsLine = !gpsConfig.enabled
? 'Mode Presensi: Foto Selfie + Waktu Server WIB'
: (gpsCurrent.lat !== null
? ('GPS: ' + gpsCurrent.lat + ', ' + gpsCurrent.lng + ' · Jarak ' + gpsCurrent.distance + ' m (' + (gpsInRadius.value ? 'Dalam Area' : 'Di Luar Area') + ')')
: 'GPS: Tidak terdeteksi di perangkat');
ctx.fillStyle = !gpsConfig.enabled ? '#99f6e4' : (gpsInRadius.value ? '#86efac' : '#fde68a');
ctx.fillText(gpsLine.slice(0, 78), 12, h - 10);
let quality = 0.72;
let dataUrl = canvas.toDataURL('image/jpeg', quality);
while (Math.round((dataUrl.length * 3) / 4) > 650 * 1024 && quality > 0.35) {
quality -= 0.1;
dataUrl = canvas.toDataURL('image/jpeg', quality);
}
const approxBytes = Math.round((dataUrl.replace(/^data:[^;]+;base64,/, '').length * 3) / 4);
capturedPreview.value = dataUrl;
capturedSizeKb.value = Math.max(1, Math.round(approxBytes / 1024));
capturedPayload.value = {
base64Data: dataUrl.replace(/^data:[^;]+;base64,/, ''),
mimeType: 'image/jpeg',
fileName: 'selfie_' + captureJenis.value.toLowerCase() + '.jpg'
};
}
function captureFromVideo() {
const video = cameraVideoRef.value;
if (!video || !video.videoWidth) {
$q.notify({ type: 'warning', message: 'Kamera belum siap, tunggu sebentar lalu coba lagi.' });
return;
}
compressWithWatermark(video, video.videoWidth, video.videoHeight, true);
stopCameraStream();
}
function triggerNativeCamera() {
if (nativeCameraInputRef.value) {
nativeCameraInputRef.value.value = '';
nativeCameraInputRef.value.click();
}
}
function onNativeCameraPicked(evt) {
const file = evt && evt.target && evt.target.files && evt.target.files[0];
if (!file) return;
const reader = new FileReader();
reader.onload = () => {
const img = new Image();
img.onload = () => {
compressWithWatermark(img, img.naturalWidth || img.width, img.naturalHeight || img.height, false);
stopCameraStream();
};
img.onerror = () => {
$q.notify({ type: 'negative', message: 'Gagal membaca file foto dari kamera.' });
};
img.src = reader.result;
};
reader.readAsDataURL(file);
}
function retakeSelfie() {
capturedPreview.value = '';
capturedPayload.value = null;
capturedSizeKb.value = 0;
startFrontCamera();
}
async function submitPresensi() {
if (!capturedPayload.value || submitting.value) return;
submitting.value = true;
try {
const res = await SiwargaAPI.call('submitPresensiPetugas', {
petugas_id: activePetugasObj.value ? activePetugasObj.value.id : '',
jenis: captureJenis.value,
shift: selectedShift.value,
catatan: captureCatatan.value,
gps_lat: gpsConfig.enabled ? gpsCurrent.lat : '',
gps_lng: gpsConfig.enabled ? gpsCurrent.lng : '',
gps_accuracy_m: gpsConfig.enabled ? gpsCurrent.accuracy : '',
device_info: (navigator.userAgent || '').slice(0, 100),
photoPayload: capturedPayload.value
});
$q.notify({ type: 'positive', timeout: 4500, message: (res && res.message) || 'Presensi berhasil dicatat!' });
selfieDialog.value = false;
if (useKioskPicker.value) {
selectedPetugasId.value = '';
}
loadPresensi();
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal mengirim presensi.' });
} finally {
submitting.value = false;
}
}
const previewDialog = ref(false);
const previewItem = ref({});
const previewLoading = ref(false);
const previewDataUrl = ref('');
const previewError = ref('');
async function openSelfiePreview(row) {
previewItem.value = Object.assign({}, row || {});
previewDataUrl.value = '';
previewError.value = '';
previewDialog.value = true;
const fid = row.foto_id || row.foto_url;
if (!fid) {
previewError.value = 'ID foto tidak tersedia.';
return;
}
if (String(fid).indexOf('data:image/') === 0) {
previewDataUrl.value = fid;
return;
}
previewLoading.value = true;
try {
const res = await SiwargaAPI.call('getPrivateDriveFile', { file_id: fid });
previewDataUrl.value = (res && res.dataUrl) || '';
} catch (err) {
previewError.value = (err && err.message) || 'Gagal memuat foto selfie.';
} finally {
previewLoading.value = false;
}
}
const gpsConfigDialog = ref(false);
const savingGpsConfig = ref(false);
const detectingPin = ref(false);
const gpsForm = reactive({ enabled: true, strict: false, lat: -6.3080, lng: 106.7365, radius_m: 250, label: '' });
function openGpsConfigDialog() {
Object.assign(gpsForm, {
enabled: gpsConfig.enabled,
strict: gpsConfig.strict,
lat: Number(gpsConfig.lat),
lng: Number(gpsConfig.lng),
radius_m: Number(gpsConfig.radius_m || 250),
label: gpsConfig.label || 'Pos Gerbang Perumahan Griya Kedaung Asri'
});
gpsConfigDialog.value = true;
}
function fillGpsConfigFromCurrentLocation() {
if (!navigator.geolocation) {
$q.notify({ type: 'negative', message: 'Perangkat tidak mendukung GPS.' });
return;
}
detectingPin.value = true;
navigator.geolocation.getCurrentPosition(
(pos) => {
gpsForm.lat = Number(pos.coords.latitude.toFixed(6));
gpsForm.lng = Number(pos.coords.longitude.toFixed(6));
detectingPin.value = false;
$q.notify({ type: 'positive', message: 'Koordinat lokasi Anda berhasil diambil (' + gpsForm.lat + ', ' + gpsForm.lng + ').' });
},
() => {
detectingPin.value = false;
$q.notify({ type: 'negative', message: 'Gagal mengambil GPS. Pastikan izin lokasi aktif di browser.' });
},
{ enableHighAccuracy: true, timeout: 12000 }
);
}
async function saveGpsConfig() {
savingGpsConfig.value = true;
try {
const res = await SiwargaAPI.call('savePresensiConfig', Object.assign({}, gpsForm));
if (res && res.gps) Object.assign(gpsConfig, res.gps);
if (gpsConfig.enabled) {
recomputeGpsDistance();
if (isPetugas.value || showTestPunch.value) detectGpsLocation();
} else {
gpsCurrent.lat = null;
gpsCurrent.lng = null;
gpsCurrent.accuracy = null;
gpsCurrent.distance = null;
gpsCurrent.error = '';
}
$q.notify({ type: 'positive', message: (res && res.message) || 'Pengaturan GPS berhasil disimpan.' });
gpsConfigDialog.value = false;
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal menyimpan pengaturan GPS.' });
} finally {
savingGpsConfig.value = false;
}
}
const rosterDialog = ref(false);
const savingRoster = ref(false);
const rosterKioskForm = ref(true);
const rosterItemsForm = ref([]);
const newPetugasNama = ref('');
const newPetugasUnit = ref('security');
function openRosterDialog() {
rosterKioskForm.value = Boolean(kioskMode.value);
const src = (rosterAll.value && rosterAll.value.length) ? rosterAll.value : petugasList.value;
rosterItemsForm.value = src.map(p => ({
id: p.id || ('PTG-' + Date.now().toString(36)),
nama: p.nama || '',
unit_role: (p.unit_role || p.role) === 'kebersihan' ? 'kebersihan' : 'security',
aktif: p.aktif !== false
}));
newPetugasNama.value = '';
newPetugasUnit.value = 'security';
rosterDialog.value = true;
}
function addRosterItem() {
const nama = String(newPetugasNama.value || '').trim();
if (!nama) {
$q.notify({ type: 'warning', message: 'Isi nama petugas terlebih dahulu.' });
return;
}
rosterItemsForm.value.push({
id: 'PTG-' + Date.now().toString(36).toUpperCase() + '-' + (rosterItemsForm.value.length + 1),
nama: nama,
unit_role: newPetugasUnit.value === 'kebersihan' ? 'kebersihan' : 'security',
aktif: true
});
newPetugasNama.value = '';
}
function removeRosterItem(idx) {
rosterItemsForm.value.splice(idx, 1);
}
async function saveRosterConfig() {
const cleaned = rosterItemsForm.value.filter(x => String(x.nama || '').trim());
if (rosterKioskForm.value && !cleaned.some(x => x.aktif)) {
$q.notify({ type: 'warning', message: 'Tambahkan minimal 1 petugas aktif untuk Mode 1 Akun Bersama.' });
return;
}
savingRoster.value = true;
try {
const res = await SiwargaAPI.call('savePresensiRoster', {
kiosk_mode: rosterKioskForm.value,
roster: cleaned
});
$q.notify({ type: 'positive', message: (res && res.message) || 'Daftar petugas berhasil disimpan.' });
rosterDialog.value = false;
loadPresensi();
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal menyimpan daftar petugas.' });
} finally {
savingRoster.value = false;
}
}
async function loadPresensi() {
loading.value = true;
try {
const res = await SiwargaAPI.call('getPresensiList', { bulan: filterBulan.value });
list.value = (res && res.list) || [];
petugasList.value = (res && res.petugas_list) || [];
rosterAll.value = (res && res.roster_all) || [];
kioskMode.value = res && res.kiosk_mode !== undefined ? Boolean(res.kiosk_mode) : true;
todayDateStr.value = (res && res.today) || getLocalTodayStr();
todayMasuk.value = (res && res.today_masuk) || null;
todayPulang.value = (res && res.today_pulang) || null;
myActiveMasuk.value = (res && res.active_masuk) || null;
isPetugas.value = Boolean(res && res.is_petugas);
canSubmit.value = Boolean(res && res.can_submit);
canManageConfig.value = Boolean(res && res.can_manage_config);
canManageRoster.value = Boolean(res && res.can_manage_roster);
canDelete.value = Boolean(res && res.can_delete);
if (res && res.gps) Object.assign(gpsConfig, res.gps);
recomputeGpsDistance();
if (selectedPetugasId.value && !petugasList.value.some(p => p.id === selectedPetugasId.value)) {
selectedPetugasId.value = '';
}
if (activePetugasObj.value && activePetugasObj.value.active_masuk && activePetugasObj.value.active_masuk.shift) {
selectedShift.value = activePetugasObj.value.active_masuk.shift;
}
if (isPetugas.value) {
if (!useKioskPicker.value) {
selectedShift.value = (myActiveMasuk.value && myActiveMasuk.value.shift)
? myActiveMasuk.value.shift
: suggestDefaultShift(String((props.user && props.user.role) || '').toLowerCase());
}
if (gpsConfig.enabled) detectGpsLocation();
}
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal memuat data presensi.' });
} finally {
loading.value = false;
}
}
function deletePresensi(row) {
$q.dialog({
title: 'Hapus Catatan Presensi?',
message: 'Hapus presensi ' + row.jenis + ' milik ' + row.nama_petugas + ' (' + SiwargaAPI.formatDateID(row.tanggal) + ' ' + row.waktu_wib + ' WIB) beserta foto selfienya di Google Drive?',
cancel: true,
ok: { label: 'Hapus', color: 'negative', unelevated: true }
}).onOk(async () => {
try {
await SiwargaAPI.call('deletePresensiPetugas', { id: row.id });
$q.notify({ type: 'positive', message: 'Data presensi & foto Drive dihapus.' });
loadPresensi();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
}
});
}
const filteredList = computed(() => {
const q = String(searchText.value || '').trim().toLowerCase();
return list.value.filter(r => {
if (!isPetugas.value && filterUnit.value !== 'semua' && r.unit_role !== filterUnit.value) return false;
if (filterJenis.value !== 'Semua' && r.jenis !== filterJenis.value) return false;
if (!q) return true;
return [r.nama_petugas, r.username, r.unit_label, r.shift, r.status_lokasi, r.catatan]
.some(v => String(v || '').toLowerCase().includes(q));
});
});
const rekapViewMode = ref('grouped');
const showPetugasRekap = ref(true);
const HARI_ID = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN_ID = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function formatShortDateSlash(dateStr) {
const s = String(dateStr || '').trim();
const mIso = s.match(/^(\d{4})-(\d{2})-(\d{2})/);
if (mIso) return mIso[3] + '/' + mIso[2] + '/' + mIso[1].slice(2);
const mId = s.match(/^(\d{2})-(\d{2})-(\d{4})/);
if (mId) return mId[1] + '/' + mId[2] + '/' + mId[3].slice(2);
return SiwargaAPI.formatDateID(s) || s || '-';
}
function formatDayNameID(dateStr) {
const mIso = String(dateStr || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
if (!mIso) return '';
const d = new Date(Date.UTC(parseInt(mIso[1], 10), parseInt(mIso[2], 10) - 1, parseInt(mIso[3], 10)));
return HARI_ID[d.getUTCDay()] || '';
}
function formatPeriodeLabelID(ym) {
const m = String(ym || '').trim().match(/^(\d{4})-(\d{2})/);
if (!m) return ym || 'Semua Periode';
const idx = parseInt(m[2], 10) - 1;
return (BULAN_ID[idx] || m[2]) + ' ' + m[1];
}
function formatLongDateID(dateStr) {
const mIso = String(dateStr || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
if (!mIso) return SiwargaAPI.formatDateID(dateStr);
const idx = parseInt(mIso[2], 10) - 1;
return parseInt(mIso[3], 10) + ' ' + (BULAN_ID[idx] || mIso[2]) + ' ' + mIso[1];
}
function formatDurationHM(totalMinutes) {
const mins = Math.round(Number(totalMinutes) || 0);
if (mins <= 0) return '-';
const h = Math.floor(mins / 60);
const m = mins % 60;
if (h === 0) return m + 'm';
if (m === 0) return h + 'j';
return h + 'j ' + m + 'm';
}
function calcLateMinutes(shiftRaw, waktuWib) {
const sl = String(shiftRaw || '').toLowerCase();
const mTime = String(waktuWib || '').trim().match(/^(\d{1,2}):(\d{2})/);
if (!mTime) return 0;
let hh = parseInt(mTime[1], 10);
const mm = parseInt(mTime[2], 10);
let schedMin = null;
if (sl.includes('malam')) {
schedMin = 20 * 60;
if (hh < 5) hh += 24;
} else if (sl.includes('pagi') || sl.includes('kebersihan')) {
schedMin = 8 * 60;
} else {
return 0;
}
const diff = (hh * 60 + mm) - schedMin;
return diff > 15 ? diff : 0;
}
function formatShiftHeading(shiftRaw) {
const s = String(shiftRaw || '').trim();
if (!s) return 'Shift Reguler';
const sl = s.toLowerCase();
if (sl.startsWith('shift ') || sl.startsWith('petugas ')) return s;
if (sl.includes('kebersihan')) return 'Petugas ' + s;
return 'Shift ' + s;
}
function shiftSortRank(shiftRaw) {
const sl = String(shiftRaw || '').toLowerCase();
if (sl.includes('pagi')) return 1;
if (sl.includes('reguler')) return 2;
if (sl.includes('kebersihan')) return 3;
if (sl.includes('siang')) return 4;
if (sl.includes('malam')) return 5;
return 9;
}
function shortTimeWib(t) {
const s = String(t || '').trim();
return s.length >= 5 ? s.substring(0, 5) : (s || '-');
}
function toRecordTimestamp(dateStr, timeStr) {
const mDate = String(dateStr || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
if (!mDate) return 0;
const mTime = String(timeStr || '00:00:00').trim().match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/);
const hh = mTime ? parseInt(mTime[1], 10) : 0;
const mm = mTime ? parseInt(mTime[2], 10) : 0;
const ss = (mTime && mTime[3]) ? parseInt(mTime[3], 10) : 0;
return Date.UTC(parseInt(mDate[1], 10), parseInt(mDate[2], 10) - 1, parseInt(mDate[3], 10), hh, mm, ss);
}
function shiftIsoDateDays(dateStr, deltaDays) {
const m = String(dateStr || '').trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
if (!m) return dateStr;
const d = new Date(Date.UTC(parseInt(m[1], 10), parseInt(m[2], 10) - 1, parseInt(m[3], 10) + deltaDays));
return d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0') + '-' + String(d.getUTCDate()).padStart(2, '0');
}
function formatItemTimeLabel(r, groupTanggal) {
const base = shortTimeWib(r.waktu_wib) + ' WIB';
if (r.tanggal && groupTanggal && r.tanggal !== groupTanggal) {
return base + ' · ' + formatShortDateSlash(r.tanggal).slice(0, 5);
}
return base;
}
function inferPulangFallbackTarget(r) {
const tgl = String(r.tanggal || '').trim() || '0000-00-00';
const unit = String(r.unit_role || '').toLowerCase();
const shiftRaw = String(r.shift || '').trim();
const mHour = String(r.waktu_wib || '').trim().match(/^(\d{1,2}):/);
const hour = mHour ? parseInt(mHour[1], 10) : -1;
if (unit === 'kebersihan' || shiftRaw.toLowerCase().includes('kebersihan')) {
return { tanggal: tgl, shift: 'Kebersihan (08.00 - 16.30)' };
}
if (hour >= 4 && hour <= 11) {
return { tanggal: shiftIsoDateDays(tgl, -1), shift: 'Malam (20.00 - 08.00)' };
}
if (hour >= 15 && hour <= 23) {
return { tanggal: tgl, shift: 'Pagi (08.00 - 20.00)' };
}
return { tanggal: tgl, shift: shiftRaw || 'Reguler' };
}
const presensiAnalytics = computed(() => {
const nowWibMs = Date.now() + (7 * 3600 * 1000);
const allSorted = list.value.slice().sort((a, b) =>
toRecordTimestamp(a.tanggal, a.waktu_wib) - toRecordTimestamp(b.tanggal, b.waktu_wib)
);
const unpairedMasuk = new Map();
const targetById = new Map();
const metaById = new Map();
allSorted.forEach(r => {
const pk = String(r.nama_petugas || r.username || '').trim().toLowerCase();
const ts = toRecordTimestamp(r.tanggal, r.waktu_wib);
const isMasuk = String(r.jenis || '').toLowerCase() === 'masuk';
if (isMasuk) {
const target = {
tanggal: String(r.tanggal || '').trim() || '0000-00-00',
shift: String(r.shift || 'Reguler').trim() || 'Reguler'
};
targetById.set(r.id, target);
const lateMin = calcLateMinutes(target.shift, r.waktu_wib);
const ageMs = nowWibMs - ts;
const mMeta = {
hasPulang: false,
durationMin: 0,
lateMin,
masukTs: ts,
statusPulang: ageMs > (14 * 3600 * 1000) ? 'missing' : 'active'
};
metaById.set(r.id, mMeta);
if (!unpairedMasuk.has(pk)) unpairedMasuk.set(pk, []);
unpairedMasuk.get(pk).push({ id: r.id, ts, target, meta: mMeta });
} else {
const queue = unpairedMasuk.get(pk) || [];
let matchedIdx = -1;
for (let i = queue.length - 1; i >= 0; i--) {
const diff = ts - queue[i].ts;
if (diff > 0 && diff <= 24 * 3600 * 1000) {
matchedIdx = i;
break;
}
}
if (matchedIdx !== -1) {
const matched = queue[matchedIdx];
const durMin = Math.max(1, Math.round((ts - matched.ts) / 60000));
matched.meta.hasPulang = true;
matched.meta.durationMin = durMin;
matched.meta.statusPulang = 'done';
targetById.set(r.id, matched.target);
metaById.set(r.id, { durationMin: durMin, matchedMasukId: matched.id, isPulang: true });
queue.splice(matchedIdx, 1);
} else {
targetById.set(r.id, inferPulangFallbackTarget(r));
metaById.set(r.id, { durationMin: 0, isPulang: true });
}
}
});
const map = new Map();
const ptMap = new Map();
let totalMasuk = 0, totalPulang = 0, totalTelat = 0, totalLupaPulang = 0, totalSedangTugas = 0;
filteredList.value.forEach(r => {
const resolved = targetById.get(r.id) || {
tanggal: String(r.tanggal || '').trim() || '0000-00-00',
shift: String(r.shift || 'Reguler').trim() || 'Reguler'
};
const meta = metaById.get(r.id) || {};
const enriched = Object.assign({}, r, { _meta: meta });
const tgl = resolved.tanggal;
const shiftRaw = resolved.shift;
const key = tgl + '||' + shiftRaw.toLowerCase();
if (!map.has(key)) {
const dayName = formatDayNameID(tgl);
const shortDate = formatShortDateSlash(tgl);
const shiftLabel = formatShiftHeading(shiftRaw);
map.set(key, {
key,
tanggal: tgl,
dayName,
shortDate,
shiftRaw,
shiftLabel,
headerTitle: (dayName ? (dayName + ', ') : '') + shortDate + ' - ' + shiftLabel,
masuk: [],
keluar: [],
pendingPulang: [],
total: 0
});
}
const g = map.get(key);
const isMasuk = String(r.jenis || '').toLowerCase() === 'masuk';
if (isMasuk) {
g.masuk.push(enriched);
totalMasuk++;
} else {
g.keluar.push(enriched);
totalPulang++;
}
g.total++;
const pk = String(r.nama_petugas || r.username || '').trim().toLowerCase();
if (!ptMap.has(pk)) {
ptMap.set(pk, {
key: pk,
nama: r.nama_petugas || r.username || '-',
unit_role: r.unit_role || 'security',
unit_label: r.unit_label || (r.unit_role === 'kebersihan' ? 'Petugas Kebersihan' : 'Security'),
hadir: 0,
pulang: 0,
pagi: 0,
malam: 0,
kebersihan: 0,
lainnya: 0,
totalMenit: 0,
telatCount: 0,
lupaPulangCount: 0,
sedangTugasCount: 0
});
}
const p = ptMap.get(pk);
if (isMasuk) {
p.hadir++;
const sl = String(shiftRaw || '').toLowerCase();
if (sl.includes('pagi')) p.pagi++;
else if (sl.includes('malam')) p.malam++;
else if (sl.includes('kebersihan')) p.kebersihan++;
else p.lainnya++;
if (meta.lateMin > 0) {
p.telatCount++;
totalTelat++;
}
if (!meta.hasPulang) {
if (meta.statusPulang === 'missing') {
p.lupaPulangCount++;
totalLupaPulang++;
} else {
p.sedangTugasCount++;
totalSedangTugas++;
}
}
} else {
p.pulang++;
if (meta.durationMin > 0) p.totalMenit += meta.durationMin;
}
});
const groups = Array.from(map.values());
groups.forEach(g => {
g.masuk.sort((a, b) => toRecordTimestamp(a.tanggal, a.waktu_wib) - toRecordTimestamp(b.tanggal, b.waktu_wib));
g.keluar.sort((a, b) => toRecordTimestamp(a.tanggal, a.waktu_wib) - toRecordTimestamp(b.tanggal, b.waktu_wib));
g.pendingPulang = g.masuk
.filter(r => r._meta && !r._meta.hasPulang)
.map(r => ({
id: r.id,
nama_petugas: r.nama_petugas,
status: r._meta.statusPulang || 'active'
}));
const rowByMasukId = new Map();
const rows = [];
g.masuk.forEach(r => {
const row = {
id: 'm-' + r.id,
nama: r.nama_petugas || r.username || '-',
namaKey: String(r.nama_petugas || r.username || '').trim().toLowerCase(),
masuk: r,
pulang: null,
lateMin: (r._meta && r._meta.lateMin) || 0,
durationMin: 0,
statusPulang: (r._meta && r._meta.statusPulang) || 'active',
sortTs: toRecordTimestamp(r.tanggal, r.waktu_wib)
};
rowByMasukId.set(r.id, row);
rows.push(row);
});
g.keluar.forEach(r => {
let targetRow = (r._meta && r._meta.matchedMasukId) ? rowByMasukId.get(r._meta.matchedMasukId) : null;
if (!targetRow) {
const nk = String(r.nama_petugas || r.username || '').trim().toLowerCase();
targetRow = rows.find(x => x.namaKey === nk && !x.pulang) || null;
}
if (targetRow) {
targetRow.pulang = r;
targetRow.durationMin = (r._meta && r._meta.durationMin) || 0;
targetRow.statusPulang = 'done';
} else {
rows.push({
id: 'p-' + r.id,
nama: r.nama_petugas || r.username || '-',
namaKey: String(r.nama_petugas || r.username || '').trim().toLowerCase(),
masuk: null,
pulang: r,
lateMin: 0,
durationMin: (r._meta && r._meta.durationMin) || 0,
statusPulang: 'done',
sortTs: toRecordTimestamp(r.tanggal, r.waktu_wib)
});
}
});
rows.sort((a, b) => a.sortTs - b.sortTs);
g.rows = rows;
});
groups.sort((a, b) => {
if (a.tanggal !== b.tanggal) return b.tanggal.localeCompare(a.tanggal);
const ra = shiftSortRank(a.shiftRaw);
const rb = shiftSortRank(b.shiftRaw);
if (ra !== rb) return ra - rb;
return a.shiftLabel.localeCompare(b.shiftLabel);
});
const perPetugas = Array.from(ptMap.values()).map(p => {
const parts = [];
if (p.pagi > 0) parts.push(p.pagi + ' Pagi');
if (p.malam > 0) parts.push(p.malam + ' Malam');
if (p.kebersihan > 0) parts.push(p.kebersihan + ' Kebersihan');
if (p.lainnya > 0) parts.push(p.lainnya + ' Lainnya');
return Object.assign({}, p, {
shiftBreakdown: parts.length ? parts.join(', ') : '-',
totalJamLabel: formatDurationHM(p.totalMenit)
});
}).sort((a, b) => {
if (a.unit_role !== b.unit_role) return a.unit_role === 'security' ? -1 : 1;
if (b.hadir !== a.hadir) return b.hadir - a.hadir;
return a.nama.localeCompare(b.nama);
});
return {
groups,
perPetugas,
totals: {
sesi: groups.length,
masuk: totalMasuk,
pulang: totalPulang,
telat: totalTelat,
lupaPulang: totalLupaPulang,
sedangTugas: totalSedangTugas
}
};
});
const groupedDailyPresensi = computed(() => presensiAnalytics.value.groups);
const perPetugasSummary = computed(() => presensiAnalytics.value.perPetugas);
function formatGroupTextBlock(g) {
const lines = [g.headerTitle];
if (!g.rows || !g.rows.length) {
lines.push('- (Belum ada)');
return lines.join('\n');
}
g.rows.forEach(row => {
const masukTxt = row.masuk
? (shortTimeWib(row.masuk.waktu_wib) + ' WIB' + (row.lateMin > 0 ? (' [Telat +' + formatDurationHM(row.lateMin) + ']') : ''))
: '-';
const pulangTxt = row.pulang
? formatItemTimeLabel(row.pulang, g.tanggal)
: (row.statusPulang === 'missing' ? 'Belum absen pulang' : 'Sedang bertugas');
const durTxt = row.durationMin > 0 ? (' · ' + formatDurationHM(row.durationMin)) : '';
lines.push('- ' + row.nama + ' | Masuk: ' + masukTxt + ' | Pulang: ' + pulangTxt + durTxt);
const notes = [];
if (row.masuk && row.masuk.catatan) notes.push('Masuk: ' + row.masuk.catatan);
if (row.pulang && row.pulang.catatan) notes.push('Pulang: ' + row.pulang.catatan);
if (notes.length) lines.push('  Catatan: ' + notes.join(' | '));
});
return lines.join('\n');
}
async function copyRekapWa(singleGroup) {
const targets = singleGroup ? [singleGroup] : groupedDailyPresensi.value;
if (!targets.length) return;
const header = singleGroup ? '' : ('*REKAP PRESENSI PETUGAS SIWARGA GKA*\nPeriode: ' + formatPeriodeLabelID(filterBulan.value) + '\n\n');
const text = header + targets.map(formatGroupTextBlock).join('\n\n');
try {
if (navigator.clipboard && navigator.clipboard.writeText) {
await navigator.clipboard.writeText(text);
} else {
const ta = document.createElement('textarea');
ta.value = text;
ta.style.position = 'fixed';
ta.style.opacity = '0';
document.body.appendChild(ta);
ta.select();
document.execCommand('copy');
document.body.removeChild(ta);
}
$q.notify({ type: 'positive', message: singleGroup ? ('Rekap "' + singleGroup.headerTitle + '" disalin untuk WhatsApp!') : 'Seluruh rekap per hari & shift berhasil disalin untuk WhatsApp!' });
} catch (e) {
$q.notify({ type: 'negative', message: 'Gagal menyalin teks ke clipboard.' });
}
}
const summary = computed(() => {
let masuk = 0, pulang = 0, dalamArea = 0, luarArea = 0, security = 0, kebersihan = 0;
filteredList.value.forEach(r => {
if (r.jenis === 'Masuk') masuk++;
else pulang++;
if (r.status_lokasi === 'Dalam Area') dalamArea++;
else if (r.status_lokasi === 'Di Luar Area') luarArea++;
if (r.unit_role === 'security') security++;
else if (r.unit_role === 'kebersihan') kebersihan++;
});
return { total: filteredList.value.length, masuk, pulang, dalamArea, luarArea, security, kebersihan };
});
const tableColumns = [
{ name: 'waktu', label: 'Tanggal & Jam WIB', field: 'tanggal', align: 'left', sortable: true },
{ name: 'petugas', label: 'Petugas & Unit', field: 'nama_petugas', align: 'left', sortable: true },
{ name: 'jenis', label: 'Jenis & Shift', field: 'jenis', align: 'center', sortable: true },
{ name: 'lokasi', label: 'Validasi GPS (Radius GKA)', field: 'status_lokasi', align: 'left', sortable: true },
{ name: 'catatan', label: 'Catatan', field: 'catatan', align: 'left' },
{ name: 'actions', label: 'Aksi', field: 'id', align: 'right' }
];
function lokasiColor(st) {
if (st === 'Dalam Area') return 'positive';
if (st === 'Di Luar Area') return 'deep-orange-7';
if (st === 'Tanpa GPS') return 'blue-grey-6';
return 'grey-7';
}
function lokasiIcon(st) {
if (st === 'Dalam Area') return 'verified_user';
if (st === 'Di Luar Area') return 'wrong_location';
if (st === 'Tanpa GPS') return 'photo_camera';
return 'gps_off';
}
function loadExtScript(src) {
return new Promise((resolve, reject) => {
const ex = document.querySelector('script[src="' + src + '"]');
if (ex) {
if (ex.dataset.loaded === '1') return resolve();
ex.addEventListener('load', () => resolve(), { once: true });
ex.addEventListener('error', () => reject(new Error('Gagal memuat ' + src)), { once: true });
return;
}
const s = document.createElement('script');
s.src = src;
if (window.SIWARGA_SRI && window.SIWARGA_SRI[src]) {
s.integrity = window.SIWARGA_SRI[src];
s.crossOrigin = 'anonymous';
}
s.async = true;
s.onload = () => { s.dataset.loaded = '1'; resolve(); };
s.onerror = () => reject(new Error('Gagal memuat ' + src));
document.head.appendChild(s);
});
}
async function exportPresensiExcel() {
if (!filteredList.value.length) return;
exportingExcel.value = true;
try {
if (!(window.XLSX && window.XLSX.utils && window.XLSX.writeFile)) {
try { await loadExtScript('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js'); } catch (e) {}
}
const cfg = props.settings || {};
const namaRt = String(cfg.nama_rt || 'RT 009 / RW 004').trim();
const namaLingk = String(cfg.nama_lingkungan || 'Perumahan Griya Kedaung Asri').trim();
const periodeLabel = formatPeriodeLabelID(filterBulan.value);
const cetakLabel = formatLongDateID(getLocalTodayStr()) + ' ' + liveClockText.value.substring(0, 5) + ' WIB';
const fileBase = 'Rekap_Presensi_Petugas_SIWARGA_' + (filterBulan.value || getLocalTodayStr());
const aoaPetugas = [
['RINGKASAN KEHADIRAN PER PETUGAS (SECURITY & PETUGAS KEBERSIHAN)'],
[namaRt + ' · ' + namaLingk + ' | Periode: ' + periodeLabel + ' | Dicetak: ' + cetakLabel],
[],
['No', 'Nama Petugas', 'Unit', 'Total Hadir', 'Rincian Shift', 'Total Pulang', 'Total Jam Kerja', 'Telat (>15m)', 'Belum Absen Pulang', 'Sedang Bertugas']
];
perPetugasSummary.value.forEach((p, idx) => {
aoaPetugas.push([
idx + 1, p.nama, p.unit_label, p.hadir, p.shiftBreakdown, p.pulang,
p.totalJamLabel, p.telatCount, p.lupaPulangCount, p.sedangTugasCount
]);
});
const aoaGrouped = [
['REKAP PRESENSI HARIAN PER SHIFT (SECURITY & PETUGAS KEBERSIHAN)'],
[namaRt + ' · ' + namaLingk + ' | Periode: ' + periodeLabel + ' | Dicetak: ' + cetakLabel],
[],
['No', 'Hari', 'Tanggal', 'Shift', 'Nama Petugas', 'Jam Masuk', 'Keterangan Masuk', 'Jam Pulang', 'Durasi Kerja', 'Status', 'Catatan']
];
let grpRowNo = 0;
groupedDailyPresensi.value.forEach((g) => {
(g.rows || []).forEach((row) => {
grpRowNo++;
const jamMasuk = row.masuk ? (shortTimeWib(row.masuk.waktu_wib) + ' WIB') : '-';
const ketMasuk = row.lateMin > 0 ? ('Telat +' + formatDurationHM(row.lateMin)) : (row.masuk ? 'Tepat Waktu' : '-');
const jamPulang = row.pulang
? formatItemTimeLabel(row.pulang, g.tanggal)
: (row.statusPulang === 'missing' ? 'Belum absen pulang' : 'Sedang bertugas');
const durasi = row.durationMin > 0 ? formatDurationHM(row.durationMin) : (row.statusPulang === 'active' ? 'Berjalan' : '-');
const status = row.pulang ? 'Lengkap' : (row.statusPulang === 'missing' ? 'Belum Pulang' : 'Sedang Bertugas');
const cat = [row.masuk && row.masuk.catatan, row.pulang && row.pulang.catatan].filter(Boolean).join(' | ');
aoaGrouped.push([
grpRowNo, g.dayName || '-', g.shortDate, g.shiftLabel, row.nama,
jamMasuk, ketMasuk, jamPulang, durasi, status, cat || '-'
]);
});
});
const aoaDetail = [
['LOG DETAIL PRESENSI SECURITY & PETUGAS KEBERSIHAN'],
[namaRt + ' · ' + namaLingk + ' | Periode: ' + periodeLabel + ' | Dicetak: ' + cetakLabel],
[],
['No', 'Tanggal', 'Jam WIB', 'Nama Petugas', 'Username', 'Unit', 'Jenis', 'Shift', 'Status Lokasi GPS', 'Jarak (m)', 'Koordinat', 'Ukuran Foto (KB)', 'Catatan']
];
filteredList.value.forEach((r, idx) => {
aoaDetail.push([
idx + 1, SiwargaAPI.formatDateID(r.tanggal), r.waktu_wib, r.nama_petugas, r.username,
r.unit_label, r.jenis, r.shift, r.status_lokasi, r.jarak_meter === '' ? '-' : r.jarak_meter,
(r.gps_lat && r.gps_lng) ? (r.gps_lat + ', ' + r.gps_lng) : '-', r.foto_size_kb || 0, r.catatan || ''
]);
});
if (window.XLSX && window.XLSX.utils && window.XLSX.writeFile) {
const wb = window.XLSX.utils.book_new();
const wsPetugas = window.XLSX.utils.aoa_to_sheet(aoaPetugas);
wsPetugas['!cols'] = [{ wch: 5 }, { wch: 24 }, { wch: 20 }, { wch: 12 }, { wch: 26 }, { wch: 12 }, { wch: 16 }, { wch: 13 }, { wch: 18 }, { wch: 16 }];
wsPetugas['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 9 } }, { s: { r: 1, c: 0 }, e: { r: 1, c: 9 } }];
window.XLSX.utils.book_append_sheet(wb, wsPetugas, 'Ringkasan Petugas');
const wsGroup = window.XLSX.utils.aoa_to_sheet(aoaGrouped);
wsGroup['!cols'] = [{ wch: 5 }, { wch: 10 }, { wch: 11 }, { wch: 28 }, { wch: 22 }, { wch: 13 }, { wch: 18 }, { wch: 22 }, { wch: 14 }, { wch: 16 }, { wch: 26 }];
wsGroup['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 10 } }, { s: { r: 1, c: 0 }, e: { r: 1, c: 10 } }];
window.XLSX.utils.book_append_sheet(wb, wsGroup, 'Rekap Per Hari');
const wsDetail = window.XLSX.utils.aoa_to_sheet(aoaDetail);
wsDetail['!cols'] = [{ wch: 5 }, { wch: 15 }, { wch: 10 }, { wch: 24 }, { wch: 12 }, { wch: 18 }, { wch: 10 }, { wch: 22 }, { wch: 16 }, { wch: 10 }, { wch: 22 }, { wch: 14 }, { wch: 28 }];
wsDetail['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: 12 } }, { s: { r: 1, c: 0 }, e: { r: 1, c: 12 } }];
window.XLSX.utils.book_append_sheet(wb, wsDetail, 'Log Detail');
window.XLSX.writeFile(wb, fileBase + '.xlsx');
$q.notify({ type: 'positive', message: 'File Excel "' + fileBase + '.xlsx" (3 Sheet: Ringkasan Petugas, Rekap Per Hari, Log Detail) berhasil diunduh!' });
} else {
throw new Error('Library Excel tidak dapat dimuat.');
}
} catch (err) {
$q.notify({ type: 'negative', message: 'Gagal export Excel: ' + ((err && err.message) || err) });
} finally {
exportingExcel.value = false;
}
}
async function exportPresensiPdf() {
if (!filteredList.value.length) return;
exportingPdf.value = true;
try {
if (!(window.jspdf && window.jspdf.jsPDF)) {
await loadExtScript('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
}
if (!(window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API && window.jspdf.jsPDF.API.autoTable)) {
await loadExtScript('https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js');
}
const jsPDF = window.jspdf.jsPDF;
const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
const pageW = doc.internal.pageSize.getWidth();
const pageH = doc.internal.pageSize.getHeight();
const cfg = props.settings || {};
const namaRt = String(cfg.nama_rt || 'RT 009 / RW 004').trim();
const namaLingk = String(cfg.nama_lingkungan || 'Perumahan Griya Kedaung Asri').trim();
const kota = String(cfg.kota || 'Tangerang Selatan').trim();
const ketuaRtName = String(cfg.ketua_rt || '').trim();
const periodeLabel = formatPeriodeLabelID(filterBulan.value);
const unitFilterLabel = filterUnit.value === 'security' ? 'Security' : (filterUnit.value === 'kebersihan' ? 'Petugas Kebersihan' : 'Semua Unit');
const tglCetakPanjang = formatLongDateID(getLocalTodayStr());
const jamCetakWib = liveClockText.value ? liveClockText.value.substring(0, 5) : '';
const totals = presensiAnalytics.value.totals;
doc.setFillColor(15, 118, 110);
doc.rect(0, 0, pageW, 23, 'F');
doc.setTextColor(255, 255, 255);
doc.setFont('helvetica', 'bold');
doc.setFontSize(12.5);
doc.text('REKAP PRESENSI SECURITY & PETUGAS KEBERSIHAN', 12, 10);
doc.setFont('helvetica', 'normal');
doc.setFontSize(8.5);
doc.text('SIWARGA GKA · ' + namaRt + ' · ' + namaLingk, 12, 16.5);
doc.setFillColor(240, 253, 250);
doc.setDrawColor(153, 246, 228);
doc.roundedRect(12, 26, pageW - 24, 12.5, 1.5, 1.5, 'FD');
doc.setTextColor(17, 94, 89);
doc.setFont('helvetica', 'bold');
doc.setFontSize(8);
doc.text('Periode: ' + periodeLabel + '   |   Unit: ' + unitFilterLabel + '   |   Dicetak: ' + tglCetakPanjang + (jamCetakWib ? (', ' + jamCetakWib + ' WIB') : ''), 15, 30.8);
doc.setFont('helvetica', 'normal');
doc.setTextColor(51, 65, 85);
doc.setFontSize(7.8);
doc.text(
'Ringkasan: ' + totals.sesi + ' Sesi Shift  ·  ' + totals.masuk + ' Masuk  ·  ' + totals.pulang + ' Pulang  ·  ' +
totals.telat + ' Telat (>15m)  ·  ' + totals.sedangTugas + ' Sedang Bertugas  ·  ' + totals.lupaPulang + ' Belum Absen Pulang',
15, 35.8
);
doc.setFont('helvetica', 'bold');
doc.setFontSize(9.5);
doc.setTextColor(15, 118, 110);
doc.text('A. REKAP PRESENSI HARIAN PER SHIFT', 12, 44.5);
const dailyBody = [];
const dailyRowMeta = [];
groupedDailyPresensi.value.forEach((g, gi) => {
const rows = (g.rows && g.rows.length) ? g.rows : [{ nama: '-', masuk: null, pulang: null, lateMin: 0, durationMin: 0, statusPulang: 'done' }];
const shiftText = (g.dayName ? (g.dayName + ', ') : '') + g.shortDate + '\n' + g.shiftLabel;
rows.forEach((row, ri) => {
const notes = [];
if (row.masuk && row.masuk.catatan) notes.push('Masuk: ' + row.masuk.catatan);
if (row.pulang && row.pulang.catatan) notes.push('Pulang: ' + row.pulang.catatan);
const namaText = notes.length ? (row.nama + '\nCatatan: ' + notes.join('; ')) : row.nama;
let masukText = '-';
if (row.masuk) {
masukText = shortTimeWib(row.masuk.waktu_wib) + ' WIB';
if (row.lateMin > 0) masukText += '\nTelat +' + formatDurationHM(row.lateMin);
if (gpsConfig.enabled && row.masuk.status_lokasi === 'Di Luar Area') masukText += '\n[Luar Area]';
}
let pulangText = '-';
if (row.pulang) {
pulangText = formatItemTimeLabel(row.pulang, g.tanggal);
if (gpsConfig.enabled && row.pulang.status_lokasi === 'Di Luar Area') pulangText += '\n[Luar Area]';
} else if (row.masuk) {
pulangText = row.statusPulang === 'missing' ? 'Belum absen pulang' : 'Sedang bertugas';
}
const durasiText = row.durationMin > 0
? formatDurationHM(row.durationMin)
: (!row.pulang && row.masuk && row.statusPulang === 'active' ? 'Berjalan' : '-');
const cells = [];
if (ri === 0) {
cells.push({ content: String(gi + 1), rowSpan: rows.length, styles: { halign: 'center', valign: 'middle' } });
cells.push({ content: shiftText, rowSpan: rows.length, styles: { fontStyle: 'bold', textColor: [17, 94, 89], valign: 'middle' } });
}
cells.push(namaText);
cells.push(masukText);
cells.push(pulangText);
cells.push(durasiText);
dailyBody.push(cells);
dailyRowMeta.push({
groupIdx: gi,
isLate: row.lateMin > 0,
isMissingPulang: !row.pulang && row.masuk && row.statusPulang === 'missing',
isActive: !row.pulang && row.masuk && row.statusPulang === 'active'
});
});
});
doc.autoTable({
startY: 47,
margin: { left: 12, right: 12, bottom: 16 },
head: [['No', 'Hari, Tanggal & Shift', 'Nama Petugas', 'Jam Masuk', 'Jam Pulang', 'Durasi']],
body: dailyBody,
theme: 'grid',
styles: { fontSize: 8, cellPadding: 2.3, textColor: [30, 41, 59], valign: 'middle', lineColor: [203, 213, 225], lineWidth: 0.25 },
headStyles: { fillColor: [15, 118, 110], textColor: [255, 255, 255], fontStyle: 'bold', valign: 'middle' },
columnStyles: {
0: { cellWidth: 8, halign: 'center' },
1: { cellWidth: 44, fontStyle: 'bold', textColor: [17, 94, 89] },
2: { cellWidth: 37, fontStyle: 'bold' },
3: { cellWidth: 38 },
4: { cellWidth: 38 },
5: { cellWidth: 21, halign: 'center', fontStyle: 'bold', textColor: [49, 46, 129] }
},
didParseCell: (data) => {
if (data.section !== 'body') return;
const meta = dailyRowMeta[data.row.index];
if (!meta) return;
data.cell.styles.fillColor = (meta.groupIdx % 2 === 1) ? [248, 250, 252] : [255, 255, 255];
if (meta.isLate && (data.column.index === 2 || data.column.index === 3)) {
data.cell.styles.textColor = [220, 38, 38];
data.cell.styles.fontStyle = 'bold';
}
if (data.column.index === 4) {
if (meta.isMissingPulang) {
data.cell.styles.textColor = [220, 38, 38];
data.cell.styles.fontStyle = 'bold';
} else if (meta.isActive) {
data.cell.styles.textColor = [37, 99, 235];
data.cell.styles.fontStyle = 'italic';
}
}
if (data.column.index === 5 && meta.isActive) {
data.cell.styles.textColor = [37, 99, 235];
data.cell.styles.fontStyle = 'italic';
}
}
});
let nextY = (doc.lastAutoTable && doc.lastAutoTable.finalY ? doc.lastAutoTable.finalY : 80) + 8;
if (nextY + 28 > pageH - 16) {
doc.addPage();
nextY = 18;
}
doc.setFont('helvetica', 'bold');
doc.setFontSize(9.5);
doc.setTextColor(15, 118, 110);
doc.text('B. RINGKASAN KEHADIRAN PER PETUGAS', 12, nextY);
let sumMenitAll = 0;
perPetugasSummary.value.forEach(p => { sumMenitAll += (p.totalMenit || 0); });
const petugasRows = perPetugasSummary.value.map((p, i) => [
i + 1,
p.nama,
p.unit_label,
p.hadir + 'x (' + p.shiftBreakdown + ')',
p.pulang + 'x',
p.totalJamLabel,
p.telatCount > 0 ? (p.telatCount + 'x') : '0',
p.lupaPulangCount > 0 ? (p.lupaPulangCount + ' belum pulang') : (p.sedangTugasCount > 0 ? 'Sedang tugas' : 'Lengkap')
]);
petugasRows.push([
'', 'TOTAL KESELURUHAN', perPetugasSummary.value.length + ' Petugas',
totals.masuk + 'x Masuk', totals.pulang + 'x', formatDurationHM(sumMenitAll),
totals.telat + 'x', totals.lupaPulang > 0 ? (totals.lupaPulang + ' belum pulang') : 'OK'
]);
doc.autoTable({
startY: nextY + 2.5,
margin: { left: 12, right: 12, bottom: 16 },
head: [['No', 'Nama Petugas', 'Unit', 'Hadir (Rincian Shift)', 'Pulang', 'Total Jam', 'Telat', 'Status Pulang']],
body: petugasRows,
theme: 'grid',
styles: { fontSize: 8, cellPadding: 2.2, textColor: [30, 41, 59], valign: 'middle', lineColor: [203, 213, 225], lineWidth: 0.25 },
headStyles: { fillColor: [15, 118, 110], textColor: [255, 255, 255], fontStyle: 'bold' },
columnStyles: {
0: { cellWidth: 9, halign: 'center' },
1: { cellWidth: 33, fontStyle: 'bold' },
2: { cellWidth: 27 },
3: { cellWidth: 38 },
4: { cellWidth: 14, halign: 'center' },
5: { cellWidth: 21, halign: 'center', fontStyle: 'bold' },
6: { cellWidth: 13, halign: 'center' },
7: { cellWidth: 31, halign: 'center' }
},
didParseCell: (data) => {
if (data.section !== 'body') return;
const isTotalRow = data.row.index === petugasRows.length - 1;
const valStr = String(data.cell.raw || '').trim();
if (isTotalRow) {
data.cell.styles.fillColor = [240, 253, 250];
data.cell.styles.fontStyle = 'bold';
data.cell.styles.textColor = [17, 94, 89];
}
if (data.column.index === 6 && valStr !== '0' && valStr !== '0x') {
data.cell.styles.textColor = [220, 38, 38];
data.cell.styles.fontStyle = 'bold';
}
if (data.column.index === 7) {
if (valStr.toLowerCase().includes('belum pulang')) {
data.cell.styles.textColor = [220, 38, 38];
data.cell.styles.fontStyle = 'bold';
} else if (valStr.toLowerCase().includes('sedang tugas')) {
data.cell.styles.textColor = [37, 99, 235];
}
}
},
alternateRowStyles: { fillColor: [248, 250, 252] }
});
let sigY = (doc.lastAutoTable && doc.lastAutoTable.finalY ? doc.lastAutoTable.finalY : nextY + 30) + 12;
if (sigY + 34 > pageH - 14) {
doc.addPage();
sigY = 22;
}
const leftCenterX = 52;
const rightCenterX = pageW - 52;
doc.setTextColor(30, 41, 59);
doc.setFont('helvetica', 'normal');
doc.setFontSize(8.5);
doc.text(kota + ', ' + tglCetakPanjang, rightCenterX, sigY, { align: 'center' });
doc.text('Disusun oleh,', leftCenterX, sigY + 5, { align: 'center' });
doc.text('Mengetahui,', rightCenterX, sigY + 5, { align: 'center' });
doc.setFont('helvetica', 'bold');
doc.text('Sie Keamanan / Kebersihan', leftCenterX, sigY + 10, { align: 'center' });
doc.text('Ketua ' + namaRt, rightCenterX, sigY + 10, { align: 'center' });
doc.setFont('helvetica', 'bold');
doc.text('( ........................................ )', leftCenterX, sigY + 29, { align: 'center' });
doc.text(ketuaRtName ? ('( ' + ketuaRtName + ' )') : '( ........................................ )', rightCenterX, sigY + 29, { align: 'center' });
const totalPages = doc.internal.getNumberOfPages();
const footerLeft = gpsConfig.enabled
? ('SIWARGA GKA · Laporan Resmi Presensi · GPS: ' + gpsConfig.label + ' (Radius ' + gpsConfig.radius_m + ' m)')
: ('SIWARGA GKA · Laporan Resmi Presensi · Periode ' + periodeLabel);
for (let i = 1; i <= totalPages; i++) {
doc.setPage(i);
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(100, 116, 139);
doc.text(footerLeft, 12, pageH - 6);
doc.text('Halaman ' + i + ' dari ' + totalPages, pageW - 12, pageH - 6, { align: 'right' });
}
const pdfName = 'Rekap_Presensi_Harian_SIWARGA_' + (filterBulan.value || getLocalTodayStr()) + '.pdf';
doc.save(pdfName);
$q.notify({ type: 'positive', message: 'Laporan PDF "' + pdfName + '" berhasil diunduh!' });
} catch (err) {
$q.notify({ type: 'negative', message: 'Gagal export PDF: ' + ((err && err.message) || err) });
} finally {
exportingPdf.value = false;
}
}
watch(() => props.user && ((props.user.id || '') + ':' + (props.user.role || '')), () => {
loadPresensi();
});
onMounted(() => {
updateLiveClock();
clockTimer = setInterval(updateLiveClock, 1000);
loadPresensi();
});
onUnmounted(() => {
if (clockTimer) clearInterval(clockTimer);
stopCameraStream();
});
return {
loading, submitting, exportingExcel, exportingPdf, showTestPunch,
list, petugasList, rosterAll, kioskMode, selectedPetugasId, todayDateStr, todayMasuk, todayPulang,
useKioskPicker, activePetugasObj, activeTargetNama, activeTargetUnitLabel, effectiveTodayMasuk, effectiveTodayPulang, effectiveActiveMasuk, selectKioskPetugas,
isPetugas, canSubmit, canManageConfig, canManageRoster, canDelete, gpsConfig,
filterBulan, filterUnit, filterJenis, searchText,
liveClockText, liveDateText, unitLabelSelf, visibleShiftOptions, selectedShift,
gpsLoading, gpsStatusColor, gpsStatusIcon, gpsStatusTitle, gpsStatusSubtitle, gpsStatusBannerStyle, detectGpsLocation,
selfieDialog, captureJenis, captureCatatan, cameraVideoRef, nativeCameraInputRef,
cameraActive, cameraError, capturedPreview, capturedPayload, capturedSizeKb,
openSelfieDialog, captureFromVideo, triggerNativeCamera, onNativeCameraPicked, retakeSelfie, stopCameraStream, submitPresensi,
previewDialog, previewItem, previewLoading, previewDataUrl, previewError, openSelfiePreview,
gpsConfigDialog, savingGpsConfig, detectingPin, gpsForm, openGpsConfigDialog, fillGpsConfigFromCurrentLocation, saveGpsConfig,
rosterDialog, savingRoster, rosterKioskForm, rosterItemsForm, newPetugasNama, newPetugasUnit, openRosterDialog, addRosterItem, removeRosterItem, saveRosterConfig,
filteredList, rekapViewMode, showPetugasRekap, groupedDailyPresensi, perPetugasSummary, shortTimeWib, formatItemTimeLabel, formatDurationHM, copyRekapWa, summary, tableColumns, lokasiColor, lokasiIcon,
loadPresensi, deletePresensi, exportPresensiExcel, exportPresensiPdf,
formatDateID: SiwargaAPI.formatDateID
};
}
};