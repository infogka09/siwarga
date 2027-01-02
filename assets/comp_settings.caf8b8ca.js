window.CompSettings = {
props: ['user', 'settings'],
emits: ['settings-updated', 'impersonate-started'],
template: `
<div><div class="text-h6 text-weight-bold text-grey-9 q-mb-xs">Pengaturan RT &amp; Manajemen Akun</div><div class="text-caption text-grey-6 q-mb-md">Konfigurasi identitas kop surat, rekening kas RT, nominal IPL default, dan akun pengguna</div><q-card flat class="surface-card"><q-tabs v-model="tab" dense align="left" active-color="teal-8" indicator-color="teal-8" class="text-grey-7 q-px-md q-pt-sm"><q-tab v-if="isSuperadmin" name="menus" icon="widgets" label="Kontrol Menu (Superadmin)" /><q-tab v-if="isSettingsTabVisible('tab_profile')" name="profile" icon="home_work"><div class="row items-center no-wrap q-gutter-xs"><span>Identitas RT &amp; Keuangan</span><q-badge v-if="isSuperadmin && !isFeatureActive('tab_profile')" color="grey-6" style="font-size: 10px;">OFF</q-badge></div></q-tab><q-tab v-if="isSettingsTabVisible('tab_push')" name="push" icon="notifications_active"><div class="row items-center no-wrap q-gutter-xs"><span>Push Notif HP</span><q-badge v-if="isSuperadmin && !isFeatureActive('tab_push')" color="grey-6" style="font-size: 10px;">OFF</q-badge></div></q-tab><q-tab v-if="isSettingsTabVisible('email_notif_ipl')" name="email_ipl" icon="mark_email_read"><div class="row items-center no-wrap q-gutter-xs"><span>Notif Email IPL</span><q-badge v-if="isSuperadmin && !isFeatureActive('email_notif_ipl')" color="grey-6" style="font-size: 10px;">OFF</q-badge></div></q-tab><q-tab v-if="isSettingsTabVisible('tab_whatsapp')" name="whatsapp" icon="chat"><div class="row items-center no-wrap q-gutter-xs"><span>WhatsApp API</span><q-badge v-if="isSuperadmin && !isFeatureActive('tab_whatsapp')" color="grey-6" style="font-size: 10px;">OFF</q-badge></div></q-tab><q-tab v-if="isSettingsTabVisible('tab_users')" name="users" icon="manage_accounts"><div class="row items-center no-wrap q-gutter-xs"><span>Akun Pengguna ({{ activeHouseTotal }})</span><q-badge v-if="isSuperadmin && !isFeatureActive('tab_users')" color="grey-6" style="font-size: 10px;">OFF</q-badge></div></q-tab><q-tab v-if="isSettingsTabVisible('tab_archive')" name="archive" icon="inventory_2"><div class="row items-center no-wrap q-gutter-xs"><span>Arsip &amp; Kapasitas DB</span><q-badge v-if="isSuperadmin && !isFeatureActive('tab_archive')" color="grey-6" style="font-size: 10px;">OFF</q-badge></div></q-tab></q-tabs><q-separator /><div v-if="!isSuperadmin && !hasAnyVisibleSettingsTab" class="q-pa-lg text-center"><q-icon name="lock_outline" size="48px" color="grey-5" class="q-mb-sm" /><div class="text-subtitle1 text-weight-bold text-grey-8">Menu Pengaturan Tidak Aktif</div><div class="text-caption text-grey-6">Seluruh tab pengaturan saat ini dinonaktifkan oleh Superadmin sesuai paket layanan yang berlaku.</div></div><q-tab-panels v-else v-model="tab" animated><q-tab-panel v-if="isSuperadmin" name="menus" class="q-pa-md"><q-banner rounded class="bg-deep-purple-1 text-deep-purple-10 q-mb-md"><template #avatar><q-icon name="security" color="deep-purple-8" /></template><div class="text-weight-bold">Akses Eksklusif Superadmin — Kontrol Visibilitas &amp; Ubah Nama Menu</div><div class="text-caption">
Anda dapat <strong>mengubah nama menu &amp; judul grup sidebar</strong>, mematikan toggle <strong>Aktif</strong> untuk menonaktifkan modul secara global, atau mengatur centang peran (<strong>Bendahara</strong>, <strong>Warga</strong>, serta peran pengurus RT lainnya).
</div></q-banner><div class="q-pa-md rounded-borders q-mb-md bg-white" style="border: 1px solid #cbd5e1;"><div class="row items-center justify-between q-mb-xs q-gutter-xs"><div class="text-subtitle2 text-weight-bold text-grey-9 row items-center q-gutter-xs"><q-icon name="palette" color="teal-8" size="20px" /><span>Tema Warna Aplikasi</span></div><q-badge color="deep-purple-8">Khusus Superadmin</q-badge></div><div class="text-caption text-grey-7 q-mb-sm">
Pilih skema warna utama aplikasi untuk seluruh halaman (termasuk layar Login, sidebar, tombol, dan aplikasi HP). Klik warna untuk <strong>pratinjau langsung</strong>, lalu tekan <strong>Simpan Tema Warna</strong> agar aktif bagi seluruh warga &amp; pengurus.
</div><div class="row q-col-gutter-sm q-mb-sm"><div v-for="tp in themePresets" :key="tp.code" class="col-6 col-sm-4 col-md-3"><div
class="theme-swatch-card row items-center no-wrap q-gutter-sm"
:class="{ 'is-selected': themeDraft.preset === tp.code }"
@click="selectThemePreset(tp.code)"
><div
class="flex flex-center text-white shadow-1"
:style="{ width: '32px', height: '32px', borderRadius: '50%', background: 'linear-gradient(135deg, ' + tp.primary + ', ' + tp.dark + ')', flexShrink: 0 }"
><q-icon v-if="themeDraft.preset === tp.code" name="check" size="18px" /></div><div style="min-width: 0;"><div class="text-caption text-weight-bold text-grey-9 ellipsis">{{ tp.name }}</div><div class="text-grey-6 ellipsis" style="font-size: 11px;">{{ tp.desc }}</div></div></div></div></div><div class="q-pa-sm rounded-borders bg-grey-1 row items-center justify-between q-col-gutter-sm q-mb-sm" style="border: 1px dashed #cbd5e1;"><div class="col-12 col-sm row items-center q-gutter-sm"><input
type="color"
:value="themeCustomHexPicker"
@input="onPickCustomThemeColor($event.target.value)"
style="width: 38px; height: 34px; border: 1px solid #cbd5e1; border-radius: 8px; padding: 2px; background: #fff; cursor: pointer;"
title="Pilih warna kustom"
/><div><div class="text-caption text-weight-bold text-grey-9">
Warna Kustom Perumahan (HEX)
<q-badge v-if="themeDraft.preset === 'custom'" color="deep-purple-8" class="q-ml-xs">Dipilih</q-badge></div><div class="text-grey-6" style="font-size: 11px;">Cocok untuk menyesuaikan warna persis dengan logo perumahan klien</div></div></div><div class="col-12 col-sm-auto row items-center q-gutter-xs"><q-input
v-model="themeDraft.custom_primary"
outlined dense bg-color="white"
placeholder="#0f766e"
style="width: 120px;"
maxlength="7"
@update:model-value="onInputCustomThemeHex"
/></div></div><div class="row items-center justify-between q-gutter-xs"><div class="row items-center q-gutter-xs"><q-btn outline dense no-caps size="sm" color="grey-8" icon="restart_alt" label="Reset Teal Bawaan" class="q-px-sm" @click="resetThemeDefault" /><q-btn v-if="themeHasUnsavedChanges" flat dense no-caps size="sm" color="negative" icon="undo" label="Batal Pratinjau" @click="revertThemePreview" /></div><q-btn unelevated dense no-caps color="deep-purple-8" icon="save" label="Simpan Tema Warna" class="q-px-md" :loading="savingTheme" @click="saveAppTheme" /></div></div><div class="q-pa-md rounded-borders q-mb-md" style="background: var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-border, #99f6e4);"><div class="row items-center justify-between q-mb-xs"><div class="text-subtitle2 text-weight-bold text-teal-10 row items-center q-gutter-xs"><q-icon name="tune" color="teal-8" size="20px" /><span>Aktivasi Tab Pengaturan &amp; Modul Tambahan (Paket Penjualan)</span></div><q-badge color="deep-purple-8">Khusus Superadmin</q-badge></div><div class="text-caption text-grey-8 q-mb-sm">
Aktifkan atau nonaktifkan tab di halaman Pengaturan (<strong>Identitas RT &amp; Keuangan</strong>, <strong>Push Notif HP</strong>, <strong>WhatsApp API</strong>, <strong>Akun Pengguna</strong>) serta modul tambahan (<strong>Program Kerja Divisi</strong>, <strong>Presensi Petugas</strong>) sesuai paket kesepakatan harga. Jika dimatikan (<strong>OFF</strong>), tab/fitur disembunyikan dari Ketua RT, Pengurus &amp; Warga dan diblokir di server.
</div><q-list bordered separator class="rounded-borders bg-white"><q-item v-for="ft in featureToggleItems" :key="ft.key" class="q-py-sm"><q-item-section avatar><q-avatar :color="isFeatureActive(ft.key) ? 'teal-1' : 'grey-3'" :text-color="isFeatureActive(ft.key) ? 'teal-9' : 'grey-6'" :icon="ft.icon" size="38px" /></q-item-section><q-item-section><q-item-label class="text-weight-bold text-grey-9 row items-center q-gutter-xs"><span>{{ ft.label }}</span><q-badge :color="isFeatureActive(ft.key) ? 'positive' : 'grey-6'">
{{ isFeatureActive(ft.key) ? 'Aktif' : 'Nonaktif' }}
</q-badge><q-badge outline :color="ft.category === 'Tab Pengaturan' ? 'teal-8' : 'indigo-8'" style="font-size: 10px;">
{{ ft.category }}
</q-badge></q-item-label><q-item-label caption class="text-grey-7">{{ ft.desc }}</q-item-label><div v-if="ft.key === 'tab_archive' && isFeatureActive('tab_archive')" class="row wrap items-center q-gutter-xs q-mt-xs"><span class="text-caption text-weight-medium text-teal-9">Hak akses peran:</span><q-chip dense size="sm" color="deep-purple-8" text-color="white" icon="verified_user">Superadmin</q-chip><q-chip
dense clickable size="sm"
:outline="!isArchiveRoleAllowed('bendahara')"
:color="isArchiveRoleAllowed('bendahara') ? 'indigo-8' : 'grey-5'"
:text-color="isArchiveRoleAllowed('bendahara') ? 'white' : 'grey-7'"
:icon="isArchiveRoleAllowed('bendahara') ? 'check' : 'close'"
@click="toggleArchiveRole('bendahara')"
>
Bendahara
</q-chip><q-chip
v-for="cr in customRoles"
:key="'arch-' + cr.code"
dense clickable size="sm"
:outline="!isArchiveRoleAllowed(cr.code)"
:color="isArchiveRoleAllowed(cr.code) ? (cr.color || 'teal-8') : 'grey-5'"
:text-color="isArchiveRoleAllowed(cr.code) ? 'white' : 'grey-7'"
:icon="isArchiveRoleAllowed(cr.code) ? 'check' : 'close'"
@click="toggleArchiveRole(cr.code)"
>
{{ cr.label }}
</q-chip></div><div v-if="ft.key === 'login_as' && isFeatureActive('login_as')" class="row wrap items-center q-gutter-xs q-mt-xs"><span class="text-caption text-weight-medium text-deep-purple-9">Hak akses peran:</span><q-chip dense size="sm" color="deep-purple-8" text-color="white" icon="verified_user">Superadmin (Selalu Aktif)</q-chip><q-chip
v-for="cr in adminCustomRoleOptions"
:key="'las-' + cr.code"
dense clickable size="sm"
:outline="!isLoginAsRoleAllowed(cr.code)"
:color="isLoginAsRoleAllowed(cr.code) ? (cr.color || 'teal-8') : 'grey-5'"
:text-color="isLoginAsRoleAllowed(cr.code) ? 'white' : 'grey-7'"
:icon="isLoginAsRoleAllowed(cr.code) ? 'check' : 'close'"
@click="toggleLoginAsRole(cr.code)"
>
{{ cr.label }}
</q-chip></div></q-item-section><q-item-section side><q-toggle
v-model="menuState._features[ft.key]"
color="deep-purple-8"
:label="isFeatureActive(ft.key) ? 'ON' : 'OFF'"
left-label
/></q-item-section></q-item></q-list></div><div class="q-pa-md rounded-borders bg-grey-1 q-mb-md" style="border: 1px solid #e2e8f0;"><div class="text-subtitle2 text-weight-bold text-teal-9 q-mb-sm">Nama Grup Sidebar &amp; Dashboard</div><div class="row q-col-gutter-sm"><div class="col-12 col-sm-4"><q-input v-model="menuState.dashboard.label" outlined dense bg-color="white" label="Nama Menu Dashboard" /></div><div class="col-12 col-sm-4"><q-input v-model="menuState._groups.portal" outlined dense bg-color="white" label="Judul Grup 1 (Menu Utama)" /></div><div class="col-12 col-sm-4"><q-input v-model="menuState._groups.finance" outlined dense bg-color="white" label="Judul Grup 2 (Keuangan)" /></div></div></div><div class="q-mb-md" v-for="group in menuGroups" :key="group.title"><div class="text-subtitle2 text-weight-bold text-teal-9 q-mb-sm text-uppercase">{{ group.groupKey ? menuState._groups[group.groupKey] : group.title }}</div><q-list bordered separator class="rounded-borders bg-white"><q-item v-for="m in group.items" :key="m.key" class="q-py-sm"><q-item-section avatar><q-avatar :color="menuState[m.key].enabled ? 'teal-1' : 'grey-3'" :text-color="menuState[m.key].enabled ? 'teal-9' : 'grey-6'" :icon="m.icon" size="38px" /></q-item-section><q-item-section><div class="row items-center q-col-gutter-sm"><div class="col-12 col-sm-6"><q-input
v-model="menuState[m.key].label"
outlined dense
bg-color="white"
:label="'Nama Menu (' + m.defaultLabel + ')'"
><template #append><q-badge :color="menuState[m.key].enabled ? 'positive' : 'grey-6'">
{{ menuState[m.key].enabled ? 'Aktif' : 'Nonaktif' }}
</q-badge></template></q-input></div><div class="col-12 col-sm-6"><div class="text-caption text-grey-6">{{ m.desc }}</div><div class="row items-center q-gutter-sm q-mt-xs" v-if="menuState[m.key].enabled"><span class="text-caption text-grey-7">Tampil:</span><q-checkbox dense size="sm" v-model="menuState[m.key].roles" val="bendahara" label="Bendahara" color="indigo-8" /><q-checkbox v-if="m.key !== 'finance_verif'" dense size="sm" v-model="menuState[m.key].roles" val="warga" label="Warga" color="blue-grey-8" /></div><div class="row items-center q-gutter-xs q-mt-xs" v-if="menuState[m.key].enabled && customRoles.length"><span class="text-caption text-grey-6">Peran kustom:</span><q-chip
v-for="cr in customRoles"
:key="m.key + '_' + cr.code"
clickable dense size="sm"
:outline="!isCustomRoleAllowed(m.key, cr)"
:color="isCustomRoleAllowed(m.key, cr) ? cr.color : 'grey-5'"
:text-color="isCustomRoleAllowed(m.key, cr) ? 'white' : 'grey-7'"
:icon="isCustomRoleAllowed(m.key, cr) ? 'check' : 'close'"
@click="toggleCustomRoleMenu(m.key, cr)"
>
{{ cr.label }}
</q-chip></div></div></div></q-item-section><q-item-section side><q-toggle v-model="menuState[m.key].enabled" color="deep-purple-8" :label="menuState[m.key].enabled ? 'ON' : 'OFF'" left-label /></q-item-section></q-item></q-list></div><div class="q-pa-md rounded-borders bg-teal-1 q-mb-md" style="border: 1px solid var(--siwarga-primary-border, #99f6e4);"><div class="text-subtitle2 text-weight-bold text-teal-10 q-mb-xs">Hak Akses Pengelolaan Keuangan &amp; IPL</div><div class="text-caption text-grey-8 q-mb-sm">
Tentukan peran yang boleh <strong>melihat seluruh tagihan IPL warga, Generate Tagihan, kirim pengingat WA, Verifikasi Bayar IPL, serta mencatat/edit/hapus Kas &amp; Pos Anggaran</strong>. Peran yang tidak dipilih (misal <em>Sekretaris</em>) tetap dapat mengelola Data Warga, Surat, Informasi &amp; Kegiatan, namun di menu IPL hanya melihat tagihan rumahnya sendiri dan Arus Kas bersifat lihat saja (Superadmin selalu diizinkan):
</div><div class="row wrap items-center q-gutter-md"><q-checkbox dense size="sm" :model-value="true" disable label="Superadmin (Selalu Aktif)" color="deep-purple-8" /><q-checkbox dense size="sm" v-model="menuState._permissions.finance_manage_roles" val="bendahara" label="Bendahara RT" color="indigo-8" /></div><div v-if="customRoles.length" class="row wrap items-center q-gutter-xs q-mt-sm"><span class="text-caption text-grey-7 q-mr-xs">Peran kustom:</span><q-chip
v-for="cr in customRoles"
:key="'fin-' + cr.code"
dense
clickable
size="sm"
:outline="!isFinanceManageRoleAllowed(cr.code)"
:color="isFinanceManageRoleAllowed(cr.code) ? (cr.color || 'teal-8') : 'grey-5'"
:text-color="isFinanceManageRoleAllowed(cr.code) ? 'white' : 'grey-7'"
:icon="isFinanceManageRoleAllowed(cr.code) ? 'check' : 'block'"
@click="toggleFinanceManageRole(cr.code)"
>
{{ cr.label }}
</q-chip></div></div><div class="q-pa-md rounded-borders bg-amber-1 q-mb-md" style="border: 1px solid #fcd34d;"><div class="text-subtitle2 text-weight-bold text-amber-10 q-mb-xs">Hak Akses Revisi / Verifikasi Ulang IPL</div><div class="text-caption text-grey-8 q-mb-sm">
Tentukan peran yang boleh membatalkan hasil verifikasi (<em>Lunas / Ditolak</em>) di tab <strong>Riwayat Verifikasi</strong> jika terjadi kesalahan klik (Superadmin selalu diizinkan):
</div><div class="row items-center q-gutter-md"><q-checkbox dense size="sm" :model-value="true" disable label="Superadmin (Selalu Aktif)" color="deep-purple-8" /><q-checkbox dense size="sm" v-model="menuState._permissions.verif_revisi_roles" val="admin" label="Ketua RT / Pengurus Inti" color="teal-8" /><q-checkbox dense size="sm" v-model="menuState._permissions.verif_revisi_roles" val="bendahara" label="Bendahara RT" color="indigo-8" /></div></div><div class="q-pa-md rounded-borders q-mb-md" style="background: #f5f3ff; border: 1px solid #ddd6fe;"><div class="text-subtitle2 text-weight-bold text-deep-purple-9 q-mb-xs">Hak Akses Upload TTD &amp; Stempel Laporan</div><div class="text-caption text-grey-8 q-mb-sm">
Tentukan peran yang boleh mengunggah / mengubah <strong>TTD Ketua RT, Sekretaris, Bendahara, dan Stempel RT</strong> di menu <strong>Laporan</strong> (Superadmin selalu diizinkan):
</div><div class="row wrap items-center q-gutter-md"><q-checkbox dense size="sm" :model-value="true" disable label="Superadmin (Selalu Aktif)" color="deep-purple-8" /><q-checkbox dense size="sm" v-model="menuState._permissions.report_ttd_roles" val="bendahara" label="Bendahara RT" color="indigo-8" /></div><div v-if="customRoles.length" class="row wrap items-center q-gutter-xs q-mt-sm"><span class="text-caption text-grey-7 q-mr-xs">Peran kustom:</span><q-chip
v-for="cr in customRoles"
:key="'ttd-' + cr.code"
dense
clickable
size="sm"
:outline="!isReportTtdRoleAllowed(cr.code)"
:color="isReportTtdRoleAllowed(cr.code) ? (cr.color || 'deep-purple-7') : 'grey-5'"
:text-color="isReportTtdRoleAllowed(cr.code) ? 'white' : 'grey-7'"
:icon="isReportTtdRoleAllowed(cr.code) ? 'check' : 'block'"
@click="toggleReportTtdRole(cr.code)"
>
{{ cr.label }}
</q-chip></div></div><div class="q-pa-md rounded-borders q-mb-md" style="background: #eef2ff; border: 1px solid #c7d2fe;"><div class="text-subtitle2 text-weight-bold text-indigo-10 q-mb-xs">Hak Akses Edit Program Kerja Divisi</div><div class="text-caption text-grey-8 q-mb-sm"><strong>Hanya Ketua RT dan Superadmin</strong> yang dapat melihat &amp; mengedit program kerja <strong>semua divisi</strong>. <strong>Bendahara</strong> otomatis dapat <strong>melihat seluruh ajuan dana semua divisi</strong> (tidak bisa mengedit divisi lain). Masing-masing divisi di bawah ini yang aktif dapat membuat, mengedit, dan menghapus <strong>hanya program kerja divisinya sendiri</strong>:
</div><div class="row wrap items-center q-gutter-md q-mb-sm"><q-checkbox dense size="sm" :model-value="true" disable label="Superadmin (Lihat & Edit Semua Divisi)" color="deep-purple-8" /><q-checkbox dense size="sm" :model-value="true" disable label="Ketua RT (Lihat & Edit Semua Divisi)" color="teal-8" /><q-checkbox dense size="sm" :model-value="true" disable label="Bendahara (Lihat Semua Ajuan Dana · Tidak Bisa Edit Divisi Lain)" color="indigo-8" /></div><div class="row wrap items-center q-gutter-xs"><span class="text-caption text-grey-7 q-mr-xs">Hak edit divisi masing-masing:</span><q-chip
v-for="divRole in prokerDivisionRoleOptions"
:key="'proker-edit-' + divRole.code"
dense
clickable
size="sm"
:outline="!isProkerDivEditAllowed(divRole.code)"
:color="isProkerDivEditAllowed(divRole.code) ? (divRole.color || 'indigo-8') : 'grey-5'"
:text-color="isProkerDivEditAllowed(divRole.code) ? 'white' : 'grey-7'"
:icon="isProkerDivEditAllowed(divRole.code) ? 'check' : 'block'"
@click="toggleProkerDivEdit(divRole.code)"
>
{{ divRole.label }}
</q-chip></div></div><div class="row justify-between items-center q-mt-md q-gutter-sm"><q-btn outline color="grey-8" icon="restart_alt" label="Aktifkan Semua (Default)" @click="resetMenuDefaults" /><q-btn unelevated color="deep-purple-8" icon="save" label="Simpan Konfigurasi Menu" :loading="savingMenus" @click="saveMenuConfig" /></div></q-tab-panel><q-tab-panel v-if="isSettingsTabVisible('tab_profile')" name="profile" class="q-pa-md"><q-form @submit.prevent="saveProfile" class="row q-col-gutter-md"><div class="col-12"><div class="q-pa-md rounded-borders bg-grey-1 row items-center q-col-gutter-md" style="border: 1px dashed #cbd5e1;"><div class="col-auto"><siwarga-logo :src="logoPreview || form.logo_url" :size="72" variant="color" /></div><div class="col-12 col-sm"><div class="text-subtitle2 text-weight-bold text-grey-9">Logo Perumahan / RT</div><div class="text-caption text-grey-7 q-mb-sm">
Logo bawaan menggunakan emblem <strong>GKA</strong>. Anda dapat menggantinya kapan saja dengan file gambar (PNG, JPG, SVG, WEBP).
</div><div class="row items-center q-gutter-sm"><q-file
v-model="logoFile"
outlined dense clearable
bg-color="white"
accept=".png,.jpg,.jpeg,.webp,.svg"
label="Pilih File Logo Baru"
style="min-width: 240px;"
@update:model-value="onPickLogo"
><template #prepend><q-icon name="image" color="teal-8" /></template></q-file><q-btn
v-if="logoPreview || form.logo_url"
outline dense color="grey-8" icon="restart_alt"
label="Reset ke Logo GKA"
@click="resetLogo"
/></div></div></div></div><div class="col-12 col-sm-6"><q-input v-model="form.nama_rt" outlined dense label="Nama RT / RW" /></div><div class="col-12 col-sm-6"><q-input v-model="form.nama_lingkungan" outlined dense label="Nama Perumahan / Lingkungan" /></div><div class="col-12 col-sm-6"><q-input v-model="form.kelurahan" outlined dense label="Kelurahan & Kecamatan" /></div><div class="col-12 col-sm-6"><q-input v-model="form.kota" outlined dense label="Kota / Kabupaten" /></div><div class="col-12 col-sm-8"><q-input v-model="form.alamat_sekretariat" outlined dense label="Alamat Sekretariat RT (Kop Surat Domisili &amp; Pengantar)" placeholder="Griya Kedaung Asri Blok B13 RT. 009 RW. 004" /></div><div class="col-12 col-sm-4"><q-input v-model="form.kode_pos" outlined dense label="Kode Pos" placeholder="15414" /></div><div class="col-12 col-sm-3"><q-input v-model="form.ketua_rw" outlined dense label="Nama Ketua RW (Surat)" placeholder="FIRMAN SUSANTO" /></div><div class="col-12 col-sm-3"><q-input v-model="form.ketua_rt" outlined dense label="Nama Ketua RT" /></div><div class="col-12 col-sm-3"><q-input v-model="form.sekretaris_rt" outlined dense label="Nama Sekretaris RT" /></div><div class="col-12 col-sm-3"><q-input v-model="form.bendahara_rt" outlined dense label="Nama Bendahara RT" /></div><div class="col-12 col-sm-4"><q-input
:model-value="formatRibuan(form.nominal_ipl_default, false)"
@update:model-value="v => form.nominal_ipl_default = v === '' ? '' : String(parseRibuan(v))"
@input="e => syncRibuanDom(e, false)"
inputmode="numeric"
prefix="Rp"
class="mono-num"
outlined dense
label="Nominal IPL Default (Rp)"
/></div><div class="col-12 col-sm-4"><q-input v-model="form.jatuh_tempo_hari" type="number" outlined dense label="Tanggal Jatuh Tempo Tiap Bulan" /></div><div class="col-12 col-sm-4"><q-input
:model-value="formatRibuan(form.saldo_awal_kas, false)"
@update:model-value="v => form.saldo_awal_kas = v === '' ? '' : String(parseRibuan(v))"
@input="e => syncRibuanDom(e, false)"
inputmode="numeric"
prefix="Rp"
class="mono-num"
outlined dense
label="Saldo Awal Pembukuan Kas (Rp)"
/></div><div class="col-12"><div class="q-pa-md rounded-borders bg-grey-1" style="border: 1px solid #cbd5e1;"><div class="row items-center justify-between q-mb-sm q-gutter-sm"><div><div class="text-subtitle2 text-weight-bold text-teal-9">Rekening Resmi Kas RT ({{ bankAccounts.length }})</div><div class="text-caption text-grey-7">Anda dapat menambahkan lebih dari 1 rekening bank atau e-wallet (misal BCA, Mandiri, BRI, BSI).</div></div><q-btn outline dense color="teal-8" icon="add" label="Tambah Rekening" @click="addBankAccount" /></div><div class="q-gutter-sm"><div
v-for="(acc, idx) in bankAccounts"
:key="idx"
class="q-pa-sm rounded-borders bg-white row q-col-gutter-sm items-center"
style="border: 1px solid #e2e8f0;"
><div class="col-12 col-sm-3"><q-input v-model="acc.bank" outlined dense label="Nama Bank / E-Wallet" placeholder="Bank BCA" /></div><div class="col-12 col-sm-3"><q-input v-model="acc.norek" outlined dense label="Nomor Rekening" placeholder="1234-5678-90" /></div><div class="col-12 col-sm-4"><q-input v-model="acc.atas_nama" outlined dense label="Atas Nama" placeholder="Kas RT 009 GKA" /></div><div class="col-12 col-sm-2 row items-center justify-end no-wrap q-gutter-xs"><q-toggle v-model="acc.aktif" dense color="teal-8"><q-tooltip>{{ acc.aktif ? 'Aktif (tampil ke warga)' : 'Nonaktif (disembunyikan)' }}</q-tooltip></q-toggle><q-btn
flat dense round size="sm" icon="delete" color="negative"
:disable="bankAccounts.length <= 1"
@click="removeBankAccount(idx)"
><q-tooltip>Hapus Rekening</q-tooltip></q-btn></div></div></div></div></div><div class="col-12 col-sm-4"><q-input v-model="form.qris_info" outlined dense label="Keterangan QRIS" /></div><div class="col-12 col-sm-4"><q-input v-model="form.kontak_darurat" outlined dense label="Kontak Darurat / Pos Keamanan" /></div><div class="col-12 col-sm-4"><q-input
v-model="form.idle_timeout_minutes"
type="number"
min="0"
max="120"
outlined dense
label="Auto-Logout Tanpa Aktivitas (Menit)"
hint="Default 10 menit demi keamanan data (isi 0 untuk nonaktif)"
><template #prepend><q-icon name="lock_clock" color="amber-9" /></template></q-input></div><div class="col-12 row justify-between items-center q-mt-sm"><q-btn outline color="indigo-8" icon="build" label="Inisialisasi Ulang Sheet & Drive" @click="runSetup" /><q-btn type="submit" unelevated color="teal-8" icon="save" label="Simpan Pengaturan" :loading="saving" /></div></q-form></q-tab-panel><q-tab-panel v-if="isSettingsTabVisible('tab_push')" name="push" class="q-pa-md"><q-banner rounded class="bg-teal-1 text-teal-10 q-mb-md" style="border: 1px solid var(--siwarga-primary-border, #99f6e4);"><template #avatar><q-icon name="notifications_active" color="teal-8" /></template><div class="text-weight-bold">Notifikasi Push HP (OneSignal Web Push — Gratis)</div><div class="text-caption">
Kirim notifikasi banner otomatis ke HP warga yang sudah install SIWARGA GKA walaupun aplikasi sedang ditutup total, saat ada <strong>Pengumuman Baru</strong>, <strong>Agenda Kegiatan Baru</strong>, <strong>Pengaduan Warga</strong> (ke Pengurus), dan <strong>Tanggapan Pengurus</strong> (ke Warga pelapor).
</div></q-banner><q-form @submit.prevent="saveProfile" class="row q-col-gutter-md"><div class="col-12"><q-toggle
v-model="pushNotifEnabledBool"
color="teal-8"
label="Aktifkan Push Notification HP (OneSignal)"
/></div><div class="col-12 col-sm-6"><q-input
v-model="form.onesignal_app_id"
outlined dense
label="OneSignal App ID"
placeholder="xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx"
hint="Salin dari OneSignal → Settings → Keys & IDs → OneSignal App ID"
/></div><div class="col-12 col-sm-6"><q-input
v-model="form.onesignal_rest_api_key"
:type="showPushKey ? 'text' : 'password'"
outlined dense
label="OneSignal REST API Key (Rahasia Server)"
placeholder="os_v2_app_..."
hint="Disimpan aman di Google Apps Script (tidak pernah dikirim ke browser warga)"
><template #append><q-icon :name="showPushKey ? 'visibility_off' : 'visibility'" class="cursor-pointer" @click="showPushKey = !showPushKey" /></template></q-input></div><div class="col-12 row justify-end"><q-btn type="submit" unelevated color="teal-8" icon="save" label="Simpan Konfigurasi Push" :loading="saving" /></div></q-form><q-separator class="q-my-md" /><div class="text-subtitle2 text-weight-bold text-grey-9 q-mb-xs">Uji Coba Kirim Push Notification ke HP</div><div class="text-caption text-grey-6 q-mb-sm">
Setelah menyimpan App ID &amp; API Key dan menekan ikon lonceng <strong>Aktifkan Notifikasi</strong> di HP, uji pengiriman di sini:
</div><div class="row q-col-gutter-sm items-center"><div class="col-12 col-sm-4"><q-input v-model="testPushTitle" outlined dense label="Judul Notifikasi Tes" placeholder="Tes SIWARGA GKA" /></div><div class="col-12 col-sm-5"><q-input v-model="testPushMessage" outlined dense label="Isi Pesan Tes" placeholder="Notifikasi Push HP RT 009 berhasil aktif!" /></div><div class="col-12 col-sm-3"><q-btn unelevated color="deep-purple-7" icon="notifications_active" label="Kirim Tes Push" :loading="testingPush" @click="runTestPush" /></div></div><div class="q-mt-md q-pa-md bg-grey-1 rounded-borders text-caption text-grey-8" style="border: 1px solid #e2e8f0; line-height: 1.6;"><div class="text-weight-bold text-teal-9 q-mb-xs">Panduan Setup Singkat OneSignal untuk GitHub Pages (Gratis, ±5 Menit):</div><div>1. Daftar akun gratis di <strong>https://onesignal.com</strong> → klik <strong>New App/Website</strong> → pilih platform <strong>Web</strong>.</div><div>2. Pilih <strong>Custom code</strong> (disarankan untuk GitHub Pages subfolder) atau <strong>Typical site</strong> → isi Site Name: <code>SIWARGA GKA</code>, Site URL: <code>https://infogka09.github.io</code> <em>(OneSignal memang hanya menyimpan domain utama tanpa <code>/siwarga/</code> — ini normal)</em>.</div><div>3. Jika memakai <strong>Typical site</strong>, centang <strong>Service workers</strong> dan isi Path: <code>/siwarga/</code>, Main &amp; Updater filename: <code>OneSignalSDKWorker.js</code>, Registration scope: <code>/siwarga/</code> lalu klik <strong>Save</strong>. Pastikan <code>public/OneSignalSDKWorker.js</code> sudah di-upload ke repo GitHub.</div><div>4. Buka <strong>Settings → API keys and IDs</strong> di OneSignal → salin <strong>App ID</strong> dan <strong>App API Key (REST API Key)</strong> ke form di atas, nyalakan toggle, klik <strong>Simpan Konfigurasi Push</strong>, lalu aktifkan ikon lonceng notifikasi di HP sebelum klik <strong>Kirim Tes Push</strong>.</div></div></q-tab-panel><q-tab-panel v-if="isSettingsTabVisible('email_notif_ipl')" name="email_ipl" class="q-pa-md"><q-banner rounded class="bg-indigo-1 text-indigo-10 q-mb-md" style="border: 1px solid #c7d2fe;"><template #avatar><q-icon name="mark_email_read" color="indigo-8" /></template><div class="text-weight-bold">Notifikasi Email Otomatis Pembayaran IPL Warga</div><div class="text-caption">
Sistem mengirim email bukti resmi otomatis (No-Reply via Gmail Apps Script) ke alamat email warga setiap kali pembayaran IPL diverifikasi <strong>Lunas</strong>, <strong>Ditolak / Perlu Perbaikan</strong>, atau saat pencatatan <strong>Pelunasan Rapel Multi-Bulan</strong>.
</div></q-banner><q-form @submit.prevent="saveProfile" class="row q-col-gutter-md"><div class="col-12"><q-toggle
v-model="emailIplEnabledBool"
color="indigo-8"
label="Aktifkan Pengiriman Email Otomatis ke Warga saat Verifikasi IPL"
/><div class="text-caption text-grey-6 q-ml-xl">
{{ emailIplEnabledBool ? 'Aktif — setiap verifikasi Lunas / Ditolak akan mengirim email bukti ke warga yang alamat emailnya sudah diisi.' : 'Nonaktif sementara — verifikasi IPL tetap berjalan normal tanpa mengirim email ke warga.' }}
</div></div><div class="col-12 col-sm-6"><q-input
v-model="form.email_ipl_sender_name"
outlined dense
label="Nama Pengirim Email (Opsional)"
placeholder="SIWARGA GKA (No-Reply)"
hint="Kosongkan untuk memakai nama pengirim bawaan sistem"
/></div><div class="col-12 col-sm-6"><q-input
v-model="form.email_ipl_footer_note"
outlined dense
label="Catatan Tambahan di Footer Email (Opsional)"
placeholder="Contoh: Simpan email ini sebagai bukti pelunasan IPL yang sah."
hint="Muncul di bagian bawah setiap email verifikasi IPL"
/></div><div class="col-12 row justify-end"><q-btn type="submit" unelevated color="indigo-8" icon="save" label="Simpan Konfigurasi Email" :loading="saving" /></div></q-form><q-separator class="q-my-md" /><div class="row items-center justify-between q-mb-xs"><div class="text-subtitle2 text-weight-bold text-grey-9">Uji Coba Kirim Email Notifikasi IPL</div><q-badge v-if="emailQuotaInfo !== null" color="teal-8" outline class="q-pa-xs">
Sisa Kuota Harian Gmail: {{ emailQuotaInfo }} email
</q-badge></div><div class="text-caption text-grey-6 q-mb-sm">
Kirim contoh email bukti pembayaran IPL <strong>Lunas</strong> ke alamat email Anda untuk memastikan pengiriman berjalan lancar:
</div><div class="row q-col-gutter-sm items-center"><div class="col-12 col-sm-7"><q-input
v-model.trim="testEmailIplTo"
type="email"
outlined dense
label="Alamat Email Tujuan Tes"
placeholder="contoh@gmail.com"
><template #prepend><q-icon name="mail" color="indigo-7" /></template></q-input></div><div class="col-12 col-sm-5"><q-btn unelevated color="teal-8" icon="send" label="Kirim Tes Email IPL" :loading="testingEmailIpl" @click="runTestEmailIpl" /></div></div><div class="q-mt-md q-pa-md bg-grey-1 rounded-borders text-caption text-grey-8" style="border: 1px solid #e2e8f0; line-height: 1.65;"><div class="text-weight-bold text-indigo-9 q-mb-xs">Informasi Pengiriman Email Otomatis IPL:</div><div>1. <strong>Kapan Email Dikirim:</strong> Otomatis saat Bendahara/Ketua RT menyetujui bukti bayar IPL (<strong>Lunas</strong>), menolak bukti agar diunggah ulang (<strong>Ditolak</strong>), atau mencatat pelunasan <strong>Rapel Multi-Bulan</strong> langsung Lunas.</div><div>2. <strong>Syarat Penerima:</strong> Alamat email warga sudah terisi valid di menu <strong>Data Warga &amp; Keluarga</strong> atau <strong>Profil &amp; Password</strong> warga.</div><div>3. <strong>Kuota Gmail Gratis:</strong> Akun Gmail standar menyediakan kuota gratis ±100 email/hari dari Google Apps Script (otomatis ter-reset setiap 24 jam). Jika kuota habis atau email warga kosong, proses verifikasi IPL tetap berhasil tanpa error.</div></div></q-tab-panel><q-tab-panel v-if="isSettingsTabVisible('tab_whatsapp')" name="whatsapp" class="q-pa-md"><q-banner rounded class="bg-green-1 text-green-10 q-mb-md"><template #avatar><q-icon name="chat" color="green-8" /></template><div class="text-weight-bold">Integrasi WhatsApp API untuk Pengingat Tagihan IPL</div><div class="text-caption">
Mendukung <strong>Fonnte</strong>, <strong>Wablas</strong>, <strong>Meta WhatsApp Cloud API</strong>, serta <strong>Custom Webhook (WAHA / Baileys / n8n)</strong> melalui <code>UrlFetchApp</code> Google Apps Script.
</div></q-banner><q-form @submit.prevent="saveProfile" class="row q-col-gutter-md"><div class="col-12 col-sm-4"><q-select
v-model="form.wa_provider"
:options="waProviderOptions"
option-value="value"
option-label="label"
emit-value map-options
outlined dense
label="Provider WhatsApp API"
@update:model-value="onChangeWaProvider"
/></div><div class="col-12 col-sm-8"><q-input v-model="form.wa_api_url" outlined dense label="Endpoint URL API" placeholder="https://api.fonnte.com/send" /></div><div class="col-12 col-sm-7"><q-input
v-model="form.wa_api_token"
:type="showWaToken ? 'text' : 'password'"
outlined dense
label="API Token / Authorization Key"
placeholder="Masukkan token dari dashboard Fonnte / Wablas / Meta"
><template #append><q-icon :name="showWaToken ? 'visibility_off' : 'visibility'" class="cursor-pointer" @click="showWaToken = !showWaToken" /></template></q-input></div><div class="col-12 col-sm-5 row items-center"><q-toggle
v-model="waAutoReminderBool"
color="green-7"
label="Aktifkan Pengingat Otomatis (Trigger GAS)"
/></div><div class="col-12"><q-input
v-model="form.wa_template_ipl"
type="textarea"
rows="6"
outlined dense
label="Template Pesan Pengingat IPL Belum Bayar"
/><div class="row q-gutter-xs q-mt-xs items-center"><span class="text-caption text-grey-7">Klik sisipkan variabel:</span><q-chip
v-for="v in waVars"
:key="v"
clickable dense size="sm"
color="teal-1" text-color="teal-9"
@click="appendWaVar(v)"
>{{ v }}</q-chip></div></div><div class="col-12 row justify-end"><q-btn type="submit" unelevated color="teal-8" icon="save" label="Simpan Pengaturan WhatsApp" :loading="saving" /></div></q-form><q-separator class="q-my-lg" /><div class="text-subtitle2 text-weight-bold text-grey-9 q-mb-xs">Uji Koneksi &amp; Kirim Pesan Tes</div><div class="text-caption text-grey-6 q-mb-sm">Pastikan token sudah benar dengan mengirim 1 pesan uji coba ke nomor WhatsApp Anda.</div><div class="row q-col-gutter-sm items-center"><div class="col-12 col-sm-5"><q-input v-model="testWaPhone" outlined dense label="Nomor WA Tujuan Tes" placeholder="081234567890" /></div><div class="col-12 col-sm-4"><q-btn unelevated color="green-7" icon="send" label="Kirim Pesan Tes" :loading="testingWa" @click="runTestWa" /></div></div><div class="q-mt-md q-pa-sm bg-grey-1 rounded-borders text-caption text-grey-7"><strong>Tips Otomatisasi Bulanan:</strong> Untuk mengirim pengingat otomatis setiap bulan (misal tanggal 8 pukul 08:00 WIB), buka editor Google Apps Script → menu <strong>Triggers (⏰)</strong> → <strong>Add Trigger</strong> → pilih fungsi <code>runScheduledIplReminder</code> → Time-driven → Month timer.
</div></q-tab-panel><q-tab-panel v-if="isSettingsTabVisible('tab_users')" name="users" class="q-pa-md"><div
v-if="canSeeForcePwdControl"
class="q-pa-sm q-px-md q-mb-md rounded-borders row items-center justify-between q-col-gutter-sm"
:style="forceChangePwdRuleBool
? 'background: #fffbeb; border: 1.5px solid #f59e0b;'
: 'background: #f8fafc; border: 1px solid #cbd5e1;'"
><div class="col-12 col-sm row items-start no-wrap q-gutter-sm"><q-avatar
size="36px"
:color="forceChangePwdRuleBool ? 'amber-9' : 'blue-grey-5'"
text-color="white"
icon="lock_reset"
style="flex-shrink: 0;"
/><div><div class="row items-center q-gutter-xs"><span class="text-body2 text-weight-bold text-grey-9">Wajib Ganti Password Bawaan</span><q-badge :color="forceChangePwdRuleBool ? 'positive' : 'grey-6'" class="text-weight-bold" style="font-size: 10px;">
{{ forceChangePwdRuleBool ? 'AKTIF (ON)' : 'NONAKTIF (OFF)' }}
</q-badge></div><div class="text-caption text-grey-7" style="line-height: 1.35;">
Jika <strong>ON</strong>, warga &amp; pengurus yang masih memakai password bawaan wajib mengganti password terlebih dahulu sebelum dapat membuka menu lainnya.
</div></div></div><div class="col-12 col-sm-auto row items-center justify-end q-gutter-xs"><q-spinner v-if="savingForcePwdToggle" color="amber-9" size="18px" /><q-toggle
:model-value="forceChangePwdRuleBool"
color="positive"
keep-color
:disable="savingForcePwdToggle"
:label="forceChangePwdRuleBool ? 'ON' : 'OFF'"
class="text-weight-bold"
@update:model-value="onToggleForceChangePwd"
/></div></div><div class="row items-center justify-between q-mb-sm q-gutter-sm"><div class="text-caption text-grey-7">
Gunakan password kuat &amp; unik acak per akun. Reset/ganti password otomatis mencabut sesi perangkat lain.
</div><div class="row q-gutter-sm"><q-btn v-if="isSuperadmin" outline color="indigo-8" icon="badge" :label="'Kelola Peran (' + customRoles.length + ')'" @click="openRoleManager" /><q-btn v-if="isSuperadmin" outline color="deep-orange-8" icon="sync_problem" label="Sinkron &amp; Bersihkan Data Yatim" :loading="syncingOrphans" @click="confirmSyncOrphans"><q-tooltip>Deteksi &amp; bersihkan data Keluarga/Warga yang akun Users-nya sudah dihapus manual di Google Sheets</q-tooltip></q-btn><q-btn v-if="isSuperadmin" outline color="red-8" icon="gpp_maybe" label="Belum Ganti Password" @click="openDefaultPwdDialog"><q-tooltip>Lihat daftar akun yang masih memakai password bawaan &amp; export ke Excel (Khusus Superadmin)</q-tooltip></q-btn><q-btn v-if="isSuperadmin" outline color="amber-9" icon="enhanced_encryption" label="Upgrade Password Default Warga" :loading="upgradingPwds" @click="confirmUpgradeWargaPasswords" /><q-btn unelevated color="teal-8" icon="person_add" label="Tambah Akun" @click="openUserDialog()" /></div></div><div class="row q-gutter-xs q-mb-md items-center"><q-chip
clickable dense
:outline="filterUserLogin !== 'Semua'"
color="blue-grey-7" :text-color="filterUserLogin === 'Semua' ? 'white' : 'blue-grey-8'"
icon="groups"
@click="filterUserLogin = 'Semua'"
>
Total Rumah Aktif: <strong class="q-ml-xs">{{ userLoginStats.total }}</strong><q-tooltip>Hanya menghitung akun rumah berpenghuni &amp; aktif (tidak termasuk Sekretariat/Superadmin, akun Nonaktif, atau Rumah Kosong)</q-tooltip></q-chip><q-chip
clickable dense
:outline="filterUserLogin !== 'Hari Ini'"
color="positive" :text-color="filterUserLogin === 'Hari Ini' ? 'white' : 'green-9'"
icon="today"
@click="filterUserLogin = 'Hari Ini'"
>
Login Hari Ini: <strong class="q-ml-xs">{{ userLoginStats.hariIni }}</strong></q-chip><q-chip
clickable dense
:outline="filterUserLogin !== 'Sudah Login'"
color="teal-7" :text-color="filterUserLogin === 'Sudah Login' ? 'white' : 'teal-9'"
icon="login"
@click="filterUserLogin = 'Sudah Login'"
>
Sudah Pernah Login: <strong class="q-ml-xs">{{ userLoginStats.sudahLogin }}</strong></q-chip><q-chip
clickable dense
:outline="filterUserLogin !== 'Belum Pernah Login'"
color="grey-7" :text-color="filterUserLogin === 'Belum Pernah Login' ? 'white' : 'grey-8'"
icon="schedule"
@click="filterUserLogin = 'Belum Pernah Login'"
>
Belum Pernah Login: <strong class="q-ml-xs">{{ userLoginStats.belumLogin }}</strong></q-chip><q-chip
v-if="userLoginStats.nonAktifLainnya > 0"
clickable dense
:outline="filterUserLogin !== 'Nonaktif / Lainnya'"
color="amber-9" :text-color="filterUserLogin === 'Nonaktif / Lainnya' ? 'white' : 'amber-10'"
icon="domain_disabled"
@click="filterUserLogin = 'Nonaktif / Lainnya'"
>
Sekretariat / Nonaktif: <strong class="q-ml-xs">{{ userLoginStats.nonAktifLainnya }}</strong><q-tooltip>Klik untuk melihat akun Sekretariat/Superadmin, akun Nonaktif, atau Rumah Kosong</q-tooltip></q-chip></div><div class="row q-col-gutter-sm q-mb-md items-center"><div class="col-12 col-sm-5"><q-input v-model="searchUser" outlined dense clearable placeholder="Cari username, nomor rumah, atau nama warga..."><template #prepend><q-icon name="search" /></template></q-input></div><div class="col-6 col-sm-3"><q-select
v-model="filterUserRole"
:options="filterRoleOptions"
option-value="value"
option-label="label"
emit-value map-options
outlined dense
label="Filter Role"
/></div><div class="col-6 col-sm-3"><q-select v-model="filterUserLogin" :options="['Semua', 'Hari Ini', 'Sudah Login', 'Belum Pernah Login', 'Nonaktif / Lainnya', 'Semua Akun']" outlined dense label="Status Login" /></div><div class="col-12 col-sm-1 row justify-end"><q-btn outline color="teal-8" icon="refresh" :loading="loadingUsers" @click="loadUsers" :class="$q.screen.lt.sm ? 'full-width' : ''" :label="$q.screen.lt.sm ? 'Muat Ulang Status Login' : ''"><q-tooltip>Muat ulang status login terbaru</q-tooltip></q-btn></div></div><div v-if="$q.screen.lt.md" class="q-gutter-sm"><div v-if="!filteredUsers.length" class="text-center text-grey-6 q-pa-lg bg-grey-1 rounded-borders">
Tidak ada akun pengguna yang sesuai filter.
</div><q-card v-for="u in filteredUsers" :key="u.id" flat bordered class="rounded-borders"><q-card-section class="q-pa-sm"><div class="row items-center justify-between no-wrap q-gutter-xs"><div class="row items-center q-gutter-xs"><q-badge color="teal-8" class="text-weight-bold">{{ u.no_rumah || u.username }}</q-badge><span class="text-weight-bold text-grey-9">{{ u.nama }}</span></div><q-badge :color="getRoleBadgeColor(u.role)">
{{ getRoleBadgeLabel(u.role) }}
</q-badge></div><div class="text-caption text-grey-6 q-mt-xs">
Username: <code>{{ u.username }}</code> · Status: <strong>{{ u.status || 'Aktif' }}</strong></div><div class="row items-center justify-between q-mt-sm q-pt-xs" style="border-top: 1px solid #eef2f6;"><div><template v-if="u.last_login_at"><q-badge :color="isLoginToday(u.last_login_at) ? 'positive' : 'teal-7'" class="q-mr-xs"><q-icon :name="isLoginToday(u.last_login_at) ? 'check_circle' : 'login'" size="11px" class="q-mr-xs" />
{{ isLoginToday(u.last_login_at) ? 'Hari Ini' : 'Sudah Login' }}
</q-badge><span v-if="u.login_count > 0" class="text-caption text-grey-6">({{ u.login_count }}x)</span><div class="text-caption text-grey-9 text-weight-medium q-mt-xs"><q-icon name="schedule" size="13px" color="teal-8" class="q-mr-xs" />{{ formatLoginTime(u.last_login_at) }}
</div></template><template v-else><q-badge outline color="grey-6">Belum Login</q-badge></template></div><div class="row items-center q-gutter-xs"><q-btn v-if="canLoginAs(u)" outline dense size="sm" color="deep-purple-8" icon="switch_account" label="Login As" :loading="impersonatingId === u.id" @click="confirmLoginAs(u)" /><q-btn v-if="isSuperadmin || u.role !== 'superadmin'" flat dense round icon="edit" color="indigo-7" @click="openUserDialog(u)" /><q-btn v-if="isSuperadmin || u.role !== 'superadmin'" flat dense round icon="delete" color="negative" @click="deleteUser(u)" /></div></div></q-card-section></q-card></div><q-table v-else flat bordered wrap-cells :rows="filteredUsers" :columns="userColumns" row-key="id" :loading="loadingUsers" v-model:pagination="userPagination"><template #body-cell-role="props"><q-td :props="props"><q-badge :color="getRoleBadgeColor(props.row.role)">
{{ getRoleBadgeLabel(props.row.role) }}
</q-badge></q-td></template><template #body-cell-status="props"><q-td :props="props"><q-badge :color="props.row.status === 'Nonaktif' ? 'negative' : 'green-7'" outline>
{{ props.row.status || 'Aktif' }}
</q-badge></q-td></template><template #body-cell-last_login_at="props"><q-td :props="props"><template v-if="props.row.last_login_at"><div class="row items-center no-wrap q-gutter-xs"><q-badge :color="isLoginToday(props.row.last_login_at) ? 'positive' : 'teal-7'"><q-icon :name="isLoginToday(props.row.last_login_at) ? 'check_circle' : 'login'" size="11px" class="q-mr-xs" />
{{ isLoginToday(props.row.last_login_at) ? 'Hari Ini' : 'Sudah Login' }}
</q-badge><span v-if="props.row.login_count > 0" class="text-caption text-grey-6">({{ props.row.login_count }}x)</span></div><div class="text-caption text-grey-9 text-weight-medium q-mt-xs" style="white-space: nowrap;"><q-icon name="schedule" size="13px" color="teal-8" class="q-mr-xs" />{{ formatLoginTime(props.row.last_login_at) }}
</div></template><template v-else><q-badge outline color="grey-6">Belum Login</q-badge><div class="text-caption text-grey-5">Belum pernah masuk</div></template></q-td></template><template #body-cell-actions="props"><q-td :props="props" class="q-gutter-xs"><q-btn
v-if="canLoginAs(props.row)"
outline dense size="sm"
color="deep-purple-8"
icon="switch_account"
label="Login As"
:loading="impersonatingId === props.row.id"
@click="confirmLoginAs(props.row)"
><q-tooltip>Masuk sementara sebagai {{ props.row.nama }} ({{ props.row.username }})</q-tooltip></q-btn><q-btn v-if="isSuperadmin || props.row.role !== 'superadmin'" flat dense round icon="edit" color="indigo-7" @click="openUserDialog(props.row)" /><q-btn v-if="isSuperadmin || props.row.role !== 'superadmin'" flat dense round icon="delete" color="negative" @click="deleteUser(props.row)" /></q-td></template></q-table></q-tab-panel><q-tab-panel v-if="isSettingsTabVisible('tab_archive')" name="archive" class="q-pa-md"><q-banner rounded class="bg-indigo-1 text-indigo-10 q-mb-md" style="border: 1px solid #c7d2fe;"><template #avatar><q-icon name="inventory_2" color="indigo-8" /></template><div class="text-weight-bold">Monitor Kapasitas Google Sheets, Backup Drive &amp; Tutup Buku Tahunan (Khusus Superadmin)</div><div class="text-caption">
Pantau pemakaian kuota 10 juta sel Google Sheets, bersihkan baris kosong berlebih, buat salinan backup penuh ke Google Drive, atau lakukan <strong>Arsip &amp; Tutup Buku Tahunan</strong> agar aplikasi tetap cepat bertahun-tahun.
</div></q-banner><div class="row items-center justify-between q-mb-md q-gutter-sm"><div class="text-subtitle2 text-weight-bold text-grey-9">
Kapasitas Database: <span class="text-teal-9">{{ dbStats.spreadsheetName || 'Google Sheets SIWARGA GKA' }}</span></div><div class="row q-gutter-xs"><q-btn
v-if="dbStats.spreadsheetUrl && dbStats.spreadsheetUrl !== '#'"
outline dense no-caps color="teal-8" icon="open_in_new" label="Buka Sheet"
type="a" :href="dbStats.spreadsheetUrl" target="_blank"
/><q-btn
outline dense no-caps color="indigo-8" icon="cleaning_services"
label="Bersihkan Baris Kosong"
:loading="trimmingRows"
:disable="loadingDbStats || !(dbStats.totalEmptyTrailingRows > 0)"
@click="runTrimEmptyRows"
/><q-btn
unelevated dense no-caps color="teal-8" icon="refresh"
label="Cek Kapasitas"
:loading="loadingDbStats"
@click="loadDbStats"
/></div></div><div class="row q-col-gutter-sm q-mb-md"><div class="col-6 col-md-3"><div class="q-pa-sm rounded-borders bg-grey-1" style="border: 1px solid #e2e8f0;"><div class="text-caption text-grey-6">Status Database</div><div class="row items-center q-gutter-xs q-mt-xs"><q-badge :color="dbStats.healthStatus === 'Kritis' ? 'negative' : (dbStats.healthStatus === 'Perhatian' ? 'amber-9' : 'positive')" class="text-subtitle2 q-px-sm q-py-xs">
{{ dbStats.healthStatus || 'Aman' }}
</q-badge><span class="text-caption text-grey-7 mono-num">{{ dbStats.percentUsed || 0 }}%</span></div></div></div><div class="col-6 col-md-3"><div class="q-pa-sm rounded-borders bg-grey-1" style="border: 1px solid #e2e8f0;"><div class="text-caption text-grey-6">Total Baris Data Aktif</div><div class="text-subtitle1 text-weight-bolder text-grey-9 mono-num q-mt-xs">
{{ Number(dbStats.totalDataRows || 0).toLocaleString('id-ID') }} baris
</div></div></div><div class="col-6 col-md-3"><div class="q-pa-sm rounded-borders bg-grey-1" style="border: 1px solid #e2e8f0;"><div class="text-caption text-grey-6">Sel Teralokasi / Kuota</div><div class="text-body2 text-weight-bold text-teal-9 mono-num q-mt-xs">
{{ Number(dbStats.totalAllocatedCells || 0).toLocaleString('id-ID') }} / 10.000.000
</div></div></div><div class="col-6 col-md-3"><div class="q-pa-sm rounded-borders bg-grey-1" style="border: 1px solid #e2e8f0;"><div class="text-caption text-grey-6">Baris Kosong Berlebih</div><div class="text-subtitle1 text-weight-bolder mono-num q-mt-xs" :class="dbStats.totalEmptyTrailingRows > 500 ? 'text-amber-9' : 'text-grey-8'">
{{ Number(dbStats.totalEmptyTrailingRows || 0).toLocaleString('id-ID') }} baris
</div></div></div></div><q-linear-progress
:value="Math.min(1, Number(dbStats.percentUsed || 0) / 100)"
:color="dbStats.healthStatus === 'Kritis' ? 'negative' : (dbStats.healthStatus === 'Perhatian' ? 'amber-9' : 'teal-8')"
rounded size="10px" class="q-mb-md"
/><div class="row q-col-gutter-md q-mb-md"><div class="col-12 col-md-5"><div class="q-pa-md rounded-borders bg-teal-1 full-height column justify-between" style="border: 1px solid var(--siwarga-primary-border, #99f6e4);"><div><div class="text-subtitle2 text-weight-bold text-teal-10 q-mb-xs"><q-icon name="cloud_done" class="q-mr-xs" />1. Backup Penuh ke Google Drive (Aman)
</div><div class="text-caption text-teal-9 q-mb-md" style="line-height: 1.55;">
Membuat salinan utuh seluruh file Google Sheets ke folder <code>SIWARGA_RT_GKA_FILES / Arsip_Database</code> di Google Drive RT 009 <strong>tanpa menghapus 1 baris pun</strong> dari database aktif. Cocok dilakukan rutin setiap akhir bulan/tahun.
</div></div><div><q-btn
unelevated no-caps color="teal-8" icon="backup"
label="Buat Backup Penuh Sekarang"
:loading="backingUpDb"
@click="runBackupOnly"
/></div></div></div><div class="col-12 col-md-7"><div class="q-pa-md rounded-borders bg-amber-1 full-height" style="border: 1px solid #fcd34d;"><div class="text-subtitle2 text-weight-bold text-amber-10 q-mb-xs"><q-icon name="archive" class="q-mr-xs" />2. Arsip &amp; Tutup Buku Tahunan
</div><div class="text-caption text-grey-9 q-mb-sm" style="line-height: 1.5;">
Otomatis membuat <strong>backup penuh di Google Drive terlebih dahulu</strong>, lalu memindahkan Saldo Akhir Kas s/d akhir tahun terpilih menjadi <strong>Saldo Awal Kas baru</strong>, dan mengarsipkan transaksi lama (<em>Tagihan IPL Lunas</em>, <em>KasTransaksi</em>, &amp; <em>WaLog</em>). Data master (KK, Warga, Akun) serta <strong>tunggakan IPL belum lunas 100% tetap aman dipertahankan</strong>.
</div><div class="row q-col-gutter-sm items-center q-mt-xs"><div class="col-12 col-sm-5"><q-select
v-model="selectedArchiveYear"
:options="archiveYearOptions"
option-value="value"
option-label="label"
emit-value map-options
outlined dense bg-color="white"
label="Tutup Buku s/d Tahun"
:disable="!archiveYearOptions.length"
/></div><div class="col-12 col-sm-7"><q-btn
unelevated no-caps color="deep-orange-8" icon="inventory_2"
:label="selectedArchiveYear ? ('Arsip & Tutup Buku s/d ' + selectedArchiveYear) : 'Pilih Tahun Terlebih Dahulu'"
:disable="!selectedYearSummary || !selectedYearSummary.totalArchivableRows"
:loading="archivingYear"
@click="openArchiveConfirmDialog"
/></div></div><div v-if="selectedYearSummary" class="q-mt-sm q-pa-sm rounded-borders bg-white text-caption" style="border: 1px solid #fde68a; line-height: 1.55;"><div><strong>Estimasi Tutup Buku s/d 31-12-{{ selectedYearSummary.year }}:</strong></div><div>
• Akan diarsipkan &amp; diringankan: <strong>{{ selectedYearSummary.iplLunasCount }}</strong> IPL Lunas,
<strong>{{ selectedYearSummary.kasCount }}</strong> transaksi Kas,
<strong>{{ selectedYearSummary.waLogCount }}</strong> Log WA
(total <strong>{{ selectedYearSummary.totalArchivableRows }}</strong> baris).
</div><div v-if="selectedYearSummary.iplUnpaidKeptCount > 0" class="text-teal-9">
• <strong>{{ selectedYearSummary.iplUnpaidKeptCount }} tagihan belum lunas</strong> (tunggakan) pada tahun tsb <strong>tetap dipertahankan</strong>.
</div><div>
• Saldo Awal Kas: <span class="mono-num">{{ formatRupiah(dbStats.currentSaldoAwal) }}</span>
→ <strong class="mono-num text-teal-9">{{ formatRupiah(selectedYearSummary.projectedNewSaldoAwal) }}</strong></div></div></div></div></div><div class="text-subtitle2 text-weight-bold text-grey-9 q-mb-xs">Rincian Kapasitas per Sheet</div><q-table
flat bordered dense
:rows="dbStats.sheets || []"
:columns="dbSheetColumns"
row-key="name"
:loading="loadingDbStats"
:rows-per-page-options="[0]"
hide-pagination
class="q-mb-md"
><template #body-cell-dataRows="props"><q-td :props="props" class="mono-num text-weight-bold">{{ Number(props.row.dataRows || 0).toLocaleString('id-ID') }}</q-td></template><template #body-cell-allocatedCells="props"><q-td :props="props" class="mono-num">{{ Number(props.row.allocatedCells || 0).toLocaleString('id-ID') }}</q-td></template><template #body-cell-emptyTrailingRows="props"><q-td :props="props" class="mono-num"><q-badge v-if="props.row.emptyTrailingRows > 0" color="amber-8" outline>{{ props.row.emptyTrailingRows }}</q-badge><span v-else class="text-grey-5">0</span></q-td></template></q-table><div class="text-subtitle2 text-weight-bold text-grey-9 q-mb-xs">Riwayat Backup &amp; Arsip Google Drive</div><div v-if="!(dbStats.archiveHistory && dbStats.archiveHistory.length)" class="q-pa-md text-center text-caption text-grey-6 rounded-borders bg-grey-1" style="border: 1px dashed #cbd5e1;">
Belum ada riwayat backup atau tutup buku tercatat.
</div><q-list v-else bordered separator class="rounded-borders bg-white"><q-item v-for="h in dbStats.archiveHistory" :key="h.id"><q-item-section avatar><q-avatar :color="h.mode === 'close_book' ? 'deep-orange-1' : 'teal-1'" :text-color="h.mode === 'close_book' ? 'deep-orange-8' : 'teal-8'" :icon="h.mode === 'close_book' ? 'inventory_2' : 'cloud_done'" size="38px" /></q-item-section><q-item-section><q-item-label class="text-weight-bold text-grey-9">
{{ h.file_name }}
<q-badge :color="h.mode === 'close_book' ? 'deep-orange-8' : 'teal-8'" class="q-ml-xs">
{{ h.mode === 'close_book' ? ('Tutup Buku s/d ' + h.cutoff_year) : 'Backup Penuh' }}
</q-badge></q-item-label><q-item-label caption>
{{ formatDateTimeID(h.tanggal) }} · Oleh: {{ h.oleh || 'Superadmin' }}
<template v-if="h.mode === 'close_book'">
· Diarsipkan: {{ h.archived_ipl || 0 }} IPL, {{ h.archived_kas || 0 }} Kas, {{ h.archived_walog || 0 }} WA
· Saldo Awal: {{ formatRupiah(h.old_saldo_awal) }} → <strong>{{ formatRupiah(h.new_saldo_awal) }}</strong></template></q-item-label></q-item-section><q-item-section side v-if="h.file_url && h.file_url !== '#'"><q-btn outline dense no-caps size="sm" color="indigo-8" icon="open_in_new" label="Buka Drive" type="a" :href="h.file_url" target="_blank" /></q-item-section></q-item></q-list><q-separator class="q-my-lg" /><div class="q-pa-md rounded-borders bg-grey-1 q-mb-md" style="border: 1px solid #cbd5e1;"><div class="row items-center justify-between q-col-gutter-sm q-mb-sm"><div class="col-12 col-sm"><div class="text-subtitle2 text-weight-bold text-grey-9 row items-center q-gutter-xs"><q-icon name="radar" color="deep-orange-8" size="20px" /><span>Pemantau Otomatis GitHub, Google Drive &amp; Email Alert Keamanan</span></div><div class="text-caption text-grey-7">
Mengirim email peringatan otomatis saat ada 5x gagal login (terkunci), percobaan akses data/KK warga lain (IDOR), perubahan commit baru di GitHub, atau izin Drive sensitif yang terbuka publik.
</div></div><div class="col-12 col-sm-auto row q-gutter-xs"><q-btn unelevated no-caps dense color="deep-orange-8" icon="policy" label="Cek GitHub & Drive Sekarang" class="q-px-sm" :loading="checkingSecurity" @click="runSecurityCheckNow(false)" /><q-btn outline no-caps dense color="teal-9" icon="mark_email_read" label="Tes Email Alert" class="q-px-sm" :loading="testingAlertEmail" @click="runSecurityCheckNow(true)" /></div></div><div class="row q-col-gutter-sm items-center q-mt-xs"><div class="col-12 col-sm-4"><q-input v-model="secMonForm.alert_email" outlined dense bg-color="white" label="Email Penerima Alert Keamanan" placeholder="infogka09@gmail.com" /></div><div class="col-12 col-sm-3"><q-input v-model="secMonForm.github_repo" outlined dense bg-color="white" label="Repo GitHub Dipantau" placeholder="infogka09/siwarga" /></div><div class="col-6 col-sm-2"><q-input v-model="secMonForm.github_branch" outlined dense bg-color="white" label="Branch" placeholder="main" /></div><div class="col-6 col-sm-auto"><q-toggle v-model="secMonForm.alert_enabled" dense color="positive" label="Email Alert Aktif" class="text-caption text-weight-medium" /></div><div class="col-12 col-sm-auto"><q-btn outline no-caps dense color="indigo-8" icon="save" label="Simpan" class="q-px-sm" :loading="savingSecMon" @click="saveSecurityMonitorConfig" /></div></div><div class="row q-col-gutter-sm q-mt-sm"><div class="col-12 col-md-6"><div class="q-pa-sm rounded-borders bg-white" style="border: 1px solid #e2e8f0;"><div class="row items-center justify-between q-mb-xs"><span class="text-caption text-weight-bold text-grey-8">Status Repo GitHub ({{ secMonStatus.github_repo || 'infogka09/siwarga' }})</span><q-badge :color="secMonStatus.last_commit ? 'teal-8' : 'grey-6'">
{{ secMonStatus.last_commit ? ('Commit ' + secMonStatus.last_commit.short_sha) : 'Belum Dicek' }}
</q-badge></div><div v-if="secMonStatus.last_commit" class="text-caption text-grey-7" style="line-height: 1.45;"><div><strong>{{ secMonStatus.last_commit.author }}</strong>: {{ secMonStatus.last_commit.message }}</div><div class="text-grey-6">Terakhir dicek: {{ secMonStatus.last_check_at ? formatAuditTime(secMonStatus.last_check_at) : '-' }}</div></div><div v-else class="text-caption text-grey-6">
Klik <strong>Cek GitHub &amp; Drive Sekarang</strong> untuk menyimpan baseline commit pertama.
</div></div></div><div class="col-12 col-md-6"><div class="q-pa-sm rounded-borders bg-white" style="border: 1px solid #e2e8f0;"><div class="row items-center justify-between q-mb-xs"><span class="text-caption text-weight-bold text-grey-8">Audit Izin Share Spreadsheet &amp; Drive</span><q-badge :color="secMonStatus.drive_ok ? 'positive' : 'negative'">
{{ secMonStatus.drive_ok ? '100% PRIVATE' : 'PERLU PERHATIAN' }}
</q-badge></div><div class="text-caption text-grey-7" style="line-height: 1.45;">
{{ secMonStatus.drive_summary || 'Belum pernah dicek.' }}
</div></div></div></div><div class="text-caption text-grey-6 q-mt-xs"><q-icon name="schedule" size="14px" class="q-mr-xs" />
Pemeriksaan berjalan <strong>otomatis tiap 1 jam</strong> saat aplikasi aktif. Untuk cek 24 jam nonstop (termasuk dini hari), Anda juga dapat menambahkan trigger jam-an di Editor Apps Script pada fungsi <code>runSecurityIntegrityMonitor</code>.
</div></div><div class="row items-center justify-between q-col-gutter-sm q-mb-sm"><div class="col-12 col-sm"><div class="text-subtitle2 text-weight-bold text-grey-9 row items-center q-gutter-xs"><q-icon name="security" color="teal-8" size="20px" /><span>Keamanan Google Drive Private &amp; Audit Log</span></div><div class="text-caption text-grey-6">
Kunci seluruh file dokumen sensitif lama (KK, KTP, Bukti IPL, Kas, Surat PDF, TTD/Stempel RT, Arsip Database) agar tidak memiliki link publik, serta pantau log aktivitas penting.
</div></div><div class="col-12 col-sm-auto row q-gutter-xs"><q-btn unelevated no-caps dense color="teal-9" icon="lock" label="Kunci Semua File Drive (Private)" class="q-px-sm" :loading="lockingDrive" @click="runLockDriveFiles" /><q-btn outline no-caps dense color="indigo-8" icon="history" label="Muat Audit Log" class="q-px-sm" :loading="loadingAuditLogs" @click="loadAuditLogs" /></div></div><div v-if="auditLogs.length" class="q-mt-sm"><q-table
flat bordered dense
:rows="auditLogs"
:columns="auditLogColumns"
row-key="id"
:loading="loadingAuditLogs"
:pagination="{ rowsPerPage: 10 }"
><template #body-cell-timestamp="props"><q-td :props="props" class="mono-num text-grey-9" style="white-space: nowrap;">
{{ formatAuditTime(props.row.timestamp) }}
</q-td></template><template #body-cell-result="props"><q-td :props="props" class="text-center"><q-badge :color="props.row.result === 'success' ? 'positive' : (props.row.result === 'warning' ? 'amber-9' : 'negative')">{{ props.row.result }}</q-badge></q-td></template></q-table></div><div v-else class="q-pa-md text-center text-caption text-grey-6 rounded-borders bg-grey-1" style="border: 1px dashed #cbd5e1;">
Klik <strong>Muat Audit Log</strong> untuk melihat riwayat login gagal, perubahan password, akses KK/KTP, verifikasi IPL, dan aktivitas admin.
</div></q-tab-panel></q-tab-panels></q-card><q-dialog v-model="archiveConfirmDialog" persistent><q-card style="width: 520px; max-width: 96vw;"><q-card-section class="bg-deep-orange-8 text-white row items-center justify-between"><div class="row items-center q-gutter-sm"><q-icon name="inventory_2" size="24px" /><div><div class="text-subtitle1 text-weight-bold">Konfirmasi Arsip &amp; Tutup Buku s/d {{ selectedArchiveYear }}</div><div class="text-caption text-orange-1">Backup Google Drive dibuat otomatis terlebih dahulu sebelum pembersihan</div></div></div><q-btn flat round dense icon="close" v-close-popup :disable="archivingYear" /></q-card-section><q-card-section class="q-gutter-sm" v-if="selectedYearSummary"><div class="q-pa-sm rounded-borders bg-grey-1 text-caption" style="border: 1px solid #cbd5e1; line-height: 1.6;"><div><strong>1. Backup Penuh:</strong> Salinan utuh Google Sheets disimpan ke folder <code>Arsip_Database</code> di Google Drive.</div><div><strong>2. Pemindahan Saldo:</strong> Saldo Awal Kas diperbarui dari <strong class="mono-num">{{ formatRupiah(dbStats.currentSaldoAwal) }}</strong> menjadi <strong class="mono-num text-teal-9">{{ formatRupiah(selectedYearSummary.projectedNewSaldoAwal) }}</strong>.</div><div><strong>3. Pembersihan Transaksi Lama (≤ 31-12-{{ selectedYearSummary.year }}):</strong> {{ selectedYearSummary.iplLunasCount }} IPL Lunas, {{ selectedYearSummary.kasCount }} Kas, dan {{ selectedYearSummary.waLogCount }} Log WA dihapus dari sheet aktif (tetap tersimpan di file backup Drive).</div><div class="text-teal-9"><strong>4. Data Aman:</strong> Data KK, Warga, Akun, Pengaturan, serta {{ selectedYearSummary.iplUnpaidKeptCount }} tagihan belum lunas <strong>tidak dihapus</strong>.</div></div><div class="text-body2 text-grey-9 q-mt-sm">
Ketik <code class="text-weight-bold text-negative">ARSIP {{ selectedYearSummary.year }}</code> di bawah untuk melanjutkan:
</div><q-input
v-model="archiveConfirmInput"
outlined dense autofocus
:placeholder="'Ketik: ARSIP ' + selectedYearSummary.year"
/></q-card-section><q-separator /><q-card-actions align="right" class="q-pa-md"><q-btn flat label="Batal" v-close-popup :disable="archivingYear" /><q-btn
unelevated color="deep-orange-8" icon="inventory_2"
label="Jalankan Arsip & Tutup Buku"
:disable="!selectedYearSummary || String(archiveConfirmInput || '').trim().toUpperCase() !== ('ARSIP ' + selectedYearSummary.year)"
:loading="archivingYear"
@click="confirmArchiveCloseBook"
/></q-card-actions></q-card></q-dialog><q-dialog v-model="userDialog" persistent><q-card style="width: 480px; max-width: 95vw;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold">{{ userForm.id ? 'Edit Akun Pengguna' : 'Tambah Akun Baru' }}</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section><q-form @submit.prevent="submitUser" class="q-gutter-sm"><q-input
:model-value="userForm.username"
@update:model-value="onUserUsernameInput"
outlined dense
label="Username / No. Rumah *"
autocapitalize="characters"
:rules="[v=>!!v||'Wajib']"
/><q-input v-model="userForm.nama" outlined dense label="Nama Tampilan *" :rules="[v=>!!v||'Wajib']" /><div class="row q-col-gutter-sm"><div class="col-12 col-sm-7"><q-select
v-model="userForm.role"
:options="(userForm.id && userForm.role === 'superadmin') ? [{ value: 'superadmin', label: 'Superadmin' }] : roleOptions"
:disable="Boolean(userForm.id && userForm.role === 'superadmin')"
option-value="value"
option-label="label"
emit-value map-options
outlined dense
label="Peran (Role)"
><template #after v-if="isSuperadmin"><q-btn flat dense round color="indigo-8" icon="add_circle" @click="openRoleManager"><q-tooltip>Tambah / Kelola Peran Kustom</q-tooltip></q-btn></template></q-select></div><div class="col-12 col-sm-5"><q-select v-model="userForm.status" :options="['Aktif', 'Nonaktif']" outlined dense label="Status" /></div></div><div
v-if="userForm.role === 'security' || userForm.role === 'kebersihan'"
class="q-pa-sm rounded-borders bg-teal-1 text-teal-10 text-caption"
style="border: 1px solid var(--siwarga-primary-border, #99f6e4);"
><q-icon name="verified_user" size="16px" class="q-mr-xs" /><strong>Akun Petugas Terisolasi:</strong> Gunakan username singkat (misal <code>SEC01</code> atau <code>KBR01</code>) dan <strong>PIN 6 digit acak</strong>. Petugas hanya dapat mengakses halaman Presensi Selfie &amp; tidak bisa melihat data warga/keuangan.
</div><q-select
v-if="userForm.role !== 'security' && userForm.role !== 'kebersihan'"
v-model="userForm.kk_id"
:options="kkOptions"
option-value="value"
option-label="label"
emit-value map-options clearable
outlined dense label="Tautkan ke Kartu Keluarga (KK)"
@update:model-value="onSelectKk"
/><q-input
v-if="userForm.role !== 'security' && userForm.role !== 'kebersihan'"
v-model="userForm.no_rumah"
outlined dense
label="Nomor Rumah"
hint="Otomatis terisi dari KK; perubahan Nama, Nomor Rumah & Status ikut tersinkron ke sheet Keluarga & Warga"
/><q-input
v-model="userForm.password"
:type="(showUserPwd || userForm.role === 'security' || userForm.role === 'kebersihan') ? 'text' : 'password'"
outlined dense
:label="(userForm.role === 'security' || userForm.role === 'kebersihan')
? (userForm.id ? 'PIN 6 Digit Baru (Kosongkan jika tidak diubah)' : 'PIN 6 Digit Petugas *')
: (userForm.id ? 'Password Baru (Kosongkan jika tidak diubah)' : 'Password *')"
><template #append><q-icon
:name="(showUserPwd || userForm.role === 'security' || userForm.role === 'kebersihan') ? 'visibility_off' : 'visibility'"
class="cursor-pointer text-grey-7"
@click="showUserPwd = !showUserPwd"
><q-tooltip>{{ showUserPwd ? 'Sembunyikan password' : 'Lihat password' }}</q-tooltip></q-icon></template><template #after><q-btn
flat dense no-caps size="sm" color="teal-8" icon="vpn_key"
:label="(userForm.role === 'security' || userForm.role === 'kebersihan') ? 'PIN Acak' : 'Acak Kuat'"
@click="fillDefaultWargaPwd"
><q-tooltip>{{ (userForm.role === 'security' || userForm.role === 'kebersihan') ? 'Buat PIN 6 digit acak yang aman untuk petugas' : 'Buat password acak unik 10 karakter yang kuat' }}</q-tooltip></q-btn></template></q-input><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat label="Batal" v-close-popup /><q-btn type="submit" unelevated color="teal-8" label="Simpan Akun" :loading="saving" /></div></q-form></q-card-section></q-card></q-dialog><q-dialog v-if="isSuperadmin" v-model="defaultPwdDialog"><q-card style="width: 960px; max-width: 97vw; max-height: 92vh; border-radius: 16px;" class="column no-wrap"><q-card-section class="bg-red-9 text-white row items-center justify-between q-py-sm col-auto"><div class="row items-center q-gutter-sm"><q-icon name="gpp_maybe" size="24px" /><div><div class="text-subtitle1 text-weight-bold">Daftar Akun Belum Ganti Password</div><div class="text-caption text-red-2">Khusus Superadmin · Audit akun yang masih menggunakan password bawaan/default</div></div></div><q-btn flat round dense icon="close" color="white" v-close-popup /></q-card-section><q-card-section class="col scroll q-pa-md"><div class="row q-col-gutter-sm q-mb-md"><div class="col-12 col-sm-4"><div class="q-pa-sm rounded-borders bg-blue-grey-1" style="border: 1px solid #cbd5e1;"><div class="text-caption text-blue-grey-8">Total Rumah Aktif</div><div class="text-h6 text-weight-bolder text-blue-grey-10">{{ defaultPwdSummary.total_active_houses || 0 }}</div><div class="text-caption text-grey-7" style="font-size: 11px;">Total semua akun aktif: {{ defaultPwdSummary.all_active_total || 0 }}</div></div></div><div class="col-6 col-sm-4"><div class="q-pa-sm rounded-borders bg-red-1" style="border: 1px solid #fecaca;"><div class="text-caption text-red-9">Belum Ganti Password</div><div class="text-h6 text-weight-bolder text-red-10">{{ defaultPwdSummary.active_houses_default || 0 }}</div><div class="text-caption text-red-8" style="font-size: 11px;">Dari semua akun aktif: {{ defaultPwdSummary.all_active_default || 0 }}</div></div></div><div class="col-6 col-sm-4"><div class="q-pa-sm rounded-borders bg-green-1" style="border: 1px solid #bbf7d0;"><div class="text-caption text-green-9">Sudah Ganti Password</div><div class="text-h6 text-weight-bolder text-green-10">
{{ defaultPwdSummary.active_houses_changed || 0 }}
<span class="text-caption text-weight-bold text-green-8">({{ defaultPwdChangedPct }}%)</span></div><div class="text-caption text-green-8" style="font-size: 11px;">Dari semua akun aktif: {{ defaultPwdSummary.all_active_changed || 0 }}</div></div></div></div><div class="row q-col-gutter-sm items-center q-mb-md"><div class="col-12 col-sm-4"><q-input v-model="defaultPwdSearch" outlined dense clearable placeholder="Cari rumah, username, nama, HP..."><template #prepend><q-icon name="search" /></template></q-input></div><div class="col-6 col-sm-3"><q-select
v-model="defaultPwdScope"
:options="[
{ label: 'Rumah Aktif Saja', value: 'active_house' },
{ label: 'Semua Akun Aktif', value: 'all_active' },
{ label: 'Semua (Termasuk Nonaktif)', value: 'all' }
]"
emit-value map-options outlined dense
label="Cakupan"
/></div><div class="col-6 col-sm-2"><q-select
v-model="defaultPwdRoleFilter"
:options="[
{ label: 'Semua Peran', value: 'all' },
{ label: 'Warga RT', value: 'warga' },
{ label: 'Pengurus', value: 'pengurus' },
{ label: 'Petugas', value: 'petugas' }
]"
emit-value map-options outlined dense
label="Peran"
/></div><div class="col-12 col-sm-3 row justify-end q-gutter-xs"><q-btn outline dense color="teal-8" icon="refresh" :loading="loadingDefaultPwd" @click="loadDefaultPwdUsers"><q-tooltip>Scan ulang status password</q-tooltip></q-btn><q-btn
unelevated
no-caps
color="green-8"
icon="table_view"
label="Export Excel"
:loading="exportingDefaultPwd"
:disable="loadingDefaultPwd || !filteredDefaultPwdUsers.length"
@click="exportDefaultPwdExcel"
/></div></div><div v-if="loadingDefaultPwd" class="text-center q-pa-xl"><q-spinner color="red-8" size="38px" /><div class="text-body2 text-grey-8 q-mt-sm">Memeriksa seluruh akun pengguna di database...</div><div class="text-caption text-grey-6">Scan pertama memerlukan beberapa detik; scan berikutnya instan dari cache.</div></div><div v-else-if="!filteredDefaultPwdUsers.length" class="text-center q-pa-xl bg-green-1 rounded-borders" style="border: 1px solid #bbf7d0;"><q-icon name="verified_user" color="positive" size="50px" /><div class="text-subtitle1 text-weight-bold text-green-10 q-mt-xs">
{{ defaultPwdUsers.length ? 'Tidak ada akun sesuai filter pencarian' : 'Semua akun sudah mengganti password bawaan!' }}
</div><div class="text-caption text-green-9">Tidak ditemukan akun yang masih memakai password default pada filter ini.</div></div><div v-else-if="$q.screen.lt.md" class="q-gutter-sm"><div class="text-caption text-grey-7 q-mb-xs">Menampilkan <strong>{{ filteredDefaultPwdUsers.length }}</strong> akun belum ganti password</div><q-card v-for="(u, idx) in filteredDefaultPwdUsers" :key="u.id || u.username" flat bordered class="rounded-borders"><q-card-section class="q-pa-sm"><div class="row items-center justify-between no-wrap q-gutter-xs"><div class="row items-center q-gutter-xs"><span class="text-caption text-grey-6">{{ idx + 1 }}.</span><q-badge color="teal-8" class="text-weight-bold">{{ u.no_rumah || u.username }}</q-badge><span class="text-weight-bold text-grey-9">{{ u.nama }}</span></div><q-badge :color="getRoleBadgeColor(u.role)">{{ u.role_label || getRoleBadgeLabel(u.role) }}</q-badge></div><div class="text-caption text-grey-7 q-mt-xs">
Username: <code>{{ u.username }}</code> · HP: <strong>{{ u.no_hp || '-' }}</strong></div><div class="row items-center justify-between q-mt-xs"><div class="row items-center q-gutter-xs"><q-badge color="red-8" outline style="font-size: 10px;">{{ u.jenis_default }}</q-badge><q-badge :color="u.last_login_at ? 'teal-7' : 'grey-6'" style="font-size: 10px;">
{{ u.last_login_at ? ('Login ' + (u.login_count || 1) + 'x') : 'Belum Pernah Login' }}
</q-badge></div><q-btn flat dense no-caps size="sm" color="teal-8" icon="edit" label="Reset" @click="openUserDialog(u)" /></div></q-card-section></q-card></div><q-table
v-else
flat
bordered
dense
:rows="filteredDefaultPwdUsers"
:columns="defaultPwdColumns"
row-key="id"
:rows-per-page-options="[15, 30, 50, 100, 0]"
:pagination="{ rowsPerPage: 25 }"
><template #body-cell-no_rumah="p"><q-td :props="p"><q-badge color="teal-8" class="text-weight-bold q-mr-xs">{{ p.row.no_rumah || '-' }}</q-badge><code class="text-caption text-grey-7">{{ p.row.username }}</code></q-td></template><template #body-cell-nama="p"><q-td :props="p"><div class="text-weight-bold text-grey-9">{{ p.row.nama }}</div><div class="text-caption text-grey-6">{{ p.row.no_hp || '-' }}<span v-if="p.row.email"> · {{ p.row.email }}</span></div></q-td></template><template #body-cell-role="p"><q-td :props="p"><q-badge :color="getRoleBadgeColor(p.row.role)">{{ p.row.role_label || getRoleBadgeLabel(p.row.role) }}</q-badge></q-td></template><template #body-cell-jenis_default="p"><q-td :props="p"><q-badge color="red-8" outline>{{ p.row.jenis_default }}</q-badge><div v-if="!p.row.is_active_house" class="text-caption text-amber-9" style="font-size: 10px;">
{{ p.row.status !== 'Aktif' ? 'Akun Nonaktif' : (p.row.kk_status_hunian || 'Non-Rumah Aktif') }}
</div></q-td></template><template #body-cell-last_login_at="p"><q-td :props="p"><template v-if="p.row.last_login_at"><q-badge color="teal-7">{{ p.row.login_count || 1 }}x Login</q-badge><div class="text-caption text-grey-6" style="font-size: 11px;">{{ formatLoginTime(p.row.last_login_at) }}</div></template><q-badge v-else color="grey-6" outline>Belum Pernah Login</q-badge></q-td></template><template #body-cell-actions="p"><q-td :props="p" class="text-right"><q-btn flat dense no-caps size="sm" color="teal-8" icon="edit" label="Reset" @click="openUserDialog(p.row)" /></q-td></template></q-table></q-card-section><q-card-actions align="between" class="q-px-md q-py-sm bg-grey-1 col-auto" style="border-top: 1px solid #e2e8f0;"><div class="text-caption text-grey-7">
Total ditampilkan: <strong>{{ filteredDefaultPwdUsers.length }}</strong> akun · File Excel tidak memuat password asli (aman untuk pengingat warga).
</div><q-btn flat no-caps color="grey-8" label="Tutup" v-close-popup /></q-card-actions></q-card></q-dialog><q-dialog v-model="roleManagerDialog" persistent><q-card style="width: 640px; max-width: 96vw;"><q-card-section class="bg-indigo-8 text-white row items-center justify-between"><div><div class="text-subtitle1 text-weight-bold">Kelola Daftar Peran (Role)</div><div class="text-caption text-indigo-2">Tambah, ubah, atau hapus peran pengurus &amp; warga agar fleksibel sesuai struktur RT</div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="scroll" style="max-height: 74vh;"><div class="q-pa-md rounded-borders bg-grey-1 q-mb-md" style="border: 1px solid #cbd5e1;"><div class="text-subtitle2 text-weight-bold text-indigo-9 q-mb-sm">
{{ editingRoleCode ? 'Edit Peran: ' + roleDraft.label : 'Tambah Peran Baru' }}
</div><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><q-input
v-model="roleDraft.label"
outlined dense bg-color="white"
label="Nama Peran *"
placeholder="Contoh: Koordinator Blok A, Seksi Keamanan"
/></div><div class="col-12 col-sm-6"><q-select
v-model="roleDraft.base_role"
:options="baseRoleOptions"
option-value="value"
option-label="label"
emit-value map-options
outlined dense bg-color="white"
label="Tingkat Hak Akses Dasar"
/></div><div class="col-12 col-sm-6"><q-select
v-model="roleDraft.color"
:options="roleColorOptions"
option-value="value"
option-label="label"
emit-value map-options
outlined dense bg-color="white"
label="Warna Badge"
><template #append><q-badge :color="roleDraft.color || 'teal-8'" style="min-width: 18px; height: 18px;" /></template></q-select></div><div class="col-12 col-sm-6 row items-center justify-end q-gutter-xs"><q-btn v-if="editingRoleCode" flat dense color="grey-7" label="Batal Edit" @click="resetRoleDraft" /><q-btn unelevated color="indigo-8" :icon="editingRoleCode ? 'check' : 'add'" :label="editingRoleCode ? 'Terapkan Perubahan' : 'Tambahkan ke Daftar'" @click="addOrUpdateRoleDraft" /></div></div><div class="text-caption text-grey-6 q-mt-xs">
Pratinjau badge: <q-badge :color="roleDraft.color || 'teal-8'">{{ roleDraft.label || 'Nama Peran' }}</q-badge></div></div><div class="row items-center justify-between q-mb-xs"><div class="text-subtitle2 text-weight-bold text-grey-9">Peran Kustom ({{ customRoles.length }})</div><q-btn flat dense no-caps size="sm" color="grey-7" icon="restart_alt" label="Muat Default Pengurus RT" @click="restoreDefaultCustomRoles" /></div><q-list bordered separator class="rounded-borders bg-white q-mb-md"><q-item v-if="!customRoles.length"><q-item-section class="text-caption text-grey-6 text-center">Belum ada peran kustom. Tambahkan di formulir atas.</q-item-section></q-item><q-item v-for="cr in customRoles" :key="cr.code" dense class="q-py-xs"><q-item-section><div class="row items-center q-gutter-xs"><q-badge :color="cr.color || 'teal-8'">{{ cr.label }}</q-badge><q-badge outline color="grey-7">{{ baseRoleShortLabel(cr.base_role) }}</q-badge></div><div class="text-caption text-grey-6">Kode: <code>{{ cr.code }}</code></div></q-item-section><q-item-section side><div class="row q-gutter-xs"><q-btn flat dense round size="sm" icon="edit" color="indigo-7" @click="startEditRole(cr)" /><q-btn flat dense round size="sm" icon="delete" color="negative" @click="removeCustomRole(cr)" /></div></q-item-section></q-item></q-list><div class="text-caption text-weight-bold text-grey-7 q-mb-xs">Peran Inti Sistem (Tidak dapat dihapus)</div><div class="row q-gutter-xs"><q-badge color="blue-grey-7" class="q-pa-xs">Warga RT (warga)</q-badge><q-badge color="indigo-8" class="q-pa-xs">Bendahara (bendahara)</q-badge><q-badge color="indigo-9" class="q-pa-xs">Security (security)</q-badge><q-badge color="teal-7" class="q-pa-xs">Petugas Kebersihan (kebersihan)</q-badge><q-badge color="deep-purple-8" class="q-pa-xs">Superadmin (superadmin)</q-badge></div></q-card-section><q-separator /><q-card-actions align="right" class="q-pa-md"><q-btn flat label="Tutup" v-close-popup /><q-btn unelevated color="indigo-8" icon="save" label="Simpan Daftar Peran" :loading="savingRoles" @click="saveCustomRoles" /></q-card-actions></q-card></q-dialog></div>
`,
setup(props, { emit }) {
const { ref, reactive, computed, watch, onMounted } = Vue;
const $q = Quasar.useQuasar();
const isSuperadmin = computed(() => props.user && props.user.role === 'superadmin');
const isAdminUser = computed(() => SiwargaAPI.isAdminRole(props.user, props.settings));
const isKetuaRtOrSuperadmin = computed(() => {
const u = props.user;
if (!u) return false;
const r = String(u.role || '').trim().toLowerCase();
const lbl = String(u.role_label || '').trim().toLowerCase();
return r === 'superadmin' || r === 'ketua_rt' || lbl === 'ketua rt';
});
const themePresets = SiwargaAPI.THEME_PRESETS || [];
const savedThemeObj = ref(SiwargaAPI.parseAppTheme(props.settings));
const themeDraft = reactive({
preset: savedThemeObj.value.preset || 'teal',
custom_primary: savedThemeObj.value.custom_primary || savedThemeObj.value.primary || '#0f766e'
});
const savingTheme = ref(false);
const themeCustomHexPicker = computed(() =>
/^#[0-9a-fA-F]{6}$/.test(String(themeDraft.custom_primary || '').trim())
? String(themeDraft.custom_primary).trim()
: '#0f766e'
);
const themeHasUnsavedChanges = computed(() =>
themeDraft.preset !== (savedThemeObj.value.preset || 'teal') ||
(themeDraft.preset === 'custom' && String(themeDraft.custom_primary || '').toLowerCase() !== String(savedThemeObj.value.custom_primary || '').toLowerCase())
);
function selectThemePreset(code) {
themeDraft.preset = code;
const found = themePresets.find(p => p.code === code);
if (found) themeDraft.custom_primary = found.primary;
SiwargaAPI.applyAppTheme({ preset: code, custom_primary: '' }, true);
}
function onPickCustomThemeColor(hex) {
if (!/^#[0-9a-fA-F]{6}$/.test(String(hex || ''))) return;
themeDraft.preset = 'custom';
themeDraft.custom_primary = String(hex).toLowerCase();
SiwargaAPI.applyAppTheme({ preset: 'custom', custom_primary: themeDraft.custom_primary }, true);
}
function onInputCustomThemeHex(val) {
const s = String(val || '').trim();
if (/^#[0-9a-fA-F]{6}$/.test(s)) {
themeDraft.preset = 'custom';
SiwargaAPI.applyAppTheme({ preset: 'custom', custom_primary: s.toLowerCase() }, true);
}
}
function resetThemeDefault() {
selectThemePreset('teal');
}
function revertThemePreview() {
themeDraft.preset = savedThemeObj.value.preset || 'teal';
themeDraft.custom_primary = savedThemeObj.value.custom_primary || savedThemeObj.value.primary || '#0f766e';
SiwargaAPI.applyAppTheme(savedThemeObj.value, true);
}
async function saveAppTheme() {
if (!isSuperadmin.value) return;
if (themeDraft.preset === 'custom' && !/^#[0-9a-fA-F]{6}$/.test(String(themeDraft.custom_primary || '').trim())) {
$q.notify({ type: 'warning', message: 'Masukkan kode warna HEX 6 digit yang valid (contoh: #1d4ed8).' });
return;
}
savingTheme.value = true;
try {
const updated = await SiwargaAPI.call('saveAppTheme', {
preset: themeDraft.preset,
custom_primary: themeDraft.preset === 'custom' ? String(themeDraft.custom_primary).trim().toLowerCase() : ''
});
Object.assign(form, updated || {});
savedThemeObj.value = SiwargaAPI.parseAppTheme(updated || form);
SiwargaAPI.applyAppTheme(savedThemeObj.value, false);
emit('settings-updated', updated);
$q.notify({ type: 'positive', message: 'Tema warna aplikasi berhasil disimpan & aktif untuk seluruh pengguna!' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
savingTheme.value = false;
}
}
const customRoles = ref(SiwargaAPI.parseCustomRoles(props.settings));
const roleManagerDialog = ref(false);
const savingRoles = ref(false);
const editingRoleCode = ref('');
const roleDraft = reactive({ label: '', base_role: 'warga', color: 'teal-8' });
const baseRoleOptions = [
{ value: 'warga', label: 'Warga (Lihat & Bayar IPL Sendiri)' },
{ value: 'bendahara', label: 'Bendahara (Kelola IPL, Verifikasi & Kas)' },
{ value: 'admin', label: 'Pengurus Inti (Kelola Data Warga, Surat & Pengaturan)' }
];
const roleColorOptions = [
{ value: 'teal-8', label: 'Hijau Teal' },
{ value: 'cyan-9', label: 'Biru Cyan' },
{ value: 'light-blue-9', label: 'Biru Langit' },
{ value: 'indigo-8', label: 'Biru Indigo' },
{ value: 'purple-8', label: 'Ungu' },
{ value: 'green-8', label: 'Hijau Daun' },
{ value: 'amber-9', label: 'Kuning / Oranye' },
{ value: 'deep-orange-8', label: 'Oranye Tua' },
{ value: 'pink-8', label: 'Merah Muda' },
{ value: 'blue-grey-8', label: 'Abu-abu Gelap' }
];
const allRoleItems = computed(() => {
const cores = SiwargaAPI.CORE_ROLES.filter(r => r.code !== 'superadmin');
return cores.concat(customRoles.value);
});
const roleOptions = computed(() =>
allRoleItems.value.map(r => ({ value: r.code, label: r.label }))
);
const filterRoleOptions = computed(() =>
[{ value: 'Semua', label: 'Semua Peran' }].concat(
SiwargaAPI.CORE_ROLES.concat(customRoles.value).map(r => ({ value: r.code, label: r.label }))
)
);
function getRoleMetaLocal(code) {
const c = String(code || 'warga').trim().toLowerCase();
const all = SiwargaAPI.CORE_ROLES.concat(customRoles.value);
const found = all.find(r => r.code === c);
return found || { code: c, label: code || 'Warga RT', base_role: 'warga', color: 'blue-grey-7' };
}
function getRoleBadgeColor(code) {
return getRoleMetaLocal(code).color || 'blue-grey-7';
}
function getRoleBadgeLabel(code) {
return getRoleMetaLocal(code).label || code;
}
function isWargaBaseRole(code) {
return getRoleMetaLocal(code).base_role === 'warga';
}
function baseRoleShortLabel(base) {
if (base === 'admin') return 'Akses: Pengurus Inti';
if (base === 'bendahara') return 'Akses: Bendahara';
return 'Akses: Warga';
}
function isCustomRoleAllowed(menuKey, cr) {
const item = menuState[menuKey];
if (!item) return false;
const roles = Array.isArray(item.roles) ? item.roles : [];
const denied = Array.isArray(item.denied_roles) ? item.denied_roles : [];
if (roles.indexOf(cr.code) !== -1) return true;
if (denied.indexOf(cr.code) !== -1) return false;
return roles.indexOf(cr.base_role || 'warga') !== -1;
}
function toggleCustomRoleMenu(menuKey, cr) {
const item = menuState[menuKey];
if (!item) return;
if (!Array.isArray(item.roles)) item.roles = [];
if (!Array.isArray(item.denied_roles)) item.denied_roles = [];
const currentlyOn = isCustomRoleAllowed(menuKey, cr);
item.roles = item.roles.filter(r => r !== cr.code);
item.denied_roles = item.denied_roles.filter(r => r !== cr.code);
if (currentlyOn) {
item.denied_roles.push(cr.code);
} else {
item.roles.push(cr.code);
}
}
function openRoleManager() {
resetRoleDraft();
roleManagerDialog.value = true;
}
function resetRoleDraft() {
editingRoleCode.value = '';
roleDraft.label = '';
roleDraft.base_role = 'warga';
roleDraft.color = 'teal-8';
}
function startEditRole(cr) {
editingRoleCode.value = cr.code;
roleDraft.label = cr.label;
roleDraft.base_role = cr.base_role || 'warga';
roleDraft.color = cr.color || 'teal-8';
}
function addOrUpdateRoleDraft() {
const label = String(roleDraft.label || '').trim();
if (!label) {
$q.notify({ type: 'warning', message: 'Nama peran wajib diisi.' });
return;
}
if (editingRoleCode.value) {
const idx = customRoles.value.findIndex(r => r.code === editingRoleCode.value);
if (idx >= 0) {
customRoles.value[idx] = {
code: editingRoleCode.value,
label: label,
base_role: roleDraft.base_role || 'warga',
color: roleDraft.color || 'teal-8',
core: false
};
}
resetRoleDraft();
return;
}
const code = label.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_+|_+$/g, '').slice(0, 40);
if (!code || ['superadmin', 'admin', 'bendahara', 'warga'].indexOf(code) !== -1) {
$q.notify({ type: 'warning', message: 'Nama peran tersebut sudah termasuk peran inti sistem.' });
return;
}
if (customRoles.value.some(r => r.code === code)) {
$q.notify({ type: 'warning', message: 'Peran dengan kode "' + code + '" sudah ada di daftar.' });
return;
}
customRoles.value.push({
code: code,
label: label,
base_role: roleDraft.base_role || 'warga',
color: roleDraft.color || 'teal-8',
core: false
});
resetRoleDraft();
}
function removeCustomRole(cr) {
const usedCount = users.value.filter(u => u.role === cr.code).length;
if (usedCount > 0) {
$q.dialog({
title: 'Hapus Peran "' + cr.label + '"?',
message: 'Saat ini ada ' + usedCount + ' akun yang menggunakan peran ini. Jika dihapus, akun tersebut akan otomatis memakai hak akses standar (Warga) hingga peran akunnya diubah. Lanjutkan?',
cancel: { label: 'Batal', flat: true },
ok: { label: 'Ya, Hapus', color: 'negative', unelevated: true }
}).onOk(() => {
customRoles.value = customRoles.value.filter(r => r.code !== cr.code);
});
} else {
customRoles.value = customRoles.value.filter(r => r.code !== cr.code);
}
}
function restoreDefaultCustomRoles() {
const existing = {};
customRoles.value.forEach(r => { existing[r.code] = true; });
SiwargaAPI.DEFAULT_CUSTOM_ROLES.forEach(r => {
if (!existing[r.code]) customRoles.value.push(Object.assign({ core: false }, r));
});
$q.notify({ type: 'info', message: 'Daftar peran pengurus default RT dimuat. Klik Simpan Daftar Peran untuk menyimpan.' });
}
async function saveCustomRoles() {
savingRoles.value = true;
try {
const updated = await SiwargaAPI.call('saveCustomRoles', {
roles: customRoles.value.map(r => ({
code: r.code,
label: r.label,
base_role: r.base_role || 'warga',
color: r.color || 'teal-8'
}))
});
Object.assign(form, updated || {});
customRoles.value = SiwargaAPI.parseCustomRoles(updated || form);
emit('settings-updated', updated);
$q.notify({ type: 'positive', message: 'Daftar peran berhasil disimpan!' });
roleManagerDialog.value = false;
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
savingRoles.value = false;
}
}
const menuState = reactive(SiwargaAPI.parseMenuConfig(props.settings));
if (!menuState._features) {
menuState._features = { tab_profile: true, tab_push: true, tab_whatsapp: true, tab_users: true, tab_archive: false, login_as: false, program_kerja: true, presensi: true, presensi_gps: true, email_notif_ipl: true, faq_pengurus: true, faq_warga: true, force_change_default_password: true, donasi_warga: true };
}
if (!menuState._permissions) menuState._permissions = {};
if (!Array.isArray(menuState._permissions.archive_access_roles)) {
menuState._permissions.archive_access_roles = ['superadmin', 'ketua_rt'];
}
if (!Array.isArray(menuState._permissions.login_as_roles)) {
menuState._permissions.login_as_roles = ['superadmin', 'ketua_rt'];
}
const featureToggleItems = [
{ key: 'tab_profile', category: 'Tab Pengaturan', icon: 'home_work', label: 'Identitas RT & Keuangan', desc: 'Tab pengaturan logo perumahan, kop surat, nama pengurus, rekening kas RT, dan nominal IPL default.' },
{ key: 'tab_push', category: 'Tab Pengaturan', icon: 'notifications_active', label: 'Push Notif HP', desc: 'Tab konfigurasi OneSignal, ikon lonceng & banner aktivasi notifikasi HP, serta pengiriman push notification.' },
{ key: 'tab_whatsapp', category: 'Tab Pengaturan', icon: 'chat', label: 'WhatsApp API', desc: 'Tab pengaturan WhatsApp API (Fonnte/Wablas/Meta) serta tombol kirim pengingat & log WA di menu Tagihan IPL.' },
{ key: 'tab_users', category: 'Tab Pengaturan', icon: 'manage_accounts', label: 'Akun Pengguna', desc: 'Tab manajemen tambah, edit, reset password/PIN, dan hapus akun pengguna warga, pengurus, & petugas.' },
{ key: 'tab_archive', category: 'Tab Pengaturan', icon: 'inventory_2', label: 'Arsip & Kapasitas DB', desc: 'Tab monitoring kapasitas Google Sheets, backup Drive, tutup buku tahunan, audit log, & pemantau keamanan (khusus peran terpilih saat ON).' },
{ key: 'login_as', category: 'Keamanan & Support', icon: 'switch_account', label: 'Login As (Masuk Sebagai Pengguna)', desc: 'Izinkan peran pengurus terpilih masuk sementara ke akun pengguna lain tanpa password. Saat OFF, hanya Superadmin yang dapat memakainya untuk support.' },
{ key: 'force_change_default_password', category: 'Keamanan & Support', icon: 'lock_reset', label: 'Wajib Ganti Password Bawaan (Fitur Tambahan)', desc: 'Modul tambahan untuk paket penjualan: jika ON, memunculkan tombol ON/OFF "Wajib Ganti Password Bawaan" di akun Ketua RT agar Ketua RT bisa mengaktifkan/mematikan aturan wajib ganti password warga.' },
{ key: 'program_kerja', category: 'Modul Tambahan', icon: 'assignment_turned_in', label: 'Program Kerja Divisi', desc: 'Modul penyusunan program kerja & ajuan anggaran per divisi, monitoring Ketua RT/Bendahara, & export Excel/PDF.' },
{ key: 'presensi', category: 'Modul Tambahan', icon: 'badge', label: 'Presensi Security & Kebersihan', desc: 'Modul absen masuk/pulang selfie kamera (< 1 MB) & rekap kehadiran petugas.' },
{ key: 'presensi_gps', category: 'Modul Tambahan', icon: 'my_location', label: 'Validasi Lokasi GPS Presensi (Fitur Tambahan)', desc: 'Fitur tambahan untuk paket penjualan: jika ON, memunculkan tombol Atur GPS & saklar ON/OFF lokasi di role Ketua RT. Jika OFF, presensi petugas berjalan murni selfie + jam WIB tanpa membaca GPS.' },
{ key: 'email_notif_ipl', category: 'Tab & Modul', icon: 'mark_email_read', label: 'Notifikasi Email Pembayaran IPL', desc: 'Menampilkan tab Notif Email IPL di Pengaturan RT serta mengirim email otomatis ke warga saat bukti IPL diverifikasi Lunas/Ditolak atau rapel.' },
{ key: 'faq_pengurus', category: 'Modul Tambahan', icon: 'help_center', label: 'FAQ & Panduan Pengurus', desc: 'Pusat bantuan & rangkuman panduan operasional aplikasi khusus untuk seluruh role Pengurus RT (tersembunyi dari warga & petugas).' },
{ key: 'faq_warga', category: 'Modul Tambahan', icon: 'live_help', label: 'FAQ Warga (Dikelola Pengurus)', desc: 'Menu tanya-jawab informasi lingkungan untuk warga (kartu akses, stiker, aturan, dll.) yang dapat ditambah & diperbarui langsung oleh Pengurus RT.' },
{ key: 'donasi_warga', category: 'Modul Tambahan', icon: 'volunteer_activism', label: 'Donasi / Sumbangan Warga (Fitur Tambahan)', desc: 'Fitur tambahan untuk paket penjualan: jika ON, Ketua RT dapat mengaktifkan/mematikan galang donasi warga per program dan donasi yang disetujui otomatis tercatat masuk ke Buku Kas RT.' }
];
function isFeatureActive(featureKey) {
if (!menuState._features) return featureKey !== 'tab_archive' && featureKey !== 'login_as';
return menuState._features[featureKey] !== false;
}
const adminCustomRoleOptions = computed(() =>
(customRoles.value || []).filter(cr => cr && cr.base_role === 'admin')
);
function isLoginAsRoleAllowed(roleCode) {
const c = String(roleCode || '').trim().toLowerCase();
if (c === 'superadmin') return true;
const list = (menuState._permissions && Array.isArray(menuState._permissions.login_as_roles))
? menuState._permissions.login_as_roles
: [];
return list.indexOf(c) !== -1;
}
function toggleLoginAsRole(roleCode) {
const c = String(roleCode || '').trim().toLowerCase();
if (!c || c === 'superadmin') return;
if (!menuState._permissions) menuState._permissions = {};
if (!Array.isArray(menuState._permissions.login_as_roles)) {
menuState._permissions.login_as_roles = ['superadmin', 'ketua_rt'];
}
const list = menuState._permissions.login_as_roles;
const idx = list.indexOf(c);
if (idx === -1) list.push(c);
else list.splice(idx, 1);
}
function isArchiveRoleAllowed(roleCode) {
const c = String(roleCode || '').trim().toLowerCase();
if (c === 'superadmin') return true;
const list = (menuState._permissions && Array.isArray(menuState._permissions.archive_access_roles))
? menuState._permissions.archive_access_roles
: [];
return list.indexOf(c) !== -1;
}
function toggleArchiveRole(roleCode) {
const c = String(roleCode || '').trim().toLowerCase();
if (!c || c === 'superadmin') return;
if (!menuState._permissions) menuState._permissions = {};
if (!Array.isArray(menuState._permissions.archive_access_roles)) {
menuState._permissions.archive_access_roles = ['superadmin', 'ketua_rt'];
}
const list = menuState._permissions.archive_access_roles;
const idx = list.indexOf(c);
if (idx === -1) list.push(c);
else list.splice(idx, 1);
}
const savingForcePwdToggle = ref(false);
const canSeeForcePwdControl = computed(() =>
isKetuaRtOrSuperadmin.value && isFeatureActive('force_change_default_password')
);
const forceChangePwdRuleBool = computed(() => {
const raw = form.enforce_change_default_password !== undefined && String(form.enforce_change_default_password).trim() !== ''
? form.enforce_change_default_password
: ((props.settings && props.settings.enforce_change_default_password) || '');
return String(raw).trim().toLowerCase() !== 'false';
});
async function onToggleForceChangePwd(val) {
if (!canSeeForcePwdControl.value) return;
savingForcePwdToggle.value = true;
try {
const nextVal = val ? 'true' : 'false';
const updated = await SiwargaAPI.call('saveSettings', { enforce_change_default_password: nextVal });
form.enforce_change_default_password = nextVal;
if (updated && typeof updated === 'object') {
Object.assign(form, updated);
emit('settings-updated', updated);
} else {
emit('settings-updated', Object.assign({}, props.settings, { enforce_change_default_password: nextVal }));
}
$q.notify({
type: val ? 'positive' : 'info',
icon: val ? 'lock_reset' : 'lock_open',
message: val
? 'Wajib Ganti Password Bawaan diaktifkan (ON). Akun dengan password bawaan wajib mengganti password saat login.'
: 'Wajib Ganti Password Bawaan dinonaktifkan (OFF).'
});
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal menyimpan pengaturan.' });
} finally {
savingForcePwdToggle.value = false;
}
}
const canAccessArchiveTab = computed(() => {
if (isSuperadmin.value) return true;
if (!isFeatureActive('tab_archive')) return false;
const myRole = String((props.user && props.user.role) || '').trim().toLowerCase();
return Boolean(myRole && isArchiveRoleAllowed(myRole));
});
function isSettingsTabVisible(featureKey) {
if (isSuperadmin.value) return true;
if (featureKey === 'tab_archive') return canAccessArchiveTab.value;
return isAdminUser.value && isFeatureActive(featureKey);
}
const hasAnyVisibleSettingsTab = computed(() =>
isSuperadmin.value ||
canAccessArchiveTab.value ||
(isAdminUser.value && ['tab_profile', 'tab_push', 'email_notif_ipl', 'tab_whatsapp', 'tab_users'].some(k => isFeatureActive(k)))
);
function resolveInitialSettingsTab() {
if (isSuperadmin.value) return 'menus';
const order = [
{ key: 'tab_profile', name: 'profile' },
{ key: 'tab_push', name: 'push' },
{ key: 'email_notif_ipl', name: 'email_ipl' },
{ key: 'tab_whatsapp', name: 'whatsapp' },
{ key: 'tab_users', name: 'users' },
{ key: 'tab_archive', name: 'archive' }
];
const first = order.find(o => isSettingsTabVisible(o.key));
return first ? first.name : 'profile';
}
const tab = ref(resolveInitialSettingsTab());
watch(() => JSON.stringify({ f: menuState._features || {}, a: (menuState._permissions && menuState._permissions.archive_access_roles) || [] }), () => {
if (isSuperadmin.value) return;
const tabToKey = { profile: 'tab_profile', push: 'tab_push', email_ipl: 'email_notif_ipl', whatsapp: 'tab_whatsapp', users: 'tab_users', archive: 'tab_archive' };
const curKey = tabToKey[tab.value];
if (curKey && !isSettingsTabVisible(curKey)) {
tab.value = resolveInitialSettingsTab();
}
});
const saving = ref(false);
const savingMenus = ref(false);
const form = reactive(Object.assign({}, props.settings));
const bankAccounts = ref(SiwargaAPI.parseBankAccounts(props.settings));
if (!bankAccounts.value.length) {
bankAccounts.value = [{ bank: '', norek: '', atas_nama: '', aktif: true }];
}
const menuGroups = [
{
title: 'Menu Utama',
groupKey: 'portal',
items: [
{ key: 'warga', defaultLabel: 'Data Warga & Keluarga', icon: 'groups', desc: 'Database Kartu Keluarga (KK) dan data individu warga RT.' },
{ key: 'surat', defaultLabel: 'Administrasi Surat', icon: 'description', desc: 'Pengajuan surat pengantar/keterangan RT, approval, dan PDF Drive.' },
{ key: 'info', defaultLabel: 'Informasi & Pengumuman', icon: 'campaign', desc: 'Papan pengumuman resmi RT dan lampiran edaran.' },
{ key: 'kegiatan', defaultLabel: 'Kegiatan & Pengaduan', icon: 'event_note', desc: 'Agenda kegiatan warga (RSVP) serta pengaduan/aspirasi lingkungan.' }
]
},
{
title: 'SIWARGA Finance',
groupKey: 'finance',
items: [
{ key: 'finance_ipl', defaultLabel: 'Tagihan IPL & Bayar', icon: 'receipt_long', desc: 'Tagihan IPL per rumah, upload bukti bayar, dan pengingat WhatsApp API.' },
{ key: 'finance_verif', defaultLabel: 'Verifikasi Bendahara', icon: 'verified', desc: 'Antrean verifikasi bukti transfer warga oleh Bendahara/Admin.' },
{ key: 'finance_kas', defaultLabel: 'Kas Masuk & Keluar', icon: 'swap_vert', desc: 'Pencatatan transaksi kas umum operasional RT dan kwitansi.' },
{ key: 'finance_report', defaultLabel: 'Buku Kas & Laporan', icon: 'account_balance', desc: 'Buku kas saldo berjalan, rekap kategori, CSV, dan cetak laporan.' }
]
}
];
const logoFile = ref(null);
const logoPreview = ref('');
const showWaToken = ref(false);
const showUserPwd = ref(false);
const testWaPhone = ref('');
const testingWa = ref(false);
const showPushKey = ref(false);
const testPushTitle = ref('Tes Notifikasi SIWARGA GKA');
const testPushMessage = ref('Push notification HP untuk Pengumuman & Kegiatan RT 009 sudah aktif!');
const testingPush = ref(false);
const testEmailIplTo = ref('');
const testingEmailIpl = ref(false);
const emailQuotaInfo = ref(null);
const upgradingPwds = ref(false);
const impersonatingId = ref('');
const searchUser = ref('');
const filterUserRole = ref('Semua');
const filterUserLogin = ref('Semua');
const loadingUsers = ref(false);
const users = ref([]);
const waProviderOptions = [
{ label: 'Fonnte (api.fonnte.com)', value: 'fonnte' },
{ label: 'Wablas (domain.wablas.com)', value: 'wablas' },
{ label: 'Meta WhatsApp Cloud API', value: 'meta' },
{ label: 'Custom Webhook (WAHA / Baileys / n8n)', value: 'custom' }
];
const waVars = ['{nama}', '{no_rumah}', '{periode}', '{nominal}', '{jatuh_tempo}', '{bank_info}', '{nama_rt}', '{nama_lingkungan}'];
const waAutoReminderBool = computed({
get: () => String(form.wa_auto_reminder) === 'true',
set: (v) => { form.wa_auto_reminder = v ? 'true' : 'false'; }
});
const pushNotifEnabledBool = computed({
get: () => String(form.push_notif_enabled) === 'true',
set: (v) => { form.push_notif_enabled = v ? 'true' : 'false'; }
});
const emailIplEnabledBool = computed({
get: () => String(form.email_ipl_enabled === undefined || form.email_ipl_enabled === '' ? 'true' : form.email_ipl_enabled) !== 'false',
set: (v) => { form.email_ipl_enabled = v ? 'true' : 'false'; }
});
const kkList = ref([]);
const userDialog = ref(false);
const syncingOrphans = ref(false);
const defaultPwdDialog = ref(false);
const loadingDefaultPwd = ref(false);
const exportingDefaultPwd = ref(false);
const defaultPwdUsers = ref([]);
const defaultPwdSummary = reactive({
total_users: 0,
total_active_houses: 0,
active_houses_default: 0,
active_houses_changed: 0,
all_active_total: 0,
all_active_default: 0,
all_active_changed: 0,
scanned_at: ''
});
const defaultPwdSearch = ref('');
const defaultPwdScope = ref('active_house');
const defaultPwdRoleFilter = ref('all');
const defaultPwdColumns = [
{ name: 'no_rumah', label: 'No. Rumah / Username', field: 'no_rumah', align: 'left', sortable: true },
{ name: 'nama', label: 'Nama & Kontak', field: 'nama', align: 'left', sortable: true },
{ name: 'role', label: 'Peran', field: 'role_label', align: 'center', sortable: true },
{ name: 'jenis_default', label: 'Status Password', field: 'jenis_default', align: 'left', sortable: true },
{ name: 'last_login_at', label: 'Status Login', field: 'last_login_at', align: 'left', sortable: true },
{ name: 'actions', label: 'Aksi', field: 'id', align: 'right' }
];
const defaultPwdChangedPct = computed(() => {
const tot = Number(defaultPwdSummary.total_active_houses || 0);
if (!tot) return 0;
return Math.round((Number(defaultPwdSummary.active_houses_changed || 0) / tot) * 100);
});
const filteredDefaultPwdUsers = computed(() => {
const q = String(defaultPwdSearch.value || '').trim().toLowerCase();
return (defaultPwdUsers.value || []).filter(u => {
if (defaultPwdScope.value === 'active_house' && !u.is_active_house) return false;
if (defaultPwdScope.value === 'all_active' && String(u.status || 'Aktif') !== 'Aktif') return false;
const r = String(u.role || 'warga').trim().toLowerCase();
if (defaultPwdRoleFilter.value === 'warga' && r !== 'warga') return false;
if (defaultPwdRoleFilter.value === 'petugas' && r !== 'security' && r !== 'kebersihan') return false;
if (defaultPwdRoleFilter.value === 'pengurus' && (r === 'warga' || r === 'security' || r === 'kebersihan')) return false;
if (!q) return true;
const hay = [u.no_rumah, u.username, u.nama, u.no_hp, u.email, u.role_label, u.jenis_default].join(' ').toLowerCase();
return hay.indexOf(q) !== -1;
});
});
async function loadDefaultPwdUsers() {
if (!isSuperadmin.value) return;
loadingDefaultPwd.value = true;
try {
const res = await SiwargaAPI.call('getDefaultPasswordUsers');
defaultPwdUsers.value = (res && Array.isArray(res.items)) ? res.items : [];
if (res && res.summary) Object.assign(defaultPwdSummary, res.summary);
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal memuat daftar akun belum ganti password.' });
} finally {
loadingDefaultPwd.value = false;
}
}
function openDefaultPwdDialog() {
if (!isSuperadmin.value) return;
defaultPwdDialog.value = true;
loadDefaultPwdUsers();
}
function loadXlsxScriptVerified(src) {
return new Promise((resolve, reject) => {
const ex = document.querySelector('script[src="' + src + '"]');
if (ex) {
if (ex.getAttribute('data-loaded') === 'true') return resolve();
ex.addEventListener('load', () => resolve(), { once: true });
ex.addEventListener('error', () => reject(new Error('Gagal memuat library Excel.')), { once: true });
return;
}
const s = document.createElement('script');
s.src = src;
if (window.SIWARGA_SRI && window.SIWARGA_SRI[src]) {
s.integrity = window.SIWARGA_SRI[src];
s.crossOrigin = 'anonymous';
}
s.onload = () => { s.setAttribute('data-loaded', 'true'); resolve(); };
s.onerror = () => reject(new Error('Gagal memuat library Excel.'));
document.head.appendChild(s);
});
}
async function exportDefaultPwdExcel() {
if (!isSuperadmin.value) return;
const rows = filteredDefaultPwdUsers.value;
if (!rows.length) {
$q.notify({ type: 'warning', message: 'Tidak ada data untuk diekspor.' });
return;
}
exportingDefaultPwd.value = true;
try {
const todayStr = new Date().toISOString().substring(0, 10);
const rtSlug = String((props.settings && props.settings.nama_rt) || 'RT').replace(/[^A-Za-z0-9]+/g, '_').replace(/^_+|_+$/g, '');
const scopeLabel = defaultPwdScope.value === 'active_house'
? 'Rumah Aktif Saja'
: (defaultPwdScope.value === 'all_active' ? 'Semua Akun Aktif' : 'Semua Akun');
const headers = [
'No', 'Blok', 'No. Rumah', 'Username', 'Nama Lengkap', 'Peran',
'No. HP / WA', 'Email', 'Status Hunian', 'Status Akun',
'Status Password', 'Status Login', 'Terakhir Login', 'Total Login'
];
const aoa = [
['DAFTAR AKUN BELUM GANTI PASSWORD BAWAAN — ' + ((props.settings && props.settings.nama_rt) || 'RT') + ' ' + ((props.settings && props.settings.nama_lingkungan) || '')],
['Tanggal Export: ' + todayStr + ' | Cakupan: ' + scopeLabel + ' | Total Belum Ganti: ' + rows.length + ' akun | Sudah Ganti (Rumah Aktif): ' + (defaultPwdSummary.active_houses_changed || 0) + '/' + (defaultPwdSummary.total_active_houses || 0) + ' (' + defaultPwdChangedPct.value + '%)'],
[],
headers
];
rows.forEach((u, idx) => {
aoa.push([
idx + 1,
u.blok || '-',
u.no_rumah || '-',
u.username || '-',
u.nama || '-',
u.role_label || getRoleBadgeLabel(u.role),
u.no_hp || '-',
u.email || '-',
u.kk_status_hunian || '-',
u.status || 'Aktif',
u.jenis_default || 'Masih Password Bawaan',
u.last_login_at ? 'Sudah Pernah Login' : 'Belum Pernah Login',
u.last_login_at ? formatLoginTime(u.last_login_at) : '-',
Number(u.login_count || 0)
]);
});
let xlsxLib = (window.XLSX && window.XLSX.utils && window.XLSX.writeFile) ? window.XLSX : null;
if (!xlsxLib) {
const urls = [
'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
'https://unpkg.com/xlsx@0.18.5/dist/xlsx.full.min.js'
];
for (let i = 0; i < urls.length; i++) {
try {
await loadXlsxScriptVerified(urls[i]);
if (window.XLSX && window.XLSX.utils && window.XLSX.writeFile) {
xlsxLib = window.XLSX;
break;
}
} catch (e) {}
}
}
if (xlsxLib) {
const ws = xlsxLib.utils.aoa_to_sheet(aoa);
ws['!cols'] = [
{ wch: 5 }, { wch: 7 }, { wch: 12 }, { wch: 14 }, { wch: 28 }, { wch: 20 },
{ wch: 16 }, { wch: 26 }, { wch: 13 }, { wch: 12 },
{ wch: 28 }, { wch: 20 }, { wch: 22 }, { wch: 11 }
];
ws['!merges'] = [
{ s: { r: 0, c: 0 }, e: { r: 0, c: headers.length - 1 } },
{ s: { r: 1, c: 0 }, e: { r: 1, c: headers.length - 1 } }
];
const wb = xlsxLib.utils.book_new();
xlsxLib.utils.book_append_sheet(wb, ws, 'Belum Ganti Password');
xlsxLib.writeFile(wb, 'Daftar_Belum_Ganti_Password_' + rtSlug + '_' + todayStr + '.xlsx');
$q.notify({ type: 'positive', icon: 'download_done', message: 'File Excel (' + rows.length + ' akun) berhasil diunduh.' });
} else {
const csvLines = aoa.map(row => row.map(cell => '"' + String(cell === undefined || cell === null ? '' : cell).replace(/"/g, '""') + '"').join(','));
const blob = new Blob(['\uFEFF' + csvLines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
const a = document.createElement('a');
a.href = URL.createObjectURL(blob);
a.download = 'Daftar_Belum_Ganti_Password_' + rtSlug + '_' + todayStr + '.csv';
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => URL.revokeObjectURL(a.href), 2000);
$q.notify({ type: 'info', message: 'Library Excel offline; data diunduh dalam format CSV.' });
}
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal mengekspor Excel.' });
} finally {
exportingDefaultPwd.value = false;
}
}
const userForm = reactive({ id: '', username: '', nama: '', role: 'warga', kk_id: '', no_rumah: '', password: '', status: 'Aktif' });
const userPagination = ref({
sortBy: 'last_login_at',
descending: true,
rowsPerPage: 15
});
const userColumns = [
{ name: 'username', label: 'Username', field: 'username', align: 'left', sortable: true },
{ name: 'nama', label: 'Nama', field: 'nama', align: 'left', sortable: true },
{ name: 'role', label: 'Role', field: 'role', align: 'center', sortable: true },
{ name: 'no_rumah', label: 'Rumah', field: 'no_rumah', align: 'center', sortable: true },
{ name: 'status', label: 'Status', field: 'status', align: 'center', sortable: true },
{
name: 'last_login_at',
label: 'Login Terakhir',
field: 'last_login_at',
align: 'left',
sortable: true,
sort: (a, b) => {
const ta = String(a || '').trim().substring(0, 19);
const tb = String(b || '').trim().substring(0, 19);
if (ta === tb) return 0;
if (!ta) return -1;
if (!tb) return 1;
return ta < tb ? -1 : 1;
}
},
{ name: 'actions', label: 'Aksi', field: 'id', align: 'right' }
];
function getLocalTodayStr() {
const d = new Date();
const pad = n => (n < 10 ? '0' + n : String(n));
return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
}
function isLoginToday(isoStr) {
if (!isoStr) return false;
return String(isoStr).trim().substring(0, 10) === getLocalTodayStr();
}
function formatLoginTime(val) {
if (!val) return '-';
const s = String(val).trim();
const tzMatch = s.match(/\s+(WIB|WITA|WIT|UTC[+-]\d{1,2}(?::\d{2})?)$/);
const tz = tzMatch ? tzMatch[1] : 'WIB';
return SiwargaAPI.formatDateTimeID(s) + ' ' + tz;
}
const kkOptions = computed(() => kkList.value.map(k => ({
value: k.id, label: k.no_rumah + ' — ' + k.kepala_keluarga, no_rumah: k.no_rumah
})));
const kkLookupMap = computed(() => {
const byId = {};
const byHouse = {};
(kkList.value || []).forEach(k => {
const id = String(k.id || '').trim();
const rm = String(k.no_rumah || '').trim().toUpperCase();
if (id) byId[id] = k;
if (rm) byHouse[rm] = k;
});
return { byId, byHouse };
});
function isActiveHouseUser(u) {
if (!u) return false;
if (String(u.status || 'Aktif').trim().toLowerCase() !== 'aktif') return false;
const roleLow = String(u.role || '').trim().toLowerCase();
if (roleLow === 'security' || roleLow === 'kebersihan') return false;
const rm = String(u.no_rumah || '').trim().toUpperCase();
if (!rm || rm === '-' || rm === 'SEKRETARIAT' || rm === 'PETUGAS') return false;
const kkId = String(u.kk_id || '').trim();
const k = (kkId && kkLookupMap.value.byId[kkId]) || kkLookupMap.value.byHouse[rm] || null;
const kkAktifRaw = u.kk_status_aktif || (k ? k.status_aktif : '');
const kkHunianRaw = u.kk_status_hunian || (k ? k.status_hunian : '');
if (kkAktifRaw && String(kkAktifRaw).trim().toLowerCase() !== 'aktif') return false;
if (kkHunianRaw && String(kkHunianRaw).trim().toLowerCase() === 'kosong') return false;
if (!k && !kkAktifRaw && String(u.role || '').trim().toLowerCase() === 'superadmin') return false;
return true;
}
const activeHouseTotal = computed(() => users.value.filter(isActiveHouseUser).length);
const userLoginStats = computed(() => {
const roleFiltered = users.value.filter(u => filterUserRole.value === 'Semua' || u.role === filterUserRole.value);
const base = roleFiltered.filter(isActiveHouseUser);
const nonAktifLainnya = roleFiltered.length - base.length;
let sudahLogin = 0;
let hariIni = 0;
let belumLogin = 0;
base.forEach(u => {
if (u.last_login_at) {
sudahLogin++;
if (isLoginToday(u.last_login_at)) hariIni++;
} else {
belumLogin++;
}
});
return { total: base.length, sudahLogin, hariIni, belumLogin, nonAktifLainnya };
});
const filteredUsers = computed(() => {
const q = (searchUser.value || '').toLowerCase();
return users.value
.filter(u => {
if (filterUserRole.value !== 'Semua' && u.role !== filterUserRole.value) return false;
const isAct = isActiveHouseUser(u);
if (filterUserLogin.value === 'Nonaktif / Lainnya') {
if (isAct) return false;
} else if (filterUserLogin.value !== 'Semua Akun') {
if (!(q && filterUserLogin.value === 'Semua') && !isAct) return false;
if (filterUserLogin.value === 'Hari Ini' && !isLoginToday(u.last_login_at)) return false;
if (filterUserLogin.value === 'Sudah Login' && !u.last_login_at) return false;
if (filterUserLogin.value === 'Belum Pernah Login' && !!u.last_login_at) return false;
}
if (!q) return true;
return [u.username, u.nama, u.no_rumah, u.role, getRoleBadgeLabel(u.role)].some(v => String(v || '').toLowerCase().includes(q));
})
.sort((a, b) => {
const ta = String(a.last_login_at || '').trim().substring(0, 19);
const tb = String(b.last_login_at || '').trim().substring(0, 19);
if (ta === tb) return 0;
if (!ta) return 1;
if (!tb) return -1;
return ta > tb ? -1 : 1;
});
});
function canLoginAs(row) {
if (!row || !props.user) return false;
const effCfg = Object.assign({}, props.settings, { menu_config_json: JSON.stringify(menuState) });
if (!SiwargaAPI.canUseLoginAs(props.user, effCfg)) return false;
if (String(row.id) === String(props.user.id)) return false;
if (String(row.status || 'Aktif') !== 'Aktif') return false;
const targetRole = String(row.role || '').trim().toLowerCase();
const myRole = String(props.user.role || '').trim().toLowerCase();
if (targetRole === 'superadmin' && !isSuperadmin.value) return false;
if (targetRole === 'ketua_rt' && !isSuperadmin.value && myRole !== 'ketua_rt') return false;
return true;
}
function confirmLoginAs(row) {
$q.dialog({
title: 'Login As — Masuk Sebagai Pengguna',
message: 'Masuk sementara sebagai ' + row.nama + ' (' + row.username + ' · ' + row.role + ')? Anda dapat kembali ke akun ' + props.user.nama + ' kapan saja dengan 1 klik.',
cancel: { label: 'Batal', flat: true },
ok: { label: 'Masuk Sebagai Akun Ini', color: 'deep-purple-8', unelevated: true },
persistent: true
}).onOk(async () => {
impersonatingId.value = row.id;
try {
const res = await SiwargaAPI.call('impersonateUser', { user_id: row.id });
emit('impersonate-started', res);
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
impersonatingId.value = '';
}
});
}
function onSelectKk(val) {
const found = kkList.value.find(k => k.id === val);
if (found) userForm.no_rumah = found.no_rumah;
}
function onChangeWaProvider(val) {
if (val === 'fonnte') form.wa_api_url = 'https://api.fonnte.com/send';
else if (val === 'wablas' && (!form.wa_api_url || form.wa_api_url.includes('fonnte'))) form.wa_api_url = 'https://jogja.wablas.com/api/send-message';
else if (val === 'meta' && (!form.wa_api_url || form.wa_api_url.includes('fonnte'))) form.wa_api_url = 'https://graph.facebook.com/v20.0/PHONE_NUMBER_ID/messages';
}
function appendWaVar(v) {
form.wa_template_ipl = (form.wa_template_ipl || '') + ' ' + v;
}
async function runTestWa() {
if (!testWaPhone.value) {
$q.notify({ type: 'warning', message: 'Masukkan nomor WA tujuan tes terlebih dahulu.' });
return;
}
testingWa.value = true;
try {
const res = await SiwargaAPI.call('testWhatsapp', {
phone: testWaPhone.value,
overrideSettings: {
wa_provider: form.wa_provider,
wa_api_url: form.wa_api_url,
wa_api_token: form.wa_api_token
}
});
$q.notify({ type: 'positive', message: 'Pesan tes terkirim ke ' + res.target });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
testingWa.value = false;
}
}
async function runTestPush() {
testingPush.value = true;
try {
const res = await SiwargaAPI.call('testPushNotification', {
onesignal_app_id: form.onesignal_app_id,
onesignal_rest_api_key: form.onesignal_rest_api_key,
title: testPushTitle.value,
message: testPushMessage.value
});
$q.notify({ type: 'positive', message: (res && res.message) || 'Tes Push Notification berhasil dikirim!' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
testingPush.value = false;
}
}
async function runTestEmailIpl() {
const target = String(testEmailIplTo.value || '').trim();
if (!target) {
$q.notify({ type: 'warning', message: 'Masukkan alamat email tujuan tes terlebih dahulu.' });
return;
}
testingEmailIpl.value = true;
try {
const res = await SiwargaAPI.call('testIplEmailNotification', {
to_email: target,
email_ipl_sender_name: form.email_ipl_sender_name || '',
email_ipl_footer_note: form.email_ipl_footer_note || ''
});
if (res && res.remaining_quota !== undefined && res.remaining_quota !== null) {
emailQuotaInfo.value = res.remaining_quota;
}
$q.notify({ type: 'positive', timeout: 5500, message: (res && res.message) || ('Email tes berhasil dikirim ke ' + target) });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
testingEmailIpl.value = false;
}
}
function resetMenuDefaults() {
const defs = SiwargaAPI.parseMenuConfig({});
Object.keys(defs).forEach(k => { menuState[k] = defs[k]; });
$q.notify({ type: 'info', message: 'Seluruh menu diatur ke default aktif. Klik Simpan untuk menerapkan.' });
}
function isFinanceManageRoleAllowed(roleCode) {
const list = (menuState._permissions && Array.isArray(menuState._permissions.finance_manage_roles))
? menuState._permissions.finance_manage_roles
: [];
return list.indexOf(roleCode) !== -1;
}
function toggleFinanceManageRole(roleCode) {
if (!menuState._permissions) menuState._permissions = {};
if (!Array.isArray(menuState._permissions.finance_manage_roles)) {
menuState._permissions.finance_manage_roles = ['superadmin', 'admin', 'bendahara', 'ketua_rt'];
}
const list = menuState._permissions.finance_manage_roles;
const idx = list.indexOf(roleCode);
if (idx === -1) list.push(roleCode);
else list.splice(idx, 1);
}
function isReportTtdRoleAllowed(roleCode) {
const list = (menuState._permissions && Array.isArray(menuState._permissions.report_ttd_roles))
? menuState._permissions.report_ttd_roles
: [];
return list.indexOf(roleCode) !== -1;
}
function toggleReportTtdRole(roleCode) {
if (!menuState._permissions) menuState._permissions = {};
if (!Array.isArray(menuState._permissions.report_ttd_roles)) {
menuState._permissions.report_ttd_roles = ['superadmin', 'admin', 'bendahara', 'ketua_rt', 'sekretaris'];
}
const list = menuState._permissions.report_ttd_roles;
const idx = list.indexOf(roleCode);
if (idx === -1) list.push(roleCode);
else list.splice(idx, 1);
}
const prokerDivisionRoleOptions = computed(() => {
const list = [];
const seen = {};
(customRoles.value || []).forEach(cr => {
const c = String((cr && cr.code) || '').trim().toLowerCase();
if (!c || c === 'ketua_rt' || c === 'superadmin' || c === 'admin' || c === 'warga' || seen[c]) return;
seen[c] = true;
list.push({ code: c, label: cr.label || c, color: cr.color || 'teal-8' });
});
if (!seen.bendahara) list.push({ code: 'bendahara', label: 'Bendahara', color: 'indigo-8' });
return list;
});
function isProkerDivEditAllowed(roleCode) {
const c = String(roleCode || '').trim().toLowerCase();
if (c === 'superadmin' || c === 'ketua_rt') return true;
const denied = (menuState._permissions && Array.isArray(menuState._permissions.proker_denied_edit_roles))
? menuState._permissions.proker_denied_edit_roles
: [];
return denied.indexOf(c) === -1;
}
function toggleProkerDivEdit(roleCode) {
const c = String(roleCode || '').trim().toLowerCase();
if (!c || c === 'superadmin' || c === 'ketua_rt') return;
if (!menuState._permissions) menuState._permissions = {};
if (!Array.isArray(menuState._permissions.proker_denied_edit_roles)) {
menuState._permissions.proker_denied_edit_roles = [];
}
const denied = menuState._permissions.proker_denied_edit_roles;
const idx = denied.indexOf(c);
if (idx === -1) denied.push(c);
else denied.splice(idx, 1);
}
async function saveMenuConfig() {
savingMenus.value = true;
try {
const payload = {
_groups: {
portal: String((menuState._groups && menuState._groups.portal) || '').trim(),
finance: String((menuState._groups && menuState._groups.finance) || '').trim()
},
_features: {
tab_profile: isFeatureActive('tab_profile'),
tab_push: isFeatureActive('tab_push'),
tab_whatsapp: isFeatureActive('tab_whatsapp'),
tab_users: isFeatureActive('tab_users'),
tab_archive: isFeatureActive('tab_archive'),
login_as: isFeatureActive('login_as'),
program_kerja: isFeatureActive('program_kerja'),
presensi: isFeatureActive('presensi'),
presensi_gps: isFeatureActive('presensi_gps'),
email_notif_ipl: isFeatureActive('email_notif_ipl'),
faq_pengurus: isFeatureActive('faq_pengurus'),
faq_warga: isFeatureActive('faq_warga'),
force_change_default_password: isFeatureActive('force_change_default_password'),
donasi_warga: isFeatureActive('donasi_warga')
},
_permissions: {
finance_manage_roles: (menuState._permissions && Array.isArray(menuState._permissions.finance_manage_roles))
? menuState._permissions.finance_manage_roles.slice()
: ['superadmin', 'admin', 'bendahara', 'ketua_rt'],
verif_revisi_roles: (menuState._permissions && Array.isArray(menuState._permissions.verif_revisi_roles))
? menuState._permissions.verif_revisi_roles.slice()
: ['superadmin', 'admin', 'bendahara'],
report_ttd_roles: (menuState._permissions && Array.isArray(menuState._permissions.report_ttd_roles))
? menuState._permissions.report_ttd_roles.slice()
: ['superadmin', 'admin', 'bendahara', 'ketua_rt', 'sekretaris'],
archive_access_roles: (menuState._permissions && Array.isArray(menuState._permissions.archive_access_roles))
? menuState._permissions.archive_access_roles.slice()
: ['superadmin', 'ketua_rt'],
login_as_roles: (menuState._permissions && Array.isArray(menuState._permissions.login_as_roles))
? menuState._permissions.login_as_roles.slice()
: ['superadmin', 'ketua_rt'],
proker_denied_edit_roles: (menuState._permissions && Array.isArray(menuState._permissions.proker_denied_edit_roles))
? menuState._permissions.proker_denied_edit_roles.slice()
: []
}
};
Object.keys(menuState).forEach(k => {
if (k === '_groups' || k === '_permissions' || k === '_features') return;
payload[k] = {
enabled: Boolean(menuState[k].enabled),
label: String(menuState[k].label || '').trim(),
roles: Array.isArray(menuState[k].roles) ? menuState[k].roles.slice() : [],
denied_roles: Array.isArray(menuState[k].denied_roles) ? menuState[k].denied_roles.slice() : []
};
});
const updated = await SiwargaAPI.call('saveMenuConfig', { menu_config: payload });
Object.assign(form, updated || {});
emit('settings-updated', updated);
$q.notify({ type: 'positive', message: 'Konfigurasi & nama menu berhasil diperbarui!' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
savingMenus.value = false;
}
}
async function loadUsers() {
if (!isAdminUser.value) {
if (tab.value === 'archive' && canAccessArchiveTab.value) {
if (!dbStats.sheets.length) loadDbStats();
loadSecurityMonitorStatus();
}
return;
}
loadingUsers.value = true;
try {
const [uRes, wRes, adminCfg] = await Promise.all([
SiwargaAPI.call('listUsers'),
SiwargaAPI.call('getWargaData'),
SiwargaAPI.call('getAdminSettings')
]);
users.value = uRes || [];
kkList.value = (wRes && wRes.keluarga) || [];
if (adminCfg) {
Object.assign(form, adminCfg);
emit('settings-updated', adminCfg);
const parsedBanks = SiwargaAPI.parseBankAccounts(adminCfg);
bankAccounts.value = parsedBanks.length ? parsedBanks : [{ bank: '', norek: '', atas_nama: '', aktif: true }];
const parsedMenus = SiwargaAPI.parseMenuConfig(adminCfg);
Object.keys(parsedMenus).forEach(k => { menuState[k] = parsedMenus[k]; });
customRoles.value = SiwargaAPI.parseCustomRoles(adminCfg);
const parsedTheme = SiwargaAPI.parseAppTheme(adminCfg);
savedThemeObj.value = parsedTheme;
themeDraft.preset = parsedTheme.preset || 'teal';
themeDraft.custom_primary = parsedTheme.custom_primary || parsedTheme.primary || '#0f766e';
}
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
loadingUsers.value = false;
}
}
function onPickLogo(file) {
logoPreview.value = '';
if (!file) return;
const reader = new FileReader();
reader.onload = () => { logoPreview.value = reader.result; };
reader.readAsDataURL(file);
}
function addBankAccount() {
bankAccounts.value.push({
bank: '',
norek: '',
atas_nama: (bankAccounts.value[0] && bankAccounts.value[0].atas_nama) || ('Kas ' + (form.nama_rt || 'RT')),
aktif: true
});
}
function removeBankAccount(idx) {
if (bankAccounts.value.length <= 1) return;
bankAccounts.value.splice(idx, 1);
}
function resetLogo() {
logoFile.value = null;
logoPreview.value = '';
form.logo_url = '';
}
async function saveProfile() {
saving.value = true;
try {
const cleanedBanks = bankAccounts.value
.map(a => ({
bank: String(a.bank || '').trim(),
norek: String(a.norek || '').trim(),
atas_nama: String(a.atas_nama || '').trim(),
aktif: a.aktif !== false
}))
.filter(a => a.bank || a.norek);
const primaryBank = cleanedBanks.find(a => a.aktif) || cleanedBanks[0] || { bank: '', norek: '', atas_nama: '' };
const payload = Object.assign({}, form, {
bank_nama: primaryBank.bank,
bank_norek: primaryBank.norek,
bank_atas_nama: primaryBank.atas_nama,
bank_accounts_json: JSON.stringify(cleanedBanks)
});
[
'ttd_ketua_rt_url', 'ttd_sekretaris_rt_url', 'ttd_sekretaris2_rt_url',
'ttd_bendahara_rt_url', 'ttd_bendahara2_rt_url', 'stempel_rt_url',
'popup_info_json', 'report_extra_cards_json', 'surat_templates_json',
'security_alert_enabled', 'security_alert_email', 'github_monitor_repo', 'github_monitor_branch'
].forEach(k => delete payload[k]);
if (logoFile.value) {
payload.logoFilePayload = await SiwargaAPI.readFileAsPayload(logoFile.value, { preserveTransparency: true, maxDim: 800, maxBytes: 800 * 1024 });
}
const updated = await SiwargaAPI.call('saveSettings', payload);
Object.assign(form, updated || {});
const refreshedBanks = SiwargaAPI.parseBankAccounts(updated || {});
bankAccounts.value = refreshedBanks.length ? refreshedBanks : [{ bank: '', norek: '', atas_nama: '', aktif: true }];
logoFile.value = null;
logoPreview.value = '';
emit('settings-updated', updated);
$q.notify({ type: 'positive', message: 'Pengaturan, rekening & logo RT berhasil disimpan.' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
saving.value = false;
}
}
async function runSetup() {
try {
const res = await SiwargaAPI.call('setupDatabase');
$q.notify({ type: 'positive', message: res.message || 'Database siap.' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
}
}
function fillDefaultWargaPwd() {
if (userForm.role === 'security' || userForm.role === 'kebersihan') {
const weakPins = ['000000', '111111', '222222', '333333', '444444', '555555', '666666', '777777', '888888', '999999', '123456', '654321', '123123', '112233'];
let pin = '';
do {
pin = String(Math.floor(100000 + Math.random() * 900000));
} while (weakPins.indexOf(pin) !== -1);
userForm.password = pin;
$q.notify({ type: 'info', timeout: 8000, message: 'PIN 6 digit acak petugas dibuat: ' + pin + ' (catat & berikan ke petugas secara pribadi)' });
return;
}
const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789@#';
let pwd = 'Gka';
for (let i = 0; i < 7; i++) {
pwd += chars.charAt(Math.floor(Math.random() * chars.length));
}
userForm.password = pwd;
showUserPwd.value = true;
$q.notify({ type: 'info', timeout: 7000, message: 'Password acak dibuat: ' + pwd + ' (catat & kirim ke warga secara pribadi)' });
}
function confirmUpgradeWargaPasswords() {
$q.dialog({
title: 'Upgrade Password Default Lama?',
message: 'Semua akun warga yang masih menggunakan password default lama akan ditingkatkan ke password awal yang lebih kuat (hash PBKDF/HMAC-SHA256 bersalt unik). Akun warga yang sudah mengganti password pribadinya TIDAK akan berubah.',
cancel: { label: 'Batal', flat: true },
ok: { label: 'Ya, Upgrade Sekarang', color: 'amber-9', unelevated: true },
persistent: true
}).onOk(async () => {
upgradingPwds.value = true;
try {
const res = await SiwargaAPI.call('upgradeWargaDefaultPasswords', { forceAll: false });
$q.notify({ type: 'positive', message: (res && res.message) || 'Upgrade password selesai.' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
upgradingPwds.value = false;
}
});
}
function openUserDialog(row) {
showUserPwd.value = false;
const mappedRow = row ? Object.assign({}, row, {
role: String(row.role || '').trim().toLowerCase() === 'admin' ? 'ketua_rt' : row.role,
password: ''
}) : null;
Object.assign(userForm, mappedRow || {
id: '', username: '', nama: '', role: 'warga', kk_id: '', no_rumah: '', password: '', status: 'Aktif'
});
userDialog.value = true;
}
async function submitUser() {
saving.value = true;
try {
const res = await SiwargaAPI.call('saveUser', Object.assign({}, userForm));
$q.notify({ type: 'positive', message: (res && res.message) || 'Akun pengguna berhasil disimpan.' });
userDialog.value = false;
loadUsers();
if (defaultPwdDialog.value && isSuperadmin.value) loadDefaultPwdUsers();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
saving.value = false;
}
}
function deleteUser(row) {
const targetKkId = String(row.kk_id || '').trim();
const targetHouse = String(row.no_rumah || '').trim().toUpperCase();
const hasLinkedHouse = Boolean(targetKkId || (targetHouse && targetHouse !== 'SEKRETARIAT'));
const sharedWithOther = hasLinkedHouse && users.value.some(u => {
if (String(u.id) === String(row.id)) return false;
const uKk = String(u.kk_id || '').trim();
const uRm = String(u.no_rumah || '').trim().toUpperCase();
return (targetKkId && uKk === targetKkId) || (!targetKkId && targetHouse && uRm === targetHouse);
});
let confirmMsg = 'Hapus akun ' + row.username + '?';
if (hasLinkedHouse && !sharedWithOther) {
confirmMsg = 'Hapus akun ' + row.username + ' beserta data Keluarga dan seluruh anggota Warga terkait (Rumah ' + (targetHouse || targetKkId) + ')? Tindakan ini tidak dapat dibatalkan.';
} else if (hasLinkedHouse && sharedWithOther) {
confirmMsg = 'Hapus akun ' + row.username + '? Data Keluarga & Warga pada rumah ' + (targetHouse || targetKkId) + ' tetap dipertahankan karena masih digunakan akun lain.';
}
$q.dialog({
title: 'Hapus Akun Pengguna?',
message: confirmMsg,
cancel: { label: 'Batal', flat: true },
ok: { label: 'Ya, Hapus', color: 'negative', unelevated: true },
persistent: true
}).onOk(async () => {
try {
const res = await SiwargaAPI.call('deleteUser', { id: row.id });
$q.notify({ type: 'positive', message: (res && res.message) || 'Akun dihapus.' });
loadUsers();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
}
});
}
async function confirmSyncOrphans() {
syncingOrphans.value = true;
try {
const preview = await SiwargaAPI.call('syncOrphanKeluargaWarga', { dryRun: true });
const kkCount = Number(preview && preview.orphan_keluarga_count) || 0;
const wCount = Number(preview && preview.orphan_warga_count) || 0;
if (kkCount === 0 && wCount === 0) {
$q.notify({ type: 'positive', message: 'Semua data Keluarga & Warga sudah sinkron dengan sheet Users.' });
return;
}
const items = (preview && preview.orphan_keluarga) || [];
const sampleLines = items.slice(0, 8).map(k => '• ' + (k.no_rumah || k.id) + ' — ' + (k.kepala_keluarga || '-') + ' (' + (k.warga_count || 0) + ' warga)');
if (items.length > 8) sampleLines.push('• ... dan ' + (items.length - 8) + ' keluarga lainnya');
const dangling = Number(preview && preview.orphan_warga_dangling_count) || 0;
if (dangling > 0) sampleLines.push('• ' + dangling + ' data Warga tanpa KK induk');
$q.dialog({
title: 'Bersihkan Data Keluarga & Warga Yatim?',
message: 'Ditemukan ' + kkCount + ' data Keluarga dan ' + wCount + ' data Warga yang akun Users-nya sudah tidak ada (Unit Kosong tetap aman):\n\n' + sampleLines.join('\n') + '\n\nHapus data yatim tersebut sekarang?',
style: 'white-space: pre-line;',
cancel: { label: 'Batal', flat: true },
ok: { label: 'Ya, Bersihkan Sekarang', color: 'deep-orange-8', unelevated: true },
persistent: true
}).onOk(async () => {
syncingOrphans.value = true;
try {
const res = await SiwargaAPI.call('syncOrphanKeluargaWarga', { dryRun: false });
$q.notify({ type: 'positive', message: (res && res.message) || 'Data yatim berhasil dibersihkan.' });
loadUsers();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
syncingOrphans.value = false;
}
});
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
syncingOrphans.value = false;
}
}
const loadingDbStats = ref(false);
const trimmingRows = ref(false);
const backingUpDb = ref(false);
const archivingYear = ref(false);
const dbStats = reactive({
spreadsheetName: '',
spreadsheetUrl: '',
maxCellsLimit: 10000000,
totalDataRows: 0,
totalAllocatedCells: 0,
totalEmptyTrailingRows: 0,
percentUsed: 0,
healthStatus: 'Aman',
currentSaldoAwal: 0,
sheets: [],
yearSummaries: [],
archiveHistory: []
});
const selectedArchiveYear = ref('');
const archiveConfirmDialog = ref(false);
const archiveConfirmInput = ref('');
const dbSheetColumns = [
{ name: 'name', label: 'Nama Sheet', field: 'name', align: 'left' },
{ name: 'dataRows', label: 'Baris Data', field: 'dataRows', align: 'right' },
{ name: 'maxCols', label: 'Kolom', field: 'maxCols', align: 'center' },
{ name: 'allocatedCells', label: 'Sel Teralokasi', field: 'allocatedCells', align: 'right' },
{ name: 'emptyTrailingRows', label: 'Baris Kosong Berlebih', field: 'emptyTrailingRows', align: 'right' }
];
const archiveYearOptions = computed(() =>
(dbStats.yearSummaries || []).map(y => ({
value: y.year,
label: 'Tahun ' + y.year + ' ke bawah (' + y.totalArchivableRows + ' baris)'
}))
);
const selectedYearSummary = computed(() =>
(dbStats.yearSummaries || []).find(y => String(y.year) === String(selectedArchiveYear.value)) || null
);
async function loadDbStats() {
if (!canAccessArchiveTab.value) return;
loadingDbStats.value = true;
try {
const res = await SiwargaAPI.call('getDbCapacityStats');
Object.assign(dbStats, {
spreadsheetName: '', spreadsheetUrl: '', maxCellsLimit: 10000000,
totalDataRows: 0, totalAllocatedCells: 0, totalEmptyTrailingRows: 0,
percentUsed: 0, healthStatus: 'Aman', currentSaldoAwal: 0,
sheets: [], yearSummaries: [], archiveHistory: []
}, res || {});
if (dbStats.yearSummaries.length && !dbStats.yearSummaries.some(y => y.year === selectedArchiveYear.value)) {
const curY = String(new Date().getFullYear());
const prevY = dbStats.yearSummaries.find(y => y.year < curY);
selectedArchiveYear.value = prevY ? prevY.year : dbStats.yearSummaries[0].year;
}
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
loadingDbStats.value = false;
}
}
async function runTrimEmptyRows() {
trimmingRows.value = true;
try {
const res = await SiwargaAPI.call('trimEmptySheetRows');
$q.notify({ type: 'positive', message: (res && res.message) || 'Baris kosong berhasil dibersihkan.' });
loadDbStats();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
trimmingRows.value = false;
}
}
async function runBackupOnly() {
backingUpDb.value = true;
try {
const res = await SiwargaAPI.call('archiveYearData', { mode: 'backup_only' });
$q.notify({ type: 'positive', timeout: 6000, message: (res && res.message) || 'Backup penuh berhasil dibuat di Google Drive!' });
loadDbStats();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
backingUpDb.value = false;
}
}
function openArchiveConfirmDialog() {
if (!selectedYearSummary.value) return;
archiveConfirmInput.value = '';
archiveConfirmDialog.value = true;
}
async function confirmArchiveCloseBook() {
if (!selectedYearSummary.value) return;
archivingYear.value = true;
try {
const res = await SiwargaAPI.call('archiveYearData', {
mode: 'close_book',
cutoffYear: selectedYearSummary.value.year,
confirmText: archiveConfirmInput.value
});
if (res && res.settings) {
Object.assign(form, res.settings);
emit('settings-updated', res.settings);
}
archiveConfirmDialog.value = false;
archiveConfirmInput.value = '';
$q.notify({ type: 'positive', timeout: 8000, message: (res && res.message) || 'Arsip & Tutup Buku berhasil!' });
loadDbStats();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
archivingYear.value = false;
}
}
function onUserUsernameInput(val) {
const s = String(val || '').replace(/^\s+/, '');
const trimmed = s.trim();
const isHouse = /^[a-zA-Z]{1,3}\d/.test(trimmed);
userForm.username = (isHouse || userForm.role === 'warga') ? s.toUpperCase() : s;
}
const lockingDrive = ref(false);
const loadingAuditLogs = ref(false);
const auditLogs = ref([]);
const checkingSecurity = ref(false);
const testingAlertEmail = ref(false);
const savingSecMon = ref(false);
const secMonForm = reactive({
alert_enabled: true,
alert_email: 'infogka09@gmail.com',
github_repo: 'infogka09/siwarga',
github_branch: 'main'
});
const secMonStatus = reactive({
github_repo: 'infogka09/siwarga',
github_branch: 'main',
last_check_at: '',
drive_ok: true,
drive_summary: '',
last_commit: null
});
function applySecMonStatus(st) {
if (!st || typeof st !== 'object') return;
secMonForm.alert_enabled = st.alert_enabled !== false;
secMonForm.alert_email = st.alert_email || 'infogka09@gmail.com';
secMonForm.github_repo = st.github_repo || 'infogka09/siwarga';
secMonForm.github_branch = st.github_branch || 'main';
secMonStatus.github_repo = secMonForm.github_repo;
secMonStatus.github_branch = secMonForm.github_branch;
secMonStatus.last_check_at = st.last_check_at || '';
secMonStatus.drive_ok = st.drive_ok !== false;
secMonStatus.drive_summary = st.drive_summary || '';
secMonStatus.last_commit = st.last_commit || null;
}
async function loadSecurityMonitorStatus() {
if (!canAccessArchiveTab.value) return;
try {
const st = await SiwargaAPI.call('getSecurityMonitorStatus');
applySecMonStatus(st);
} catch (e) {}
}
async function saveSecurityMonitorConfig() {
if (!canAccessArchiveTab.value) return;
savingSecMon.value = true;
try {
const st = await SiwargaAPI.call('saveSecurityMonitorConfig', Object.assign({}, secMonForm));
applySecMonStatus(st);
$q.notify({ type: 'positive', message: 'Pengaturan pemantau keamanan & email alert berhasil disimpan.' });
loadAuditLogs();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
savingSecMon.value = false;
}
}
async function runSecurityCheckNow(isTestEmail) {
if (!canAccessArchiveTab.value) return;
if (isTestEmail) testingAlertEmail.value = true;
else checkingSecurity.value = true;
try {
const res = await SiwargaAPI.call('runSecurityCheckNow', { test_email: Boolean(isTestEmail) });
if (res && res.status) applySecMonStatus(res.status);
const warn = res && res.report && (res.report.github && res.report.github.changed || (res.report.drive && !res.report.drive.ok));
$q.notify({
type: warn ? 'warning' : 'positive',
timeout: 7000,
message: (res && res.message) || 'Pemeriksaan keamanan selesai.'
});
if (!isTestEmail) loadAuditLogs();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
testingAlertEmail.value = false;
checkingSecurity.value = false;
}
}
const auditLogColumns = [
{ name: 'timestamp', label: 'Waktu (WIB)', field: 'timestamp', align: 'left', sortable: true },
{ name: 'username', label: 'Pengguna', field: 'username', align: 'left', sortable: true },
{ name: 'action', label: 'Aktivitas', field: 'action', align: 'left', sortable: true },
{ name: 'resource', label: 'Objek', field: 'resource', align: 'left' },
{ name: 'result', label: 'Hasil', field: 'result', align: 'center' },
{ name: 'detail', label: 'Keterangan', field: 'detail', align: 'left' }
];
const BULAN_ID_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function formatAuditTime(val) {
if (!val) return '-';
const s = String(val).trim();
if (/(?:Z|[+-]\d{2}:?\d{2})$/i.test(s)) {
const dt = new Date(s);
if (!isNaN(dt.getTime())) {
const parts = new Intl.DateTimeFormat('en-GB', {
timeZone: 'Asia/Jakarta',
year: 'numeric', month: '2-digit', day: '2-digit',
hour: '2-digit', minute: '2-digit', second: '2-digit',
hour12: false
}).formatToParts(dt);
const map = {};
parts.forEach(p => { map[p.type] = p.value; });
const mon = BULAN_ID_SHORT[Math.max(0, Number(map.month) - 1)] || map.month;
return map.day + ' ' + mon + ' ' + map.year + ', ' + map.hour + ':' + map.minute + ':' + map.second + ' WIB';
}
}
const m = s.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?/);
if (m) {
const mon = BULAN_ID_SHORT[Math.max(0, Number(m[2]) - 1)] || m[2];
const sec = m[6] ? (':' + m[6]) : '';
return m[3] + ' ' + mon + ' ' + m[1] + ', ' + m[4] + ':' + m[5] + sec + ' WIB';
}
return SiwargaAPI.formatDateTimeID(s) + ' WIB';
}
async function loadAuditLogs() {
if (!canAccessArchiveTab.value) return;
loadingAuditLogs.value = true;
try {
auditLogs.value = (await SiwargaAPI.call('getAuditLogList', { limit: 150 })) || [];
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
loadingAuditLogs.value = false;
}
}
function runLockDriveFiles() {
$q.dialog({
title: 'Kunci Semua File Drive Sensitif (Private)?',
message: 'Seluruh file lama di folder KK/KTP, Bukti IPL, Bukti Kas, Surat PDF, dan Arsip Database akan dicabut akses publiknya (menjadi 100% Private). Warga & pengurus tetap dapat melihat dokumen sesuai hak akses melalui aplikasi.',
cancel: { label: 'Batal', flat: true },
ok: { label: 'Ya, Kunci Sekarang', color: 'teal-9', unelevated: true },
persistent: true
}).onOk(async () => {
lockingDrive.value = true;
try {
const res = await SiwargaAPI.call('lockSensitiveDriveFiles');
$q.notify({ type: 'positive', timeout: 7000, message: (res && res.message) || 'Seluruh file Drive sensitif berhasil dikunci Private!' });
loadAuditLogs();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
lockingDrive.value = false;
}
});
}
watch(tab, (val) => {
if (val === 'archive' && canAccessArchiveTab.value) {
if (!dbStats.sheets.length) loadDbStats();
loadSecurityMonitorStatus();
}
});
onMounted(() => {
loadUsers();
if (tab.value === 'archive' && canAccessArchiveTab.value) {
if (!dbStats.sheets.length) loadDbStats();
loadSecurityMonitorStatus();
}
});
return {
isSuperadmin, isKetuaRtOrSuperadmin, canSeeForcePwdControl, forceChangePwdRuleBool, savingForcePwdToggle, onToggleForceChangePwd, roleOptions, filterRoleOptions, customRoles, roleManagerDialog, savingRoles,
editingRoleCode, roleDraft, baseRoleOptions, roleColorOptions,
getRoleBadgeColor, getRoleBadgeLabel, isWargaBaseRole, baseRoleShortLabel,
isCustomRoleAllowed, toggleCustomRoleMenu, isFinanceManageRoleAllowed, toggleFinanceManageRole, isReportTtdRoleAllowed, toggleReportTtdRole, prokerDivisionRoleOptions, isProkerDivEditAllowed, toggleProkerDivEdit, openRoleManager, resetRoleDraft,
startEditRole, addOrUpdateRoleDraft, removeCustomRole, restoreDefaultCustomRoles, saveCustomRoles,
tab, saving, savingMenus, form, bankAccounts, menuState, menuGroups, featureToggleItems, isFeatureActive, isArchiveRoleAllowed, toggleArchiveRole, canAccessArchiveTab, adminCustomRoleOptions, isLoginAsRoleAllowed, toggleLoginAsRole, isSettingsTabVisible, hasAnyVisibleSettingsTab,
themePresets, themeDraft, savingTheme, themeCustomHexPicker, themeHasUnsavedChanges, selectThemePreset, onPickCustomThemeColor, onInputCustomThemeHex, resetThemeDefault, revertThemePreview, saveAppTheme,
logoFile, logoPreview, showWaToken, showUserPwd, testWaPhone, testingWa, showPushKey, testPushTitle, testPushMessage, testingPush, testEmailIplTo, testingEmailIpl, emailQuotaInfo, upgradingPwds, impersonatingId,
searchUser, filterUserRole, filterUserLogin, loadingUsers, activeHouseTotal, isActiveHouseUser, userLoginStats, filteredUsers,
waProviderOptions, waVars, waAutoReminderBool, pushNotifEnabledBool, emailIplEnabledBool,
users, userColumns, userPagination, kkOptions, userDialog, userForm, syncingOrphans,
defaultPwdDialog, loadingDefaultPwd, exportingDefaultPwd, defaultPwdUsers, defaultPwdSummary, defaultPwdChangedPct, defaultPwdSearch, defaultPwdScope, defaultPwdRoleFilter, defaultPwdColumns, filteredDefaultPwdUsers, openDefaultPwdDialog, loadDefaultPwdUsers, exportDefaultPwdExcel,
loadingDbStats, trimmingRows, backingUpDb, archivingYear, dbStats, dbSheetColumns, selectedArchiveYear, archiveYearOptions, selectedYearSummary, archiveConfirmDialog, archiveConfirmInput,
loadDbStats, runTrimEmptyRows, runBackupOnly, openArchiveConfirmDialog, confirmArchiveCloseBook,
lockingDrive, loadingAuditLogs, auditLogs, auditLogColumns, formatAuditTime, loadAuditLogs, runLockDriveFiles,
checkingSecurity, testingAlertEmail, savingSecMon, secMonForm, secMonStatus, loadSecurityMonitorStatus, saveSecurityMonitorConfig, runSecurityCheckNow,
isLoginToday, formatLoginTime, formatRupiah: SiwargaAPI.formatRupiah, formatDateTimeID: SiwargaAPI.formatDateTimeID, formatRibuan: SiwargaAPI.formatRibuan, parseRibuan: SiwargaAPI.parseRibuan, syncRibuanDom: SiwargaAPI.syncRibuanDom, loadUsers,
addBankAccount, removeBankAccount, resetMenuDefaults, saveMenuConfig,
fillDefaultWargaPwd, confirmUpgradeWargaPasswords, canLoginAs, confirmLoginAs,
onPickLogo, resetLogo, onChangeWaProvider, appendWaVar, runTestWa, runTestPush, runTestEmailIpl,
onSelectKk, onUserUsernameInput, saveProfile, runSetup, openUserDialog, submitUser, deleteUser, confirmSyncOrphans
};
}
};