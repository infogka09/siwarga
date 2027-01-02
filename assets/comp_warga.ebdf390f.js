window.CompWarga = {
props: ['user', 'settings', 'initialTab'],
emits: ['clear-initial-tab', 'refresh-badges'],
template: `
<div><div class="row items-center justify-between q-mb-md q-col-gutter-sm"><div class="col-12 col-sm"><div class="text-subtitle1 text-sm-h6 text-weight-bold text-grey-9">Data Warga &amp; Keluarga</div><div class="text-caption text-grey-6">Database Kartu Keluarga (KK), data kependudukan, dan persetujuan pendaftaran warga baru</div></div><div class="col-12 col-sm-auto"><div class="row q-gutter-xs q-gutter-sm-sm"><q-btn v-if="isAdmin" unelevated no-caps color="teal-8" icon="add_home" label="Tambah KK" :class="$q.screen.lt.sm ? 'col' : ''" @click="openKkDialog()" /><q-btn v-if="isAdmin || isWarga" outline no-caps color="teal-8" icon="person_add" label="Tambah Warga" :class="$q.screen.lt.sm ? 'col' : ''" @click="openWargaDialog()" /></div></div></div><q-card flat class="surface-card"><q-tabs v-model="tab" dense align="left" active-color="teal-8" indicator-color="teal-8" class="text-grey-7 q-px-sm q-px-sm-md q-pt-sm" mobile-arrows outside-arrows><q-tab name="kk" icon="family_restroom" no-caps :label="'Kartu Keluarga (' + keluargaList.length + ')'" /><q-tab name="warga" icon="badge" no-caps :label="'Data Warga (' + wargaList.length + ')'" /><q-tab v-if="canViewPendaftaran" name="pendaftaran" icon="how_to_reg" no-caps><div class="row items-center no-wrap q-gutter-xs"><span>Pendaftaran Baru</span><q-badge v-if="pendingRegCount > 0" color="deep-orange-7" rounded>{{ pendingRegCount }}</q-badge></div></q-tab><q-tab v-if="canApproveReg" name="monitoring" icon="fact_check" no-caps><div class="row items-center no-wrap q-gutter-xs"><span>Monitoring Profil &amp; KK/KTP</span><q-badge v-if="monitoringSummary.total > 0" color="teal-8" rounded>{{ monitoringSummary.lengkap }}/{{ monitoringSummary.total }}</q-badge></div></q-tab></q-tabs><q-separator /><q-tab-panels v-model="tab" animated><q-tab-panel name="kk" class="q-pa-sm q-pa-sm-md"><div class="row q-col-gutter-sm q-mb-md"><div class="col-12 col-sm-6 col-md-4"><q-input v-model="searchKk" outlined dense clearable placeholder="Cari No. Rumah, Kepala Keluarga, No. KK..."><template #prepend><q-icon name="search" /></template></q-input></div><div class="col-12 col-sm-4 col-md-3"><q-select v-model="filterHunian" :options="['Semua', 'Tetap', 'Kontrak', 'Kosong']" outlined dense label="Status Hunian" /></div></div><div v-if="$q.screen.lt.md"><div v-if="loading" class="text-center q-pa-lg"><q-spinner color="teal-8" size="32px" /><div class="text-caption text-grey-6 q-mt-sm">Memuat data Kartu Keluarga...</div></div><div v-else-if="!filteredKk.length" class="text-center q-pa-lg text-grey-6"><q-icon name="family_restroom" size="40px" color="grey-4" /><div class="text-body2 q-mt-xs">Belum ada data KK pada filter ini.</div></div><div v-else class="q-gutter-sm"><div
v-for="row in filteredKk.slice(0, mobileKkLimit)"
:key="row.id"
class="ipl-mobile-card"
style="border-left: 4px solid var(--siwarga-primary, #0f766e);"
><div class="row items-center justify-between no-wrap q-gutter-xs q-mb-xs"><div class="row items-center q-gutter-xs ellipsis"><q-badge color="teal-8" class="text-weight-bold q-px-xs">{{ row.no_rumah }}</q-badge><span class="text-subtitle2 text-weight-bold text-grey-9 ellipsis">{{ row.kepala_keluarga }}</span></div><q-chip dense size="xs" :color="row.status_hunian === 'Tetap' ? 'teal-1' : (row.status_hunian === 'Kontrak' ? 'amber-1' : 'grey-3')" :text-color="row.status_hunian === 'Tetap' ? 'teal-9' : 'grey-9'" class="q-ma-none">
{{ row.status_hunian }}
</q-chip></div><div class="text-caption text-grey-7">
No. KK: <span class="mono-num text-grey-9">{{ row.no_kk || '-' }}</span> · Anggota: <strong>{{ row.jumlah_anggota || 0 }} org</strong></div><div class="row items-center justify-between q-mt-xs text-caption"><span class="text-grey-7">HP: <strong class="text-grey-9">{{ row.no_hp || '-' }}</strong></span><span class="text-teal-9 text-weight-bold mono-num">IPL: {{ formatRupiah(row.nominal_ipl) }}</span></div><div class="row items-center justify-between q-mt-sm q-pt-xs" style="border-top: 1px dashed #e2e8f0;"><q-btn outline dense no-caps size="sm" color="teal-8" icon="groups" label="Lihat Anggota" class="q-px-sm" @click="viewKkDetail(row)" /><div v-if="isAdmin" class="row items-center q-gutter-xs"><q-btn outline dense no-caps size="sm" color="indigo-7" icon="edit" label="Edit" class="q-px-sm" @click="openKkDialog(row)" /><q-btn flat dense round size="sm" icon="delete" color="negative" @click="confirmDeleteKk(row)" /></div></div></div><div v-if="filteredKk.length > mobileKkLimit" class="text-center q-pt-sm"><q-btn outline no-caps color="teal-8" size="sm" :label="'Tampilkan lebih banyak (' + (filteredKk.length - mobileKkLimit) + ' KK lagi)'" @click="mobileKkLimit += 20" /></div></div></div><q-table
v-else
flat
bordered
:rows="filteredKk"
:columns="kkColumns"
row-key="id"
:loading="loading"
:pagination="{ rowsPerPage: 10 }"
><template #body-cell-no_rumah="props"><q-td :props="props"><q-badge color="teal-8" class="text-weight-bold q-pa-xs">{{ props.row.no_rumah }}</q-badge></q-td></template><template #body-cell-status_hunian="props"><q-td :props="props"><q-chip dense size="sm" :color="props.row.status_hunian === 'Tetap' ? 'teal-1' : (props.row.status_hunian === 'Kontrak' ? 'amber-1' : 'grey-3')" :text-color="props.row.status_hunian === 'Tetap' ? 'teal-9' : 'grey-9'">
{{ props.row.status_hunian }}
</q-chip></q-td></template><template #body-cell-nominal_ipl="props"><q-td :props="props" class="mono-num text-weight-medium">{{ formatRupiah(props.row.nominal_ipl) }}</q-td></template><template #body-cell-actions="props"><q-td :props="props" class="q-gutter-xs"><q-btn flat dense round icon="visibility" color="teal-8" @click="viewKkDetail(props.row)"><q-tooltip>Lihat Anggota</q-tooltip></q-btn><q-btn v-if="isAdmin" flat dense round icon="edit" color="indigo-7" @click="openKkDialog(props.row)"><q-tooltip>Edit KK</q-tooltip></q-btn><q-btn v-if="isAdmin" flat dense round icon="delete" color="negative" @click="confirmDeleteKk(props.row)"><q-tooltip>Hapus KK</q-tooltip></q-btn></q-td></template></q-table></q-tab-panel><q-tab-panel name="warga" class="q-pa-sm q-pa-sm-md"><div class="row q-col-gutter-sm q-mb-md"><div class="col-12 col-sm-6 col-md-4"><q-input v-model="searchWarga" outlined dense clearable placeholder="Cari Nama, NIK, No. Rumah, Pekerjaan..."><template #prepend><q-icon name="search" /></template></q-input></div><div class="col-12 col-sm-4 col-md-3"><q-select v-model="filterStatusWarga" :options="['Semua', 'Aktif', 'Pindah', 'Meninggal']" outlined dense label="Status Warga" /></div></div><div v-if="$q.screen.lt.md"><div v-if="loading" class="text-center q-pa-lg"><q-spinner color="teal-8" size="32px" /><div class="text-caption text-grey-6 q-mt-sm">Memuat data warga...</div></div><div v-else-if="!filteredWarga.length" class="text-center q-pa-lg text-grey-6"><q-icon name="badge" size="40px" color="grey-4" /><div class="text-body2 q-mt-xs">Belum ada data warga pada filter ini.</div></div><div v-else class="q-gutter-sm"><div
v-for="row in filteredWarga.slice(0, mobileWargaLimit)"
:key="row.id"
class="ipl-mobile-card"
style="border-left: 4px solid #334155;"
><div class="row items-center justify-between no-wrap q-gutter-xs q-mb-xs"><div class="row items-center q-gutter-xs ellipsis"><q-badge color="blue-grey-8">{{ row.no_rumah }}</q-badge><span class="text-subtitle2 text-weight-bold text-grey-9 ellipsis">{{ row.nama_lengkap }}</span></div><q-badge :color="row.status_warga === 'Aktif' ? 'positive' : 'grey-6'">{{ row.status_warga }}</q-badge></div><div class="text-caption text-grey-7"><q-badge outline color="teal-8" class="q-mr-xs" style="font-size: 10px;">{{ row.hubungan_keluarga || 'Anggota' }}</q-badge><span>{{ row.jenis_kelamin === 'P' ? 'Perempuan' : 'Laki-laki' }}</span><span v-if="row.pekerjaan"> · {{ row.pekerjaan }}</span></div><div class="text-caption text-grey-7 q-mt-xs">
NIK: <span class="mono-num text-grey-9">{{ row.nik || '-' }}</span><span v-if="row.no_hp"> · HP: {{ row.no_hp }}</span></div><div v-if="isAdmin || isWarga" class="row items-center justify-end q-mt-sm q-pt-xs q-gutter-xs" style="border-top: 1px dashed #e2e8f0;"><q-btn outline dense no-caps size="sm" color="indigo-7" icon="edit" label="Edit Biodata" class="q-px-sm" @click="openWargaDialog(row)" /><q-btn v-if="isAdmin" flat dense round size="sm" icon="delete" color="negative" @click="confirmDeleteWarga(row)" /></div></div><div v-if="filteredWarga.length > mobileWargaLimit" class="text-center q-pt-sm"><q-btn outline no-caps color="teal-8" size="sm" :label="'Tampilkan lebih banyak (' + (filteredWarga.length - mobileWargaLimit) + ' warga lagi)'" @click="mobileWargaLimit += 20" /></div></div></div><q-table
v-else
flat
bordered
:rows="filteredWarga"
:columns="wargaColumns"
row-key="id"
:loading="loading"
:pagination="{ rowsPerPage: 10 }"
><template #body-cell-no_rumah="props"><q-td :props="props"><q-badge color="blue-grey-8">{{ props.row.no_rumah }}</q-badge></q-td></template><template #body-cell-status_warga="props"><q-td :props="props"><q-badge :color="props.row.status_warga === 'Aktif' ? 'positive' : 'grey-6'">{{ props.row.status_warga }}</q-badge></q-td></template><template #body-cell-actions="props"><q-td :props="props" class="q-gutter-xs"><q-btn v-if="isAdmin || isWarga" flat dense round icon="edit" color="indigo-7" @click="openWargaDialog(props.row)" /><q-btn v-if="isAdmin" flat dense round icon="delete" color="negative" @click="confirmDeleteWarga(props.row)" /></q-td></template></q-table></q-tab-panel><q-tab-panel v-if="canViewPendaftaran" name="pendaftaran" class="q-pa-sm q-pa-sm-md"><q-banner
rounded
dense
class="q-mb-md"
:class="canApproveReg ? 'bg-teal-1 text-teal-10' : 'bg-amber-1 text-amber-10'"
:style="canApproveReg ? 'border: 1px solid var(--siwarga-primary-border, #99f6e4);' : 'border: 1px solid #fcd34d;'"
><template #avatar><q-icon :name="canApproveReg ? 'verified_user' : 'lock'" :color="canApproveReg ? 'teal-8' : 'amber-9'" /></template><div v-if="canApproveReg" class="text-caption"><strong>Persetujuan Ketua RT:</strong> Periksa kelengkapan data, Kartu Keluarga (KK), dan KTP pendaftar sebelum klik <strong>Setujui &amp; Aktifkan</strong>. Setelah disetujui, data KK, Warga, dan akun login akan otomatis aktif.
</div><div v-else class="text-caption"><strong>Mode Lihat Saja:</strong> Persetujuan atau penolakan pendaftaran warga baru <strong>wajib dilakukan oleh Ketua RT</strong> (atau Superadmin).
</div></q-banner><div class="row q-col-gutter-sm q-mb-md items-center"><div class="col-12 col-sm-5 col-md-4"><q-input v-model="searchReg" outlined dense clearable placeholder="Cari No. Rumah, Nama, No. HP, ID..."><template #prepend><q-icon name="search" /></template></q-input></div><div class="col-8 col-sm-4 col-md-3"><q-select
v-model="filterRegStatus"
:options="['Semua', 'Menunggu Persetujuan', 'Disetujui', 'Ditolak']"
outlined dense
label="Status Pengajuan"
/></div><div class="col-4 col-sm-auto"><q-btn outline no-caps color="teal-8" icon="refresh" label="Muat Ulang" :loading="regLoading" @click="loadPendaftaran()" /></div></div><div v-if="regLoading" class="text-center q-pa-lg"><q-spinner color="teal-8" size="32px" /><div class="text-caption text-grey-6 q-mt-sm">Memuat daftar pendaftaran warga baru...</div></div><div v-else-if="!filteredRegList.length" class="text-center q-pa-xl text-grey-6"><q-icon name="how_to_reg" size="46px" color="grey-4" /><div class="text-body2 q-mt-sm">Belum ada pengajuan pendaftaran warga baru pada filter ini.</div></div><div v-else class="q-gutter-md"><q-card
v-for="reg in filteredRegList"
:key="reg.id"
flat
bordered
style="border-radius: 14px;"
:style="reg.status === 'Menunggu Persetujuan' ? 'border-left: 5px solid #ea580c;' : (reg.status === 'Disetujui' ? 'border-left: 5px solid var(--siwarga-primary, #0f766e);' : 'border-left: 5px solid #dc2626;')"
><q-card-section class="q-pa-md"><div class="row items-start justify-between q-col-gutter-sm"><div class="col-12 col-sm"><div class="row items-center q-gutter-xs q-mb-xs"><q-badge color="teal-8" class="text-weight-bold q-px-sm">Rumah {{ reg.no_rumah }}</q-badge><q-badge :color="reg.status === 'Menunggu Persetujuan' ? 'deep-orange-7' : (reg.status === 'Disetujui' ? 'positive' : 'negative')" class="text-weight-bold">
{{ reg.status }}
</q-badge><q-chip dense size="xs" :color="reg.status_hunian === 'Tetap' ? 'teal-1' : 'amber-1'" :text-color="reg.status_hunian === 'Tetap' ? 'teal-9' : 'amber-10'" class="q-ma-none">
{{ reg.status_hunian }}
</q-chip></div><div class="text-subtitle1 text-weight-bold text-grey-9">{{ reg.nama_lengkap }}</div><div class="text-caption text-grey-6 mono-num">
ID: {{ reg.id }} · Daftar: {{ formatDateID(reg.created_at) }}
</div></div><div class="col-12 col-sm-auto row q-gutter-xs items-center"><q-btn
v-if="reg.foto_kk_url"
outline dense no-caps size="sm" color="teal-8" icon="family_restroom" label="Lihat KK"
@click="openSecureDoc(reg.foto_kk_id, reg.foto_kk_url, 'Kartu Keluarga — ' + reg.no_rumah)"
/><q-btn
v-if="reg.foto_ktp_url"
outline dense no-caps size="sm" color="indigo-8" icon="badge" label="Lihat KTP"
@click="openSecureDoc(reg.foto_ktp_id, reg.foto_ktp_url, 'KTP — ' + reg.no_rumah)"
/><q-btn
v-if="reg.no_hp"
outline dense no-caps size="sm" color="green-8" icon="chat" label="WhatsApp"
@click="openWaPendaftar(reg)"
/></div></div><div class="row q-col-gutter-sm q-mt-sm text-caption"><div class="col-6 col-sm-3"><div class="text-grey-6">No. KK</div><div class="text-weight-bold mono-num text-grey-9">{{ reg.no_kk || '-' }}</div></div><div class="col-6 col-sm-3"><div class="text-grey-6">NIK</div><div class="text-weight-bold mono-num text-grey-9">{{ reg.nik || '-' }}</div></div><div class="col-6 col-sm-3"><div class="text-grey-6">No. HP / WhatsApp</div><div class="text-weight-bold text-grey-9">{{ reg.no_hp || '-' }}</div></div><div class="col-6 col-sm-3"><div class="text-grey-6">Email</div><div class="text-weight-bold text-grey-9 ellipsis">{{ reg.email || '-' }}</div></div><div class="col-12"><div class="text-grey-6">Alamat: <span class="text-grey-9 text-weight-medium">{{ reg.alamat || '-' }}</span></div></div></div><div v-if="reg.anggota && reg.anggota.length" class="q-mt-sm q-pa-xs rounded-borders bg-grey-1" style="border: 1px solid #e2e8f0;"><div class="text-caption text-weight-bold text-grey-8 q-mb-xs">Anggota Keluarga Tambahan ({{ reg.anggota.length }}):</div><div class="row q-gutter-xs"><q-chip v-for="(ag, i) in reg.anggota" :key="i" dense size="sm" color="teal-1" text-color="teal-10" class="q-ma-none">
{{ ag.nama_lengkap }} ({{ ag.hubungan_keluarga }} · {{ ag.jenis_kelamin }})
</q-chip></div></div><div v-if="reg.catatan_warga" class="q-mt-sm text-caption text-grey-8 q-pa-xs rounded-borders bg-grey-1"><strong>Catatan Pendaftar:</strong> {{ reg.catatan_warga }}
</div><div
v-if="reg.catatan_ketua_rt || reg.diproses_oleh"
class="q-mt-sm text-caption q-pa-xs rounded-borders"
:class="reg.status === 'Ditolak' ? 'bg-red-1 text-red-10' : 'bg-teal-1 text-teal-10'"
><span v-if="reg.diproses_oleh"><strong>Diproses oleh:</strong> {{ reg.diproses_oleh }} ({{ formatDateID(reg.diproses_at) }}) · </span><span v-if="reg.catatan_ketua_rt"><strong>Catatan:</strong> {{ reg.catatan_ketua_rt }}</span></div><div class="row items-center justify-between q-mt-md q-pt-sm" style="border-top: 1px dashed #e2e8f0;"><div class="text-caption text-grey-6"><template v-if="reg.status === 'Menunggu Persetujuan' && !canApproveReg"><q-icon name="hourglass_top" color="amber-9" size="16px" /> Menunggu persetujuan Ketua RT
</template><template v-else-if="reg.status === 'Disetujui'"><q-icon name="check_circle" color="positive" size="16px" /> Data KK, Warga &amp; Akun Login aktif
</template><template v-else-if="reg.status === 'Ditolak'"><q-icon name="cancel" color="negative" size="16px" /> Pengajuan ditolak
</template></div><div class="row q-gutter-xs"><template v-if="reg.status === 'Menunggu Persetujuan' && canApproveReg"><q-btn
outline dense no-caps color="negative" icon="close" label="Tolak"
class="q-px-sm"
@click="openRejectRegDialog(reg)"
/><q-btn
unelevated dense no-caps color="teal-8" icon="check_circle" label="Setujui & Aktifkan"
class="q-px-md text-weight-bold"
@click="openApproveRegDialog(reg)"
/></template><q-btn
v-if="reg.status === 'Disetujui' && reg.no_hp"
outline dense no-caps color="green-8" icon="chat" label="Kabari via WA"
class="q-px-sm"
@click="openWaApproved(reg)"
/><q-btn
v-if="canApproveReg && reg.status !== 'Menunggu Persetujuan'"
flat dense round size="sm" color="grey-7" icon="delete_outline"
@click="confirmDeleteReg(reg)"
><q-tooltip>Hapus Riwayat</q-tooltip></q-btn></div></div></q-card-section></q-card></div></q-tab-panel><q-tab-panel v-if="canApproveReg" name="monitoring" class="q-pa-sm q-pa-sm-md"><q-banner rounded dense class="bg-teal-1 text-teal-10 q-mb-md" style="border: 1px solid var(--siwarga-primary-border, #99f6e4);"><template #avatar><q-icon name="verified_user" color="teal-8" /></template><div class="text-caption"><strong>Khusus Superadmin &amp; Ketua RT:</strong> Pantau warga aktif yang sudah memperbarui profil (No. HP &amp; Email), data keluarga (No. KK, NIK, anggota), serta mengunggah dokumen <strong>Kartu Keluarga (KK)</strong> dan <strong>KTP</strong>. Rumah berstatus <em>Kosong</em> tidak dihitung.
</div></q-banner><div class="row q-col-gutter-sm q-mb-md"><div class="col-6 col-sm-3"><q-card
flat bordered class="q-pa-sm cursor-pointer"
:style="filterMonitoringStatus === 'Semua' ? 'border: 2px solid var(--siwarga-primary, #0f766e); background: var(--siwarga-primary-soft, #f0fdfa);' : 'border-radius: 10px;'"
@click="filterMonitoringStatus = 'Semua'"
><div class="text-caption text-grey-7">Total Rumah Aktif</div><div class="text-h6 text-weight-bolder text-teal-9 mono-num">{{ monitoringSummary.total }}</div><div class="text-caption text-teal-8">{{ monitoringSummary.persen_lengkap }}% sudah lengkap</div></q-card></div><div class="col-6 col-sm-3"><q-card
flat bordered class="q-pa-sm cursor-pointer"
:style="filterMonitoringStatus === 'Lengkap' ? 'border: 2px solid #16a34a; background: #f0fdf4;' : 'border-radius: 10px;'"
@click="filterMonitoringStatus = 'Lengkap'"
><div class="text-caption text-grey-7">Lengkap (Profil+KK+KTP)</div><div class="text-h6 text-weight-bolder text-positive mono-num">{{ monitoringSummary.lengkap }}</div><div class="text-caption text-grey-6">KK: {{ monitoringSummary.ada_kk }} · KTP: {{ monitoringSummary.ada_ktp }}</div></q-card></div><div class="col-6 col-sm-3"><q-card
flat bordered class="q-pa-sm cursor-pointer"
:style="filterMonitoringStatus === 'Sebagian' ? 'border: 2px solid #d97706; background: #fffbeb;' : 'border-radius: 10px;'"
@click="filterMonitoringStatus = 'Sebagian'"
><div class="text-caption text-grey-7">Sebagian / Belum Lengkap</div><div class="text-h6 text-weight-bolder text-amber-9 mono-num">{{ monitoringSummary.sebagian }}</div><div class="text-caption text-grey-6">Update keluarga: {{ monitoringSummary.sudah_update_keluarga }}</div></q-card></div><div class="col-6 col-sm-3"><q-card
flat bordered class="q-pa-sm cursor-pointer"
:style="filterMonitoringStatus === 'Belum Update' ? 'border: 2px solid #dc2626; background: #fef2f2;' : 'border-radius: 10px;'"
@click="filterMonitoringStatus = 'Belum Update'"
><div class="text-caption text-grey-7">Belum Update</div><div class="text-h6 text-weight-bolder text-negative mono-num">{{ monitoringSummary.belum }}</div><div class="text-caption text-grey-6">Perlu diingatkan</div></q-card></div></div><div class="row q-col-gutter-sm q-mb-md items-center"><div class="col-12 col-sm-5 col-md-4"><q-input v-model="searchMonitoring" outlined dense clearable placeholder="Cari No. Rumah, Nama, HP, Email, No. KK..."><template #prepend><q-icon name="search" /></template></q-input></div><div class="col-12 col-sm-4 col-md-3"><q-select
v-model="filterMonitoringDoc"
:options="['Semua', 'Lengkap KK & KTP', 'Belum Upload KK', 'Belum Upload KTP', 'Sudah Update Keluarga']"
outlined dense label="Filter Dokumen / Data"
/></div><div class="col-12 col-sm-auto row q-gutter-xs"><q-btn outline no-caps dense color="teal-8" icon="refresh" label="Muat Ulang" class="q-px-sm" :loading="monitoringLoading" @click="loadMonitoring" /><q-btn outline no-caps dense color="indigo-8" icon="download" label="Export CSV" class="q-px-sm" :disable="!filteredMonitoring.length" @click="exportMonitoringCsv" /></div></div><div v-if="$q.screen.lt.md"><div v-if="monitoringLoading" class="text-center q-pa-lg"><q-spinner color="teal-8" size="32px" /><div class="text-caption text-grey-6 q-mt-sm">Memuat status update profil warga...</div></div><div v-else-if="!filteredMonitoring.length" class="text-center q-pa-lg text-grey-6"><q-icon name="fact_check" size="40px" color="grey-4" /><div class="text-body2 q-mt-xs">Tidak ada data warga pada filter ini.</div></div><div v-else class="q-gutter-sm"><div
v-for="row in filteredMonitoring.slice(0, mobileMonitoringLimit)"
:key="row.id"
class="ipl-mobile-card"
:style="row.status_kelengkapan === 'Lengkap' ? 'border-left: 4px solid #16a34a;' : (row.status_kelengkapan === 'Sebagian' ? 'border-left: 4px solid #d97706;' : 'border-left: 4px solid #dc2626;')"
><div class="row items-center justify-between no-wrap q-gutter-xs q-mb-xs"><div class="row items-center q-gutter-xs ellipsis"><q-badge color="teal-8" class="text-weight-bold">{{ row.no_rumah }}</q-badge><span class="text-subtitle2 text-weight-bold text-grey-9 ellipsis">{{ row.kepala_keluarga }}</span></div><q-badge
:color="row.status_kelengkapan === 'Lengkap' ? 'positive' : (row.status_kelengkapan === 'Sebagian' ? 'amber-9' : 'negative')"
class="text-weight-bold"
>
{{ row.status_kelengkapan }} ({{ row.completeness_score }}%)
</q-badge></div><div class="row wrap q-gutter-xs q-mb-xs"><q-chip dense size="xs" :color="row.has_hp ? 'green-1' : 'red-1'" :text-color="row.has_hp ? 'green-9' : 'red-9'" :icon="row.has_hp ? 'check_circle' : 'cancel'" class="q-ma-none">HP</q-chip><q-chip dense size="xs" :color="row.has_email ? 'green-1' : 'red-1'" :text-color="row.has_email ? 'green-9' : 'red-9'" :icon="row.has_email ? 'check_circle' : 'cancel'" class="q-ma-none">Email</q-chip><q-chip dense size="xs" :color="row.has_no_kk ? 'green-1' : 'grey-2'" :text-color="row.has_no_kk ? 'green-9' : 'grey-7'" :icon="row.has_no_kk ? 'check_circle' : 'radio_button_unchecked'" class="q-ma-none">No. KK</q-chip><q-chip dense size="xs" :color="row.has_nik ? 'green-1' : 'grey-2'" :text-color="row.has_nik ? 'green-9' : 'grey-7'" :icon="row.has_nik ? 'check_circle' : 'radio_button_unchecked'" class="q-ma-none">NIK</q-chip><q-chip dense size="xs" color="teal-1" text-color="teal-9" icon="groups" class="q-ma-none">{{ row.jumlah_anggota }} org</q-chip></div><div class="text-caption text-grey-7"><span v-if="row.no_hp">HP: <strong class="text-grey-9">{{ row.no_hp }}</strong></span><span v-if="row.no_hp && row.email"> · </span><span v-if="row.email">{{ row.email }}</span></div><div v-if="row.profile_updated_at || row.last_login_at" class="text-caption text-grey-6 q-mt-xs"><span v-if="row.profile_updated_at">Update: <strong class="text-teal-9">{{ formatDateID(row.profile_updated_at) }}</strong></span><span v-if="row.profile_updated_at && row.last_login_at"> · </span><span v-if="row.last_login_at">Login: {{ formatDateID(row.last_login_at) }}</span></div><div class="row items-center justify-between wrap q-gutter-xs q-mt-sm q-pt-xs" style="border-top: 1px dashed #e2e8f0;"><div class="row q-gutter-xs"><q-btn
v-if="row.has_kk_doc"
outline dense no-caps size="xs" color="teal-8" icon="family_restroom" label="Lihat KK"
@click="openSecureDoc(row.foto_kk_id, row.foto_kk_url, 'Kartu Keluarga — ' + row.no_rumah)"
/><q-badge v-else color="amber-1" text-color="amber-10" class="q-pa-xs">Belum KK</q-badge><q-btn
v-if="row.has_ktp_doc"
outline dense no-caps size="xs" color="indigo-8" icon="badge" label="Lihat KTP"
@click="openSecureDoc(row.foto_ktp_id, row.foto_ktp_url, 'KTP — ' + row.no_rumah)"
/><q-badge v-else color="amber-1" text-color="amber-10" class="q-pa-xs">Belum KTP</q-badge></div><div class="row q-gutter-xs"><q-btn v-if="row.status_kelengkapan === 'Lengkap'" outline dense no-caps size="xs" color="indigo-10" icon="badge" label="Kartu Warga" @click="openKartuWargaDialog(row)" /><q-btn flat dense no-caps size="xs" color="teal-9" icon="visibility" label="Detail" @click="openMonitoringKkDetail(row)" /><q-btn v-if="row.no_hp && row.status_kelengkapan !== 'Lengkap'" flat dense no-caps size="xs" color="green-8" icon="chat" label="WA" @click="openWaMonitoringReminder(row)" /></div></div></div><div v-if="filteredMonitoring.length > mobileMonitoringLimit" class="text-center q-pt-sm"><q-btn outline no-caps color="teal-8" size="sm" :label="'Tampilkan lebih banyak (' + (filteredMonitoring.length - mobileMonitoringLimit) + ' rumah lagi)'" @click="mobileMonitoringLimit += 25" /></div></div></div><q-table
v-else
flat bordered
:rows="filteredMonitoring"
:columns="monitoringColumns"
row-key="id"
:loading="monitoringLoading"
:pagination="{ rowsPerPage: 15 }"
><template #body-cell-no_rumah="props"><q-td :props="props"><q-badge color="teal-8" class="text-weight-bold q-px-sm">{{ props.row.no_rumah }}</q-badge><div class="text-caption text-grey-6">{{ props.row.status_hunian }}</div></q-td></template><template #body-cell-kepala_keluarga="props"><q-td :props="props"><div class="text-weight-bold text-grey-9 cursor-pointer" @click="openMonitoringKkDetail(props.row)">{{ props.row.kepala_keluarga }}</div><div class="text-caption text-grey-6"><span v-if="props.row.no_hp">{{ props.row.no_hp }}</span><span v-else class="text-negative">HP kosong</span>
·
<span v-if="props.row.email">{{ props.row.email }}</span><span v-else class="text-negative">Email kosong</span></div></q-td></template><template #body-cell-status_kelengkapan="props"><q-td :props="props" class="text-center"><q-badge
:color="props.row.status_kelengkapan === 'Lengkap' ? 'positive' : (props.row.status_kelengkapan === 'Sebagian' ? 'amber-9' : 'negative')"
class="text-weight-bold q-px-sm"
>
{{ props.row.status_kelengkapan }}
</q-badge><div class="text-caption mono-num text-grey-7 q-mt-xs">{{ props.row.completeness_score }}%</div></q-td></template><template #body-cell-data_keluarga="props"><q-td :props="props"><div class="row items-center q-gutter-xs no-wrap"><q-chip dense size="xs" :color="props.row.has_no_kk ? 'green-1' : 'grey-2'" :text-color="props.row.has_no_kk ? 'green-9' : 'grey-7'" :icon="props.row.has_no_kk ? 'check' : 'close'" class="q-ma-none">KK</q-chip><q-chip dense size="xs" :color="props.row.has_nik ? 'green-1' : 'grey-2'" :text-color="props.row.has_nik ? 'green-9' : 'grey-7'" :icon="props.row.has_nik ? 'check' : 'close'" class="q-ma-none">NIK</q-chip><q-badge color="teal-1" text-color="teal-9" class="text-weight-bold">{{ props.row.jumlah_anggota }} org</q-badge></div><div v-if="props.row.no_kk" class="text-caption mono-num text-grey-7 q-mt-xs">No.KK: {{ props.row.no_kk }}</div></q-td></template><template #body-cell-dokumen="props"><q-td :props="props"><div class="row items-center q-gutter-xs no-wrap"><q-btn
v-if="props.row.has_kk_doc"
outline dense no-caps size="xs" color="teal-8" icon="family_restroom" label="KK"
@click="openSecureDoc(props.row.foto_kk_id, props.row.foto_kk_url, 'Kartu Keluarga — ' + props.row.no_rumah)"
><q-tooltip>Lihat Dokumen Kartu Keluarga (Private)</q-tooltip></q-btn><q-badge v-else color="amber-1" text-color="amber-10">Belum KK</q-badge><q-btn
v-if="props.row.has_ktp_doc"
outline dense no-caps size="xs" color="indigo-8" icon="badge" label="KTP"
@click="openSecureDoc(props.row.foto_ktp_id, props.row.foto_ktp_url, 'KTP — ' + props.row.no_rumah)"
><q-tooltip>Lihat Dokumen KTP (Private)</q-tooltip></q-btn><q-badge v-else color="amber-1" text-color="amber-10">Belum KTP</q-badge></div></q-td></template><template #body-cell-profile_updated_at="props"><q-td :props="props"><div v-if="props.row.profile_updated_at" class="text-caption text-teal-9 text-weight-medium">
Update: {{ formatDateID(props.row.profile_updated_at) }}
</div><div v-else class="text-caption text-grey-5">Belum tercatat update</div><div v-if="props.row.last_login_at" class="text-caption text-grey-6">
Login: {{ formatDateID(props.row.last_login_at) }} ({{ props.row.login_count }}x)
</div></q-td></template><template #body-cell-actions="props"><q-td :props="props" class="text-right"><q-btn
v-if="props.row.status_kelengkapan === 'Lengkap'"
outline dense no-caps size="xs" color="indigo-10" icon="badge" label="Kartu" class="q-mr-xs q-px-xs"
@click="openKartuWargaDialog(props.row)"
><q-tooltip>Lihat &amp; Cetak Kartu Data Keluarga Warga</q-tooltip></q-btn><q-btn flat dense round size="sm" icon="groups" color="teal-8" @click="openMonitoringKkDetail(props.row)"><q-tooltip>Lihat Detail Keluarga &amp; Dokumen</q-tooltip></q-btn><q-btn
v-if="props.row.no_hp && props.row.status_kelengkapan !== 'Lengkap'"
flat dense round size="sm" icon="chat" color="green-8"
@click="openWaMonitoringReminder(props.row)"
><q-tooltip>Ingatkan Lengkapi Profil via WhatsApp</q-tooltip></q-btn></q-td></template></q-table></q-tab-panel></q-tab-panels></q-card><q-dialog v-model="approveRegDialog" persistent><q-card style="width: 480px; max-width: 95vw; border-radius: 14px;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold row items-center q-gutter-xs"><q-icon name="verified_user" size="22px" /><span>Setujui Pendaftaran Warga</span></div><q-btn flat round dense icon="close" :disable="regActionBusy" v-close-popup /></q-card-section><q-card-section><div class="q-pa-sm rounded-borders bg-teal-1 text-teal-10 q-mb-md" style="border: 1px solid var(--siwarga-primary-border, #99f6e4);"><div class="text-subtitle2 text-weight-bold">Rumah {{ activeReg.no_rumah }} — {{ activeReg.nama_lengkap }}</div><div class="text-caption">Status Hunian: {{ activeReg.status_hunian }} · HP: {{ activeReg.no_hp }} · Email: {{ activeReg.email }}</div></div><q-form @submit.prevent="submitApproveReg" class="q-gutter-sm"><q-input
:model-value="formatRibuan(approveForm.nominal_ipl, true)"
@update:model-value="v => approveForm.nominal_ipl = parseRibuan(v)"
@input="e => syncRibuanDom(e, true)"
inputmode="numeric"
prefix="Rp"
outlined dense
class="mono-num"
label="Tarif IPL Bulanan (Rp)"
hint="Tarif default RT otomatis terisi; dapat disesuaikan bila perlu"
/><q-input
v-model.trim="approveForm.catatan_ketua_rt"
outlined dense
type="textarea"
rows="2"
label="Catatan Ketua RT (Opsional)"
placeholder="Misal: Selamat bergabung di lingkungan RT 009/RW 004 GKA."
/><div class="text-caption text-grey-7 q-mt-xs">
Dengan menyetujui, sistem akan otomatis membuat data <strong>Kartu Keluarga</strong> (termasuk dokumen KK &amp; KTP), <strong>Data Warga</strong>, dan <strong>Akun Login aktif</strong> dengan password pilihan warga.
</div><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat no-caps label="Batal" :disable="regActionBusy" v-close-popup /><q-btn type="submit" unelevated no-caps color="teal-8" icon="check_circle" label="Setujui & Aktifkan Akun" :loading="regActionBusy" /></div></q-form></q-card-section></q-card></q-dialog><q-dialog v-model="rejectRegDialog" persistent><q-card style="width: 460px; max-width: 95vw; border-radius: 14px;"><q-card-section class="bg-negative text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold row items-center q-gutter-xs"><q-icon name="cancel" size="22px" /><span>Tolak Pendaftaran Warga</span></div><q-btn flat round dense icon="close" :disable="regActionBusy" v-close-popup /></q-card-section><q-card-section><div class="text-body2 q-mb-sm">
Tolak pengajuan untuk <strong>Rumah {{ activeReg.no_rumah }} ({{ activeReg.nama_lengkap }})</strong>?
</div><q-form @submit.prevent="submitRejectReg" class="q-gutter-sm"><q-input
v-model.trim="rejectForm.catatan_ketua_rt"
outlined dense
type="textarea"
rows="3"
label="Alasan Penolakan *"
placeholder="Contoh: Foto KTP/KK kurang jelas, atau nomor rumah sudah ditempati warga lain..."
:rules="[v => !!(v && String(v).trim()) || 'Alasan penolakan wajib diisi']"
/><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat no-caps label="Batal" :disable="regActionBusy" v-close-popup /><q-btn type="submit" unelevated no-caps color="negative" icon="cancel" label="Ya, Tolak Pengajuan" :loading="regActionBusy" /></div></q-form></q-card-section></q-card></q-dialog><q-dialog v-model="approvedWaDialog"><q-card style="width: 430px; max-width: 94vw; border-radius: 14px;"><q-card-section class="bg-positive text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold">Akun Warga Berhasil Diaktifkan!</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="text-body2 text-grey-8">
Data KK, Warga, dan akun login untuk <strong>Rumah {{ lastApprovedReg.no_rumah }} ({{ lastApprovedReg.nama_lengkap }})</strong> telah aktif.
Klik tombol di bawah untuk langsung mengabari warga melalui WhatsApp.
</q-card-section><q-card-actions align="right" class="q-px-md q-pb-md"><q-btn flat no-caps label="Tutup" v-close-popup /><q-btn v-if="lastApprovedReg.no_hp" unelevated no-caps color="green-8" icon="chat" label="Kabari via WhatsApp" @click="openWaApproved(lastApprovedReg); approvedWaDialog = false" /></q-card-actions></q-card></q-dialog><q-dialog v-model="detailDialog"><q-card style="width: 660px; max-width: 95vw;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div><div class="text-subtitle1 text-weight-bold">Rumah {{ selectedKk.no_rumah }} — {{ selectedKk.kepala_keluarga }}</div><div class="text-caption text-teal-1">No. KK: {{ selectedKk.no_kk || '-' }} · {{ selectedKk.alamat }}</div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section><div class="row q-col-gutter-sm q-mb-md"><div class="col-6 col-sm-3"><div class="text-caption text-grey-6">Status Hunian</div><div class="text-weight-bold">{{ selectedKk.status_hunian }}</div></div><div class="col-6 col-sm-3"><div class="text-caption text-grey-6">Kontak HP</div><div class="text-weight-bold">{{ selectedKk.no_hp || '-' }}</div></div><div class="col-6 col-sm-3"><div class="text-caption text-grey-6">Email Notifikasi</div><div class="text-weight-bold ellipsis">{{ selectedKk.email || '-' }}</div></div><div class="col-6 col-sm-3"><div class="text-caption text-grey-6">Tarif IPL / Bulan</div><div class="text-weight-bold text-teal-9">{{ formatRupiah(selectedKk.nominal_ipl) }}</div></div></div><div class="q-mb-md q-pa-sm rounded-borders bg-grey-1" style="border: 1px solid #e2e8f0;"><div class="text-caption text-weight-bold text-teal-9 q-mb-xs">Dokumen Kependudukan (KK &amp; KTP)</div><div class="row q-gutter-xs items-center"><q-btn
v-if="selectedKk.foto_kk_url"
outline dense no-caps size="sm" color="teal-8" icon="family_restroom" label="Lihat Kartu Keluarga (KK)"
class="q-px-sm bg-white"
@click="openSecureDoc(selectedKk.foto_kk_id, selectedKk.foto_kk_url, 'Kartu Keluarga — ' + selectedKk.no_rumah)"
/><q-badge v-else color="grey-6" class="q-pa-xs">KK: Belum diunggah</q-badge><q-btn
v-if="selectedKk.foto_ktp_url"
outline dense no-caps size="sm" color="indigo-8" icon="badge" label="Lihat KTP"
class="q-px-sm bg-white"
@click="openSecureDoc(selectedKk.foto_ktp_id, selectedKk.foto_ktp_url, 'KTP — ' + selectedKk.no_rumah)"
/><q-badge v-else color="grey-6" class="q-pa-xs">KTP: Belum diunggah</q-badge><q-btn
v-if="canApproveReg && isKeluargaLengkapForKartu(selectedKk)"
unelevated dense no-caps size="sm" color="indigo-10" icon="print" label="Kartu Warga (A4)"
class="q-px-sm"
@click="openKartuWargaDialog(selectedKk)"
/></div><div v-if="selectedKk.jumlah_kendaraan || selectedKk.kontak_darurat || selectedKk.catatan_keluarga" class="text-caption text-grey-8 q-mt-sm q-pt-xs" style="border-top: 1px dashed #cbd5e1;"><span v-if="selectedKk.jumlah_kendaraan"><strong>Kendaraan:</strong> {{ selectedKk.jumlah_kendaraan }}</span><span v-if="selectedKk.jumlah_kendaraan && selectedKk.kontak_darurat"> · </span><span v-if="selectedKk.kontak_darurat"><strong>Kontak Darurat:</strong> {{ selectedKk.kontak_darurat }}</span><div v-if="selectedKk.catatan_keluarga"><strong>Catatan:</strong> {{ selectedKk.catatan_keluarga }}</div></div></div><div class="text-subtitle2 text-weight-bold q-mb-sm">Anggota Keluarga ({{ selectedKkMembers.length }} Orang)</div><q-list bordered separator class="rounded-borders"><q-item v-for="m in selectedKkMembers" :key="m.id"><q-item-section avatar><q-avatar :color="m.jenis_kelamin === 'P' ? 'pink-1' : 'blue-1'" :text-color="m.jenis_kelamin === 'P' ? 'pink-8' : 'blue-8'" icon="person" /></q-item-section><q-item-section><q-item-label class="text-weight-bold">{{ m.nama_lengkap }} <q-badge outline color="teal-8" class="q-ml-xs">{{ m.hubungan_keluarga }}</q-badge></q-item-label><q-item-label caption>NIK: {{ m.nik || '-' }} · {{ m.pekerjaan || '-' }} · {{ m.no_hp || '-' }}</q-item-label></q-item-section></q-item><q-item v-if="!selectedKkMembers.length"><q-item-section class="text-grey-6 text-center">Belum ada data anggota terdaftar.</q-item-section></q-item></q-list></q-card-section></q-card></q-dialog><q-dialog v-model="kkDialog" persistent><q-card style="width: 560px; max-width: 95vw;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold">{{ kkForm.id ? 'Edit Kartu Keluarga' : 'Tambah Kartu Keluarga Baru' }}</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section><q-form @submit.prevent="submitKk" class="q-gutter-sm"><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><q-input v-model="kkForm.no_kk" outlined dense label="Nomor KK (16 digit)" /></div><div class="col-6 col-sm-3"><q-input v-model="kkForm.blok" @update:model-value="onKkBlokChange" outlined dense maxlength="3" label="Blok" placeholder="G" /></div><div class="col-6 col-sm-3"><q-input v-model="kkForm.no_rumah" @update:model-value="onKkNoRumahChange" @blur="onKkNoRumahBlur" outlined dense label="No. Rumah *" :rules="[v=>!!v||'Wajib']" placeholder="G05 / G12A" /></div><div class="col-12"><q-input v-model="kkForm.kepala_keluarga" outlined dense label="Nama Kepala Keluarga *" :rules="[v=>!!v||'Wajib']" /></div><div class="col-12"><q-input v-model="kkForm.alamat" outlined dense label="Alamat Lengkap" /></div><div class="col-12 col-sm-4"><q-select v-model="kkForm.status_hunian" :options="['Tetap', 'Kontrak', 'Kosong']" outlined dense label="Status Hunian" /></div><div class="col-12 col-sm-4"><q-input v-model="kkForm.no_hp" outlined dense label="No. WhatsApp / HP" /></div><div class="col-12 col-sm-4"><q-input
:model-value="formatRibuan(kkForm.nominal_ipl, true)"
@update:model-value="v => kkForm.nominal_ipl = parseRibuan(v)"
@input="e => syncRibuanDom(e, true)"
inputmode="numeric"
prefix="Rp"
placeholder="150.000"
class="mono-num"
outlined dense
label="Tarif IPL (Rp)"
/></div><div class="col-12 col-sm-8"><q-input v-model="kkForm.email" type="email" outlined dense label="Email Warga (Notifikasi Verifikasi IPL)" placeholder="nama@gmail.com" /></div><div class="col-12 col-sm-4"><q-select v-model="kkForm.status_aktif" :options="['Aktif', 'Nonaktif']" outlined dense label="Status Data" /></div><div class="col-12 col-sm-6"><q-input v-model="kkForm.jumlah_kendaraan" outlined dense label="Jumlah Kendaraan (Opsional)" placeholder="Contoh: 1 Mobil, 2 Motor" /></div><div class="col-12 col-sm-6"><q-input v-model="kkForm.kontak_darurat" outlined dense label="Kontak Darurat (Opsional)" placeholder="Nama &amp; No. HP darurat" /></div><div class="col-12"><q-input v-model="kkForm.catatan_keluarga" outlined dense label="Catatan Lain (Opsional)" placeholder="Keterangan tambahan untuk Kartu Warga" /></div></div><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat label="Batal" v-close-popup /><q-btn type="submit" unelevated color="teal-8" label="Simpan KK" :loading="saving" /></div></q-form></q-card-section></q-card></q-dialog><q-dialog v-model="kartuDialog" :maximized="$q.screen.lt.md"><q-card style="width: 880px; max-width: 96vw;"><q-card-section class="row items-center justify-between text-white" style="background: #1b365d;"><div><div class="text-subtitle1 text-weight-bold">Kartu Data Keluarga Warga</div><div class="text-caption" style="opacity: 0.85;">Rumah {{ activeKartuKk.no_rumah || '-' }} — {{ activeKartuKk.kepala_keluarga || '-' }} · Format Cetak A4 (1 Halaman)</div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="bg-grey-3 scroll" style="max-height: 74vh;"><div class="bg-white shadow-2" style="max-width: 794px; margin: 0 auto;" v-html="kartuPreviewHtml"></div></q-card-section><q-separator /><q-card-actions class="q-px-md q-py-sm bg-grey-1 justify-between wrap q-gutter-xs"><q-checkbox
v-if="settings && (settings.ttd_ketua_rt_url || settings.stempel_rt_url)"
v-model="kartuIncludeRtTtd"
dense size="sm" color="indigo-10"
label="Sertakan TTD &amp; Stempel Ketua RT"
/><div v-else /><div class="row q-gutter-xs"><q-btn flat no-caps label="Tutup" v-close-popup /><q-btn unelevated no-caps color="indigo-10" icon="print" label="Cetak / Simpan PDF (A4)" @click="printActiveKartuWarga" /></div></q-card-actions></q-card></q-dialog><q-dialog v-model="wargaDialog" persistent><q-card style="width: 600px; max-width: 95vw;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold">{{ wargaForm.id ? 'Edit Data Warga' : 'Tambah Anggota Warga' }}</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section><q-form @submit.prevent="submitWarga" class="q-gutter-sm"><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><q-select
v-model="wargaForm.kk_id"
:options="kkSelectOptions"
option-value="value"
option-label="label"
emit-value
map-options
outlined dense
label="Kartu Keluarga / No. Rumah *"
:disable="isWarga"
:rules="[v=>!!v||'Wajib']"
/></div><div class="col-12 col-sm-6"><q-input v-model="wargaForm.nik" outlined dense label="NIK (16 digit)" /></div><div class="col-12 col-sm-8"><q-input v-model="wargaForm.nama_lengkap" outlined dense label="Nama Lengkap *" :rules="[v=>!!v||'Wajib']" /></div><div class="col-12 col-sm-4"><q-select v-model="wargaForm.jenis_kelamin" :options="[{label:'Laki-laki', value:'L'}, {label:'Perempuan', value:'P'}]" emit-value map-options outlined dense label="Jenis Kelamin" /></div><div class="col-12 col-sm-6"><q-input v-model="wargaForm.tempat_lahir" outlined dense label="Tempat Lahir" /></div><div class="col-12 col-sm-6"><q-input v-model="wargaForm.tanggal_lahir" type="date" outlined dense label="Tanggal Lahir" /></div><div class="col-12 col-sm-4"><q-select v-model="wargaForm.hubungan_keluarga" :options="['Kepala Keluarga', 'Istri', 'Anak', 'Orang Tua', 'Famili Lain']" outlined dense label="Hubungan" /></div><div class="col-12 col-sm-4"><q-select v-model="wargaForm.agama" :options="['Islam', 'Kristen', 'Katolik', 'Hindu', 'Buddha', 'Konghucu']" outlined dense label="Agama" /></div><div class="col-12 col-sm-4"><q-select v-model="wargaForm.status_perkawinan" :options="['Belum Kawin', 'Kawin', 'Cerai Hidup', 'Cerai Mati']" outlined dense label="Status Kawin" /></div><div class="col-12 col-sm-6"><q-input v-model="wargaForm.pekerjaan" outlined dense label="Pekerjaan" /></div><div class="col-12 col-sm-3"><q-input v-model="wargaForm.no_hp" outlined dense label="No. HP" /></div><div class="col-12 col-sm-3"><q-select v-model="wargaForm.status_warga" :options="['Aktif', 'Pindah', 'Meninggal']" outlined dense label="Status" /></div></div><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat label="Batal" v-close-popup /><q-btn type="submit" unelevated color="teal-8" label="Simpan Warga" :loading="saving" /></div></q-form></q-card-section></q-card></q-dialog></div>
`,
setup(props, { emit }) {
const { ref, reactive, computed, onMounted, watch } = Vue;
const $q = Quasar.useQuasar();
const isAdmin = computed(() => SiwargaAPI.isAdminRole(props.user, props.settings));
const isWarga = computed(() => SiwargaAPI.isWargaRole(props.user, props.settings));
const canViewPendaftaran = computed(() =>
isAdmin.value || SiwargaAPI.canManageFinance(props.user, props.settings)
);
const canApproveReg = computed(() => {
if (!props.user) return false;
const role = String(props.user.role || '').trim().toLowerCase();
if (role === 'superadmin' || role === 'ketua_rt') return true;
const meta = SiwargaAPI.getRoleMeta(role, props.settings);
return String((meta && meta.label) || '').trim().toLowerCase() === 'ketua rt';
});
const tab = ref('kk');
const loading = ref(false);
const saving = ref(false);
const keluargaList = ref([]);
const wargaList = ref([]);
const regList = ref([]);
const regLoading = ref(false);
const regActionBusy = ref(false);
const searchReg = ref('');
const filterRegStatus = ref('Semua');
const approveRegDialog = ref(false);
const rejectRegDialog = ref(false);
const approvedWaDialog = ref(false);
const activeReg = ref({});
const lastApprovedReg = ref({});
const approveForm = reactive({ nominal_ipl: 150000, catatan_ketua_rt: '' });
const rejectForm = reactive({ catatan_ketua_rt: '' });
const searchKk = ref('');
const filterHunian = ref('Semua');
const searchWarga = ref('');
const filterStatusWarga = ref('Semua');
const mobileKkLimit = ref(20);
const mobileWargaLimit = ref(20);
const monitoringLoading = ref(false);
const monitoringList = ref([]);
const monitoringSummary = reactive({
total: 0, lengkap: 0, sebagian: 0, belum: 0, ada_kk: 0, ada_ktp: 0, sudah_update_keluarga: 0, persen_lengkap: 0
});
const searchMonitoring = ref('');
const filterMonitoringStatus = ref('Semua');
const filterMonitoringDoc = ref('Semua');
const mobileMonitoringLimit = ref(25);
const monitoringColumns = [
{ name: 'no_rumah', label: 'Rumah', field: 'no_rumah', align: 'left', sortable: true },
{ name: 'kepala_keluarga', label: 'Kepala Keluarga & Kontak', field: 'kepala_keluarga', align: 'left', sortable: true },
{ name: 'status_kelengkapan', label: 'Status', field: 'completeness_score', align: 'center', sortable: true },
{ name: 'data_keluarga', label: 'Data Keluarga', field: 'jumlah_anggota', align: 'left', sortable: true },
{ name: 'dokumen', label: 'Dokumen KK & KTP', field: 'has_kk_doc', align: 'left' },
{ name: 'profile_updated_at', label: 'Terakhir Update / Login', field: 'profile_updated_at', align: 'left', sortable: true },
{ name: 'actions', label: 'Aksi', field: 'id', align: 'right' }
];
const detailDialog = ref(false);
const selectedKk = ref({});
const kartuDialog = ref(false);
const activeKartuKk = ref({});
const kartuIncludeRtTtd = ref(true);
const kkDialog = ref(false);
const kkForm = reactive({});
const wargaDialog = ref(false);
const wargaForm = reactive({});
const kkColumns = [
{ name: 'no_rumah', label: 'Rumah', field: 'no_rumah', align: 'left', sortable: true },
{ name: 'kepala_keluarga', label: 'Kepala Keluarga', field: 'kepala_keluarga', align: 'left', sortable: true },
{ name: 'no_kk', label: 'No. KK', field: 'no_kk', align: 'left' },
{ name: 'status_hunian', label: 'Hunian', field: 'status_hunian', align: 'center' },
{ name: 'jumlah_anggota', label: 'Anggota', field: 'jumlah_anggota', align: 'center', sortable: true },
{ name: 'no_hp', label: 'HP / WA', field: 'no_hp', align: 'left' },
{ name: 'nominal_ipl', label: 'Tarif IPL', field: 'nominal_ipl', align: 'right', sortable: true },
{ name: 'actions', label: 'Aksi', field: 'id', align: 'right' }
];
const wargaColumns = [
{ name: 'no_rumah', label: 'Rumah', field: 'no_rumah', align: 'left', sortable: true },
{ name: 'nama_lengkap', label: 'Nama Lengkap', field: 'nama_lengkap', align: 'left', sortable: true },
{ name: 'nik', label: 'NIK', field: 'nik', align: 'left' },
{ name: 'hubungan_keluarga', label: 'Hubungan', field: 'hubungan_keluarga', align: 'left' },
{ name: 'jenis_kelamin', label: 'L/P', field: 'jenis_kelamin', align: 'center' },
{ name: 'pekerjaan', label: 'Pekerjaan', field: 'pekerjaan', align: 'left' },
{ name: 'status_warga', label: 'Status', field: 'status_warga', align: 'center' },
{ name: 'actions', label: 'Aksi', field: 'id', align: 'right' }
];
const filteredKk = computed(() => {
const q = (searchKk.value || '').toLowerCase();
return keluargaList.value.filter(k => {
if (filterHunian.value !== 'Semua' && k.status_hunian !== filterHunian.value) return false;
if (!q) return true;
return [k.no_rumah, k.kepala_keluarga, k.no_kk, k.alamat].some(v => String(v || '').toLowerCase().includes(q));
});
});
const filteredWarga = computed(() => {
const q = (searchWarga.value || '').toLowerCase();
return wargaList.value.filter(w => {
if (filterStatusWarga.value !== 'Semua' && w.status_warga !== filterStatusWarga.value) return false;
if (!q) return true;
return [w.nama_lengkap, w.nik, w.no_rumah, w.pekerjaan].some(v => String(v || '').toLowerCase().includes(q));
});
});
const kkSelectOptions = computed(() => keluargaList.value.map(k => ({
value: k.id, label: k.no_rumah + ' — ' + k.kepala_keluarga
})));
const selectedKkMembers = computed(() => wargaList.value.filter(w => w.kk_id === selectedKk.value.id));
const pendingRegCount = computed(() =>
regList.value.filter(r => r.status === 'Menunggu Persetujuan').length
);
const filteredRegList = computed(() => {
const q = (searchReg.value || '').toLowerCase();
return regList.value.filter(r => {
if (filterRegStatus.value !== 'Semua' && r.status !== filterRegStatus.value) return false;
if (!q) return true;
return [r.no_rumah, r.nama_lengkap, r.no_hp, r.email, r.id, r.no_kk, r.nik].some(v => String(v || '').toLowerCase().includes(q));
});
});
async function loadPendaftaran() {
if (!canViewPendaftaran.value) return;
regLoading.value = true;
try {
const res = await SiwargaAPI.call('listPendaftaranWarga');
regList.value = (res && res.list) || [];
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
regLoading.value = false;
}
}
function openApproveRegDialog(reg) {
activeReg.value = reg;
approveForm.nominal_ipl = Number((props.settings && props.settings.nominal_ipl_default) || 150000);
approveForm.catatan_ketua_rt = '';
approveRegDialog.value = true;
}
async function submitApproveReg() {
if (!activeReg.value || !activeReg.value.id) return;
regActionBusy.value = true;
try {
const res = await SiwargaAPI.call('approvePendaftaranWarga', {
id: activeReg.value.id,
nominal_ipl: approveForm.nominal_ipl,
catatan_ketua_rt: approveForm.catatan_ketua_rt
});
approveRegDialog.value = false;
lastApprovedReg.value = Object.assign({}, activeReg.value, res || {});
$q.notify({ type: 'positive', timeout: 6000, message: (res && res.message) || 'Pendaftaran disetujui dan akun aktif!' });
await Promise.all([loadData(), loadPendaftaran()]);
emit('refresh-badges');
approvedWaDialog.value = true;
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
regActionBusy.value = false;
}
}
function openRejectRegDialog(reg) {
activeReg.value = reg;
rejectForm.catatan_ketua_rt = '';
rejectRegDialog.value = true;
}
async function submitRejectReg() {
if (!activeReg.value || !activeReg.value.id) return;
if (!String(rejectForm.catatan_ketua_rt || '').trim()) {
$q.notify({ type: 'warning', message: 'Alasan penolakan wajib diisi.' });
return;
}
regActionBusy.value = true;
try {
const res = await SiwargaAPI.call('rejectPendaftaranWarga', {
id: activeReg.value.id,
catatan_ketua_rt: rejectForm.catatan_ketua_rt
});
rejectRegDialog.value = false;
$q.notify({ type: 'warning', message: (res && res.message) || 'Pengajuan ditolak.' });
await loadPendaftaran();
emit('refresh-badges');
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
regActionBusy.value = false;
}
}
function confirmDeleteReg(reg) {
$q.dialog({
title: 'Hapus Riwayat Pendaftaran?',
message: 'Hapus arsip pendaftaran ' + reg.no_rumah + ' (' + reg.nama_lengkap + ')? Data KK/Warga yang sudah aktif tidak ikut terhapus.',
cancel: true
}).onOk(async () => {
try {
await SiwargaAPI.call('deletePendaftaranWarga', { id: reg.id });
$q.notify({ type: 'positive', message: 'Riwayat pendaftaran dihapus.' });
loadPendaftaran();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
}
});
}
function normalizeWaPhone(hp) {
const digits = String(hp || '').replace(/[^0-9]/g, '');
if (!digits) return '';
if (digits.startsWith('0')) return '62' + digits.slice(1);
if (digits.startsWith('62')) return digits;
return '62' + digits;
}
function openWaPendaftar(reg) {
const phone = normalizeWaPhone(reg.no_hp);
if (!phone) return;
const rtName = (props.settings && props.settings.nama_rt) || 'RT 009 / RW 004';
const msg = 'Halo Bapak/Ibu ' + reg.nama_lengkap + ' (Rumah ' + reg.no_rumah + '), kami dari Pengurus ' + rtName + ' terkait pengajuan pendaftaran warga SIWARGA GKA.';
window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(msg), '_blank');
}
function openWaApproved(reg) {
const phone = normalizeWaPhone(reg.no_hp);
if (!phone) return;
const rtName = [props.settings && props.settings.nama_rt, props.settings && props.settings.nama_lingkungan].filter(Boolean).join(' ') || 'RT 009 / RW 004 GKA';
const msg = 'Halo Bapak/Ibu ' + reg.nama_lengkap + ', pendaftaran warga SIWARGA GKA untuk Rumah ' + reg.no_rumah + ' telah DISETUJUI oleh Ketua RT ' + rtName + '.\n\n' +
'Anda sudah bisa masuk ke aplikasi menggunakan:\n' +
'- Username / No. Rumah: ' + reg.no_rumah + '\n' +
'- Password: sesuai password yang dibuat saat mendaftar.\n\nTerima kasih.';
window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(msg), '_blank');
}
async function loadData() {
loading.value = true;
try {
const res = await SiwargaAPI.call('getWargaData');
keluargaList.value = res.keluarga || [];
wargaList.value = res.warga || [];
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
loading.value = false;
}
}
function viewKkDetail(kk) {
selectedKk.value = kk;
detailDialog.value = true;
}
function openKkDialog(row) {
Object.assign(kkForm, row ? Object.assign({ email: '', jumlah_kendaraan: '', kontak_darurat: '', catatan_keluarga: '' }, row) : {
id: '', no_kk: '', kepala_keluarga: '', blok: 'A', no_rumah: '', alamat: '',
status_hunian: 'Tetap', no_hp: '', email: '', nominal_ipl: Number(props.settings.nominal_ipl_default || 150000), status_aktif: 'Aktif',
jumlah_kendaraan: '', kontak_darurat: '', catatan_keluarga: ''
});
kkDialog.value = true;
}
const activeKartuMembers = computed(() =>
wargaList.value.filter(w => String(w.kk_id) === String(activeKartuKk.value && activeKartuKk.value.id))
);
const kartuPreviewHtml = computed(() => {
if (!activeKartuKk.value || !activeKartuKk.value.id) return '';
return SiwargaAPI.buildKartuWargaHtml(activeKartuKk.value, activeKartuMembers.value, props.settings, {
includeRtTtd: kartuIncludeRtTtd.value
});
});
async function openSecureDoc(fileId, url, title) {
try {
await SiwargaAPI.openPrivateDriveFile(fileId, url, title);
} catch (err) {
$q.notify({ type: 'negative', message: err.message || 'Gagal membuka dokumen.' });
}
}
function openKartuWargaDialog(row) {
if (!row) return;
const fullKk = keluargaList.value.find(k => String(k.id) === String(row.id)) || row;
activeKartuKk.value = Object.assign({}, row, fullKk);
kartuDialog.value = true;
}
function printActiveKartuWarga() {
if (!activeKartuKk.value || !activeKartuKk.value.id) return;
const ok = SiwargaAPI.openPrintKartuWarga(activeKartuKk.value, activeKartuMembers.value, props.settings, {
includeRtTtd: kartuIncludeRtTtd.value
});
if (!ok) {
$q.notify({ type: 'warning', message: 'Pop-up diblokir browser. Izinkan pop-up untuk mencetak / menyimpan PDF Kartu Warga.' });
}
}
function formatKkBlokRumah(blokRaw, nomorRaw) {
let blok = String(blokRaw || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
let num = String(nomorRaw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const combined = num.match(/^([A-Z]{1,3})([0-9]{1,4}[A-Z]?)$/);
if (combined) {
if (!blok || blok === combined[1]) blok = combined[1];
num = combined[2];
}
const dig = num.match(/^([0-9]+)([A-Z]?)$/);
if (blok && dig) {
const d = dig[1].length === 1 ? ('0' + dig[1]) : dig[1];
return blok + d + (dig[2] || '');
}
return num;
}
function onKkBlokChange(val) {
const newBlok = String(val || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3);
kkForm.blok = newBlok;
const cur = String(kkForm.no_rumah || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
const m = cur.match(/^[A-Z]*([0-9]+[A-Z]?)$/);
if (m) kkForm.no_rumah = newBlok + m[1];
else if (!cur || /^[A-Z]{1,3}$/.test(cur)) kkForm.no_rumah = newBlok;
}
function onKkNoRumahChange(val) {
const clean = String(val || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
if (!clean) { kkForm.no_rumah = ''; return; }
const m = clean.match(/^([A-Z]{1,3})([0-9]{1,4}[A-Z]?)$/);
if (m) {
kkForm.blok = m[1];
kkForm.no_rumah = m[1] + m[2];
} else if (/^[0-9]{1,4}[A-Z]?$/.test(clean)) {
kkForm.no_rumah = (kkForm.blok ? kkForm.blok : '') + clean;
} else if (/^[A-Z]{1,3}$/.test(clean)) {
kkForm.blok = clean;
kkForm.no_rumah = clean;
} else {
kkForm.no_rumah = clean.slice(0, 8);
}
}
function onKkNoRumahBlur() {
const norm = formatKkBlokRumah(kkForm.blok, kkForm.no_rumah);
if (norm && /^[A-Z]{1,3}[0-9]{2,4}[A-Z]?$/.test(norm)) {
kkForm.no_rumah = norm;
const bm = norm.match(/^([A-Z]{1,3})/);
if (bm) kkForm.blok = bm[1];
}
}
async function submitKk() {
onKkNoRumahBlur();
saving.value = true;
try {
await SiwargaAPI.call('saveKeluarga', Object.assign({}, kkForm));
$q.notify({ type: 'positive', message: 'Data Kartu Keluarga berhasil disimpan.' });
kkDialog.value = false;
loadData();
if (canApproveReg.value) loadMonitoring();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
saving.value = false;
}
}
function confirmDeleteKk(row) {
$q.dialog({ title: 'Hapus Kartu Keluarga?', message: 'Hapus data rumah ' + row.no_rumah + ' (' + row.kepala_keluarga + ')?', cancel: true }).onOk(async () => {
try {
await SiwargaAPI.call('deleteKeluarga', { id: row.id });
$q.notify({ type: 'positive', message: 'Data KK dihapus.' });
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
}
});
}
function openWargaDialog(row) {
Object.assign(wargaForm, row ? Object.assign({}, row) : {
id: '', kk_id: isWarga.value ? props.user.kk_id : (keluargaList.value[0]?.id || ''),
nik: '', nama_lengkap: '', jenis_kelamin: 'L', tempat_lahir: '', tanggal_lahir: '',
hubungan_keluarga: 'Anggota', agama: 'Islam', pekerjaan: '', status_perkawinan: 'Belum Kawin',
no_hp: '', status_warga: 'Aktif'
});
wargaDialog.value = true;
}
async function submitWarga() {
saving.value = true;
try {
await SiwargaAPI.call('saveWarga', Object.assign({}, wargaForm));
$q.notify({ type: 'positive', message: 'Data warga berhasil disimpan.' });
wargaDialog.value = false;
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
saving.value = false;
}
}
function confirmDeleteWarga(row) {
$q.dialog({ title: 'Hapus Data Warga?', message: 'Hapus ' + row.nama_lengkap + '?', cancel: true }).onOk(async () => {
try {
await SiwargaAPI.call('deleteWarga', { id: row.id });
$q.notify({ type: 'positive', message: 'Data warga dihapus.' });
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
}
});
}
const filteredMonitoring = computed(() => {
const q = (searchMonitoring.value || '').toLowerCase().trim();
return monitoringList.value.filter(r => {
if (filterMonitoringStatus.value !== 'Semua' && r.status_kelengkapan !== filterMonitoringStatus.value) return false;
if (filterMonitoringDoc.value === 'Lengkap KK & KTP' && !(r.has_kk_doc && r.has_ktp_doc)) return false;
if (filterMonitoringDoc.value === 'Belum Upload KK' && r.has_kk_doc) return false;
if (filterMonitoringDoc.value === 'Belum Upload KTP' && r.has_ktp_doc) return false;
if (filterMonitoringDoc.value === 'Sudah Update Keluarga' && !r.has_keluarga_update) return false;
if (!q) return true;
return [r.no_rumah, r.kepala_keluarga, r.no_hp, r.email, r.no_kk, r.nik_kepala, (r.anggota_ringkas || []).join(' ')]
.join(' ').toLowerCase().includes(q);
});
});
async function loadMonitoring() {
if (!canApproveReg.value) return;
monitoringLoading.value = true;
try {
const res = await SiwargaAPI.call('getProfileUpdateMonitoring');
monitoringList.value = (res && res.list) || [];
Object.assign(monitoringSummary, (res && res.summary) || {
total: 0, lengkap: 0, sebagian: 0, belum: 0, ada_kk: 0, ada_ktp: 0, sudah_update_keluarga: 0, persen_lengkap: 0
});
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
monitoringLoading.value = false;
}
}
function openMonitoringKkDetail(row) {
const kk = keluargaList.value.find(k => String(k.id) === String(row.id));
if (kk) {
viewKkDetail(kk);
} else {
viewKkDetail(Object.assign({}, row));
}
}
function openWaMonitoringReminder(row) {
const phone = normalizeWaPhone(row.no_hp);
if (!phone) return;
const rtName = [props.settings && props.settings.nama_rt, props.settings && props.settings.nama_lingkungan].filter(Boolean).join(' ') || 'RT 009 / RW 004 Perumahan Griya Kedaung Asri';
const kurang = (row.missing_items && row.missing_items.length) ? row.missing_items.join(', ') : 'kelengkapan profil & dokumen KK/KTP';
const msg = 'Halo Bapak/Ibu ' + row.kepala_keluarga + ' (Rumah ' + row.no_rumah + '),\n\n' +
'Mohon bantuannya untuk melengkapi data profil & keluarga di aplikasi SIWARGA GKA (https://tiny.cc/iplgka) pada menu *Profil & Password*.\n' +
'Data yang belum lengkap: *' + kurang + '*.\n\n' +
'Terima kasih atas kerjasamanya.\nPengurus ' + rtName;
window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(msg), '_blank');
}
function exportMonitoringCsv() {
const rows = filteredMonitoring.value;
if (!rows.length) return;
const headers = ['No Rumah', 'Kepala Keluarga', 'Status Hunian', 'Status Kelengkapan', 'Skor (%)', 'No HP', 'Email', 'No KK', 'NIK Kepala', 'Jumlah Anggota', 'Upload KK', 'Upload KTP', 'Terakhir Update Profil', 'Terakhir Login', 'Kekurangan'];
const esc = (v) => '"' + String(v === undefined || v === null ? '' : v).replace(/"/g, '""') + '"';
const lines = [headers.map(esc).join(',')];
rows.forEach(r => {
lines.push([
r.no_rumah,
r.kepala_keluarga,
r.status_hunian,
r.status_kelengkapan,
r.completeness_score,
r.no_hp ? ("'" + r.no_hp) : '',
r.email,
r.no_kk ? ("'" + r.no_kk) : '',
r.nik_kepala ? ("'" + r.nik_kepala) : '',
r.jumlah_anggota,
r.has_kk_doc ? 'Sudah' : 'Belum',
r.has_ktp_doc ? 'Sudah' : 'Belum',
r.profile_updated_at || '',
r.last_login_at || '',
(r.missing_items || []).join('; ')
].map(esc).join(','));
});
const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = 'Monitoring_Profil_KK_KTP_SIWARGA_' + new Date().toISOString().slice(0, 10) + '.csv';
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
URL.revokeObjectURL(url);
$q.notify({ type: 'positive', message: 'File CSV Monitoring Profil & KK/KTP berhasil diunduh.' });
}
watch(() => props.initialTab, (val) => {
if (val && (val === 'kk' || val === 'warga' || (val === 'pendaftaran' && canViewPendaftaran.value) || (val === 'monitoring' && canApproveReg.value))) {
tab.value = val;
emit('clear-initial-tab');
}
}, { immediate: true });
watch(tab, (val) => {
if (val === 'monitoring' && canApproveReg.value && !monitoringList.value.length && !monitoringLoading.value) {
loadMonitoring();
}
});
onMounted(() => {
loadData();
if (canViewPendaftaran.value) loadPendaftaran();
if (canApproveReg.value) loadMonitoring();
});
return {
isAdmin, isWarga, canViewPendaftaran, canApproveReg, tab, loading, saving, keluargaList, wargaList,
regList, regLoading, regActionBusy, searchReg, filterRegStatus, pendingRegCount, filteredRegList,
approveRegDialog, rejectRegDialog, approvedWaDialog, activeReg, lastApprovedReg, approveForm, rejectForm,
loadPendaftaran, openApproveRegDialog, submitApproveReg, openRejectRegDialog, submitRejectReg, confirmDeleteReg,
openWaPendaftar, openWaApproved,
monitoringLoading, monitoringList, monitoringSummary, searchMonitoring, filterMonitoringStatus, filterMonitoringDoc,
mobileMonitoringLimit, monitoringColumns, filteredMonitoring, loadMonitoring, openMonitoringKkDetail, openWaMonitoringReminder, exportMonitoringCsv,
searchKk, filterHunian, searchWarga, filterStatusWarga, mobileKkLimit, mobileWargaLimit,
kkColumns, wargaColumns, filteredKk, filteredWarga, kkSelectOptions,
detailDialog, selectedKk, selectedKkMembers, kartuDialog, activeKartuKk, kartuIncludeRtTtd, kartuPreviewHtml, openSecureDoc, openKartuWargaDialog, printActiveKartuWarga, kkDialog, kkForm, wargaDialog, wargaForm,
isKeluargaLengkapForKartu: SiwargaAPI.isKeluargaLengkapForKartu,
viewKkDetail, openKkDialog, onKkBlokChange, onKkNoRumahChange, onKkNoRumahBlur, submitKk, confirmDeleteKk, openWargaDialog, submitWarga, confirmDeleteWarga,
formatRupiah: SiwargaAPI.formatRupiah, formatDateID: SiwargaAPI.formatDateID,
formatRibuan: SiwargaAPI.formatRibuan, parseRibuan: SiwargaAPI.parseRibuan, syncRibuanDom: SiwargaAPI.syncRibuanDom
};
}
};