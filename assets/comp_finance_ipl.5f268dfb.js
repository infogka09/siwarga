window.CompFinanceIpl = {
props: ['user', 'settings', 'autoOpenBillId'],
emits: ['refresh-badges', 'clear-auto-open'],
template: `
<div><div class="row items-center justify-between q-mb-md q-col-gutter-sm"><div class="col-12 col-xl"><div class="text-subtitle1 text-md-h6 text-weight-bold text-grey-9">Tagihan IPL &amp; Upload Bukti Pembayaran</div><div class="text-caption text-grey-6">Pengelolaan Iuran Pemeliharaan Lingkungan (IPL) per rumah tangga dan konfirmasi transfer warga</div></div><div class="col-12 col-xl-auto"><div class="row wrap items-center q-gutter-xs" :class="$q.screen.xs && !canManage ? 'no-wrap' : ''"><q-btn
unelevated
dense
no-caps
class="q-px-sm"
:class="$q.screen.xs ? (canManage ? 'full-width' : 'col') : ''"
color="deep-purple-7"
icon="date_range"
label="Bayar Rapel / Multi-Bulan"
@click="openRapelDialog"
/><q-btn
v-if="canManage && waFeatureEnabled"
unelevated
dense
no-caps
class="q-px-sm"
:class="$q.screen.xs ? 'col' : ''"
color="green-7"
icon="chat"
:label="'Ingatkan WA (' + unpaidRows.length + ')'"
:disable="!unpaidRows.length"
@click="openWaBulkDialog"
/><q-btn
v-if="canManage && waFeatureEnabled"
outline
dense
no-caps
class="q-px-sm"
color="green-8"
icon="history"
label="Log WA"
@click="openWaLogDialog"
/><q-btn-dropdown
v-if="canManage"
unelevated
dense
no-caps
class="q-px-sm"
:class="$q.screen.xs ? 'full-width' : ''"
color="green-9"
icon="table_view"
label="Export Excel"
:loading="exportingExcel"
:disable="!excelCounts.total"
><q-list dense style="min-width: 300px;"><q-item-label header class="text-caption text-weight-bold text-teal-9 q-py-xs">
Export Data IPL ({{ excelPeriodLabel }})
</q-item-label><q-item clickable v-close-popup @click="exportIplExcel('lengkap')"><q-item-section avatar style="min-width: 34px;"><q-icon name="library_books" color="teal-8" size="20px" /></q-item-section><q-item-section><q-item-label class="text-weight-bold text-grey-9">Lengkap: Sudah &amp; Belum Bayar</q-item-label><q-item-label caption>3 Sheet (Ringkasan, Sudah Bayar {{ excelCounts.lunas }}, Belum Bayar {{ excelCounts.belumAll }})</q-item-label></q-item-section><q-item-section side><q-badge color="teal-8">3 Sheet</q-badge></q-item-section></q-item><q-item clickable v-close-popup :disable="!excelCounts.lunas" @click="exportIplExcel('lunas')"><q-item-section avatar style="min-width: 34px;"><q-icon name="check_circle" color="positive" size="20px" /></q-item-section><q-item-section><q-item-label class="text-weight-medium text-grey-9">Hanya Sudah Bayar (Lunas)</q-item-label><q-item-label caption>Lengkap dengan metode &amp; tanggal bayar</q-item-label></q-item-section><q-item-section side><q-badge color="positive">{{ excelCounts.lunas }}</q-badge></q-item-section></q-item><q-item clickable v-close-popup :disable="!excelCounts.belumAll" @click="exportIplExcel('belum')"><q-item-section avatar style="min-width: 34px;"><q-icon name="pending_actions" color="negative" size="20px" /></q-item-section><q-item-section><q-item-label class="text-weight-medium text-grey-9">Hanya Belum Bayar</q-item-label><q-item-label caption>Belum Bayar, Ditolak{{ excelCounts.pending ? ' & Menunggu Verifikasi' : '' }}</q-item-label></q-item-section><q-item-section side><q-badge color="negative">{{ excelCounts.belumAll }}</q-badge></q-item-section></q-item><q-item v-if="excelCounts.pending > 0" clickable v-close-popup @click="exportIplExcel('pending')"><q-item-section avatar style="min-width: 34px;"><q-icon name="hourglass_top" color="amber-9" size="20px" /></q-item-section><q-item-section><q-item-label class="text-weight-medium text-grey-9">Hanya Menunggu Verifikasi</q-item-label><q-item-label caption>Sudah unggah bukti, menunggu verifikasi</q-item-label></q-item-section><q-item-section side><q-badge color="amber-9">{{ excelCounts.pending }}</q-badge></q-item-section></q-item><q-separator class="q-my-xs" /><q-item clickable v-close-popup :disable="!filteredRows.length" @click="exportIplExcel('filtered')"><q-item-section avatar style="min-width: 34px;"><q-icon name="filter_alt" color="indigo-7" size="20px" /></q-item-section><q-item-section><q-item-label class="text-weight-medium text-grey-9">Sesuai Filter Tabel Saat Ini</q-item-label><q-item-label caption>Status: {{ filterStatus }}{{ search ? (' · Cari: "' + search + '"') : '' }}</q-item-label></q-item-section><q-item-section side><q-badge color="indigo-7">{{ filteredRows.length }}</q-badge></q-item-section></q-item></q-list></q-btn-dropdown><q-btn
v-if="canManage"
unelevated
dense
no-caps
class="q-px-sm"
:class="$q.screen.xs ? 'full-width' : ''"
color="teal-8"
icon="autorenew"
label="Generate Tagihan"
@click="openGenerateDialog"
/><q-btn
outline
dense
round
color="teal-8"
icon="refresh"
:loading="loading"
@click="loadData"
><q-tooltip>Muat ulang daftar tagihan</q-tooltip></q-btn></div></div></div><q-card flat class="surface-card q-pa-sm q-pa-sm-md q-mb-md" style="background: linear-gradient(90deg, var(--siwarga-primary-soft, #f0fdfa) 0%, #ffffff 100%);"><div class="row items-center justify-between q-mb-xs q-mb-sm-sm"><div class="text-caption text-teal-9 text-weight-bold text-uppercase">Rekening Resmi Kas {{ settings.nama_rt }}</div><div class="text-caption text-grey-7" v-if="settings.qris_info">{{ settings.qris_info }}</div></div><div class="row q-col-gutter-sm"><div v-for="(acc, idx) in activeBankAccounts" :key="idx" class="col-12 col-sm-6 col-md-4"><div class="q-pa-sm rounded-borders bg-white row items-center justify-between no-wrap q-gutter-xs" style="border: 1px solid var(--siwarga-primary-border, #99f6e4);"><div class="ellipsis"><div class="text-caption text-teal-9 text-weight-bold">{{ acc.bank }}</div><div class="text-body2 text-weight-bolder text-grey-9 mono-num">{{ acc.norek }}</div><div class="text-caption text-grey-7 ellipsis">a.n. {{ acc.atas_nama || '-' }}</div></div><q-btn flat dense round color="teal-9" icon="content_copy" @click="copyRekening(acc.norek, acc.bank)"><q-tooltip>Salin {{ acc.bank }} ({{ acc.norek }})</q-tooltip></q-btn></div></div></div></q-card><div class="row q-col-gutter-sm q-col-gutter-sm-md q-mb-md"><div class="col-6 col-md-3"><q-card flat class="stat-card q-pa-sm q-pa-sm-md"><div class="text-caption text-grey-6">Total Tagihan</div><div class="text-body1 text-sm-subtitle1 text-weight-bolder text-grey-9 mono-num q-mt-xs">{{ formatRupiah(summary.totalDitagih) }}</div><div class="text-caption text-grey-6">{{ filteredRows.length }} tagihan</div></q-card></div><div class="col-6 col-md-3"><q-card flat class="stat-card q-pa-sm q-pa-sm-md"><div class="text-caption text-grey-6">Sudah Lunas</div><div class="text-body1 text-sm-subtitle1 text-weight-bolder text-positive mono-num q-mt-xs">{{ formatRupiah(summary.totalLunas) }}</div><div class="text-caption text-grey-6">{{ summary.countLunas }} rumah lunas</div></q-card></div><div class="col-6 col-md-3"><q-card flat class="stat-card q-pa-sm q-pa-sm-md"><div class="text-caption text-grey-6">Menunggu Verifikasi</div><div class="text-body1 text-sm-subtitle1 text-weight-bolder text-amber-9 mono-num q-mt-xs">{{ summary.countPending }} rumah</div><div class="text-caption text-grey-6">{{ formatRupiah(summary.totalPending) }}</div></q-card></div><div class="col-6 col-md-3"><q-card flat class="stat-card q-pa-sm q-pa-sm-md"><div class="text-caption text-grey-6">Belum Bayar / Ditolak</div><div class="text-body1 text-sm-subtitle1 text-weight-bolder text-negative mono-num q-mt-xs">{{ formatRupiah(summary.totalUnpaid) }}</div><div class="text-caption text-grey-6">{{ summary.countUnpaid }} rumah</div></q-card></div></div><q-card flat class="surface-card q-pa-sm q-pa-sm-md"><div class="row q-col-gutter-sm q-mb-md"><div class="col-12 col-sm-4"><siwarga-month-picker
v-model="filterPeriode"
label="Periode Bulan"
:allow-all="true"
@update:model-value="loadData"
/></div><div class="col-12 col-sm-3"><q-select v-model="filterStatus" :options="['Semua', 'Belum Bayar', 'Menunggu Verifikasi', 'Lunas', 'Ditolak']" outlined dense label="Status Pembayaran" /></div><div class="col-12 col-sm-5"><q-input v-model="search" outlined dense clearable placeholder="Cari No. Rumah atau Nama Kepala Keluarga..."><template #prepend><q-icon name="search" /></template></q-input></div></div><div
v-if="isSuperadmin && deletableFilteredRows.length > 0"
class="q-pa-sm q-mb-md rounded-borders row items-center justify-between q-gutter-sm"
:style="selectedDeleteRows.length ? 'background:#fef2f2; border: 1px solid #fecaca;' : 'background:#f8fafc; border: 1px solid #e2e8f0;'"
><div class="row items-center q-gutter-xs"><q-checkbox
:model-value="allDeletableSelected"
:indeterminate-value="null"
dense
color="negative"
@update:model-value="toggleSelectAllDelete"
/><span class="text-caption" :class="selectedDeleteRows.length ? 'text-negative text-weight-bold' : 'text-grey-7'"><template v-if="selectedDeleteRows.length">
{{ selectedDeleteRows.length }} tagihan dipilih · Total {{ formatRupiah(selectedDeleteTotal) }}
</template><template v-else>
Mode Superadmin: Centang tagihan salah (non-Lunas) untuk hapus massal ({{ deletableFilteredRows.length }} dapat dihapus)
</template></span></div><div v-if="selectedDeleteRows.length" class="row items-center q-gutter-xs"><q-btn flat dense no-caps size="sm" color="grey-8" label="Batal Pilih" @click="selectedDeleteIds = []" /><q-btn
unelevated dense no-caps size="sm"
color="negative"
icon="delete_sweep"
:label="'Hapus Terpilih (' + selectedDeleteRows.length + ')'"
@click="openDeleteDialog(selectedDeleteRows)"
/></div></div><div v-if="$q.screen.lt.md"><div v-if="loading" class="text-center q-pa-lg"><q-spinner color="teal-8" size="32px" /><div class="text-caption text-grey-6 q-mt-sm">Memuat daftar tagihan IPL...</div></div><div v-else-if="!filteredRows.length" class="text-center q-pa-lg text-grey-6"><q-icon name="receipt_long" size="40px" color="grey-4" /><div class="text-body2 q-mt-xs">Belum ada tagihan IPL untuk filter ini.</div></div><div v-else class="q-gutter-sm"><div v-for="row in filteredRows.slice(0, mobileLimit)" :key="row.id" class="ipl-mobile-card"><div class="row items-center justify-between q-mb-xs"><div class="row items-center q-gutter-xs"><q-checkbox
v-if="isSuperadmin && row.status !== 'Lunas'"
v-model="selectedDeleteIds"
:val="row.id"
dense
color="negative"
/><q-badge color="teal-8" class="text-weight-bold">{{ row.no_rumah }}</q-badge><span class="text-caption text-weight-bold text-grey-9">{{ formatPeriodeID(row.periode) }}</span><q-badge v-if="row.batch_id" color="deep-purple-7" style="font-size:10px">Rapel</q-badge></div><q-badge :color="statusColor(row.status)">{{ row.status }}</q-badge></div><div class="row items-end justify-between q-mt-xs"><div class="col ellipsis q-pr-sm"><div class="text-body2 text-weight-bold text-grey-9 ellipsis">{{ row.kepala_keluarga }}</div><div class="text-caption text-grey-6">Jatuh tempo: {{ formatDateID(row.tanggal_jatuh_tempo) }}</div></div><div class="text-subtitle1 text-weight-bolder text-teal-9 mono-num">
{{ formatRupiah(row.total) }}
</div></div><div
v-if="row.catatan_bendahara && row.status !== 'Lunas'"
class="text-caption q-mt-sm q-pa-xs rounded-borders"
:class="row.status === 'Ditolak' ? 'bg-red-1 text-negative' : 'bg-amber-1 text-amber-10'"
><q-icon name="comment" size="13px" class="q-mr-xs" /><strong>Catatan Bendahara:</strong> {{ row.catatan_bendahara }}
</div><div
v-if="row.status === 'Belum Bayar' || row.status === 'Ditolak' || row.bukti_url || (isSuperadmin && row.status !== 'Lunas')"
class="row items-center q-gutter-xs q-mt-sm q-pt-sm"
style="border-top: 1px dashed #e2e8f0;"
><q-btn
v-if="row.status === 'Belum Bayar' || row.status === 'Ditolak'"
unelevated dense no-caps class="col"
color="teal-8" icon="upload_file"
:label="row.status === 'Ditolak' ? 'Upload Ulang Bukti' : 'Upload Bukti'"
@click="openUploadDialog(row)"
/><q-btn
v-if="row.bukti_url"
outline dense no-caps :class="(row.status === 'Belum Bayar' || row.status === 'Ditolak') ? '' : 'col'"
color="indigo-8" icon="image" label="Lihat Bukti"
@click="openProofPreview(row)"
/><q-btn
v-if="canDeleteProof(row)"
outline dense no-caps size="sm"
color="negative" icon="delete_forever" label="Hapus Bukti"
:loading="deletingProofId === row.id"
@click="confirmDeleteProof(row)"
/><q-btn
v-if="canManage && waFeatureEnabled && (row.status === 'Belum Bayar' || row.status === 'Ditolak')"
outline dense size="sm" color="green-7" icon="chat"
:loading="sendingSingleId === row.id"
@click="sendSingleWa(row)"
/><q-btn
v-if="canManage && (row.status === 'Belum Bayar' || row.status === 'Ditolak') && row.no_hp"
flat dense round size="sm" color="green-9" icon="open_in_new"
type="a" :href="buildWaMeLink(row)" target="_blank"
/><q-btn
v-if="isSuperadmin && row.status !== 'Lunas'"
outline dense size="sm" color="negative" icon="delete_outline"
@click="openDeleteDialog([row])"
><q-tooltip>Hapus tagihan salah (Superadmin)</q-tooltip></q-btn></div></div><div v-if="filteredRows.length > mobileLimit" class="text-center q-pt-sm"><q-btn
outline no-caps color="teal-8" size="sm"
:label="'Tampilkan lebih banyak (' + (filteredRows.length - mobileLimit) + ' lagi)'"
@click="mobileLimit += 20"
/></div></div></div><q-table v-else flat bordered wrap-cells :rows="filteredRows" :columns="tableColumns" row-key="id" :loading="loading" :pagination="{ rowsPerPage: 15 }"><template #body-cell-select="props"><q-td :props="props" class="text-center"><q-checkbox
v-if="props.row.status !== 'Lunas'"
v-model="selectedDeleteIds"
:val="props.row.id"
dense
color="negative"
/><q-icon v-else name="lock" size="16px" color="grey-4"><q-tooltip>Tagihan Lunas tidak dapat dihapus langsung (revisi dulu di Verifikasi Bayar IPL)</q-tooltip></q-icon></q-td></template><template #body-cell-periode="props"><q-td :props="props"><span class="text-weight-medium">{{ formatPeriodeID(props.row.periode) }}</span><q-badge v-if="props.row.batch_id" color="deep-purple-7" class="q-ml-xs" style="font-size:10px">Rapel</q-badge></q-td></template><template #body-cell-no_rumah="props"><q-td :props="props"><q-badge color="teal-8" class="text-weight-bold">{{ props.row.no_rumah }}</q-badge></q-td></template><template #body-cell-total="props"><q-td :props="props" class="mono-num text-weight-bold">{{ formatRupiah(props.row.total) }}</q-td></template><template #body-cell-status="props"><q-td :props="props"><q-badge :color="statusColor(props.row.status)">{{ props.row.status }}</q-badge><div
v-if="props.row.catatan_bendahara && props.row.status !== 'Lunas'"
class="text-caption q-mt-xs q-pa-xs rounded-borders text-left"
:class="props.row.status === 'Ditolak' ? 'bg-red-1 text-negative' : 'bg-amber-1 text-amber-10'"
style="max-width: 260px; white-space: normal;"
><q-icon name="comment" size="13px" class="q-mr-xs" /><strong>Catatan Bendahara:</strong> {{ props.row.catatan_bendahara }}
</div></q-td></template><template #body-cell-actions="props"><q-td :props="props" class="q-gutter-xs no-wrap-cell"><q-btn
v-if="props.row.status === 'Belum Bayar' || props.row.status === 'Ditolak'"
unelevated dense size="sm" color="teal-8" icon="upload_file"
:label="props.row.status === 'Ditolak' ? 'Upload Ulang' : 'Upload Bukti'"
@click="openUploadDialog(props.row)"
/><q-btn
v-if="canManage && waFeatureEnabled && (props.row.status === 'Belum Bayar' || props.row.status === 'Ditolak')"
outline dense size="sm" color="green-7" icon="chat"
:loading="sendingSingleId === props.row.id"
@click="sendSingleWa(props.row)"
><q-tooltip>Kirim pengingat lewat WhatsApp API ({{ props.row.no_hp || 'No. HP kosong' }})</q-tooltip></q-btn><q-btn
v-if="canManage && (props.row.status === 'Belum Bayar' || props.row.status === 'Ditolak') && props.row.no_hp"
flat dense round size="sm" color="green-9" icon="open_in_new"
type="a"
:href="buildWaMeLink(props.row)"
target="_blank"
><q-tooltip>Buka WhatsApp Web (wa.me) manual</q-tooltip></q-btn><q-btn
v-if="props.row.bukti_url"
outline dense size="sm" color="indigo-8" icon="image" label="Bukti"
@click="openProofPreview(props.row)"
/><q-btn
v-if="canDeleteProof(props.row)"
outline dense size="sm" color="negative" icon="delete_forever" label="Hapus Bukti"
:loading="deletingProofId === props.row.id"
@click="confirmDeleteProof(props.row)"
><q-tooltip>Hapus gambar bukti dari aplikasi &amp; Google Drive</q-tooltip></q-btn><q-btn
v-if="isSuperadmin && props.row.status !== 'Lunas'"
outline dense size="sm" color="negative" icon="delete_outline"
@click="openDeleteDialog([props.row])"
><q-tooltip>Hapus tagihan salah (Khusus Superadmin)</q-tooltip></q-btn></q-td></template></q-table></q-card><q-dialog v-model="genDialog" persistent><q-card style="width: 440px; max-width: 95vw;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold">Generate Tagihan IPL Bulanan</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section><div class="text-body2 text-grey-7 q-mb-md">
Sistem akan otomatis membuat tagihan IPL untuk seluruh Kartu Keluarga berstatus <strong>Aktif</strong> (non-kosong) yang belum memiliki tagihan pada bulan terpilih.
</div><q-form @submit.prevent="submitGenerate" class="q-gutter-sm"><siwarga-month-picker
v-model="genForm.periode"
label="Periode Tagihan *"
:allow-all="false"
/><q-input
:model-value="formatRibuan(genForm.nominal_default, true)"
@update:model-value="v => genForm.nominal_default = parseRibuan(v)"
@input="e => syncRibuanDom(e, true)"
inputmode="numeric"
prefix="Rp"
placeholder="150.000"
class="mono-num"
outlined dense
label="Nominal Default jika KK belum punya tarif (Rp)"
/><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat label="Batal" v-close-popup /><q-btn type="submit" unelevated color="teal-8" label="Buat Tagihan" :loading="saving" /></div></q-form></q-card-section></q-card></q-dialog><q-dialog v-model="rapelDialog" persistent :maximized="$q.screen.lt.sm"><q-card
:style="$q.screen.lt.sm ? 'height: 100dvh; max-height: 100dvh;' : 'width: 600px; max-width: 96vw; max-height: 90dvh;'"
class="column no-wrap"
><q-card-section class="bg-deep-purple-8 text-white row no-wrap items-center justify-between col-auto"><div class="col q-pr-sm" style="min-width: 0;"><div class="text-subtitle1 text-weight-bold">Bayar Rapel / Pelunasan Multi-Bulan IPL</div><div class="text-caption text-purple-1">Bayar IPL beberapa bulan sekaligus mulai bulan berjalan ke depan dengan 1 bukti transfer</div></div><div class="col-auto"><q-btn flat round dense icon="close" v-close-popup /></div></q-card-section><q-card-section class="col scroll"><q-form id="rapelIplForm" @submit.prevent="submitRapel" class="q-gutter-sm"><q-select
v-if="canManage"
v-model="rapelForm.kk_id"
:options="filteredKkOptions"
option-value="value"
option-label="label"
emit-value
map-options
use-input
input-debounce="0"
@filter="filterKkSelect"
@update:model-value="onSelectRapelKk"
outlined dense
:loading="loadingKk"
label="Pilih Rumah / Kepala Keluarga *"
:rules="[v=>!!v||'Pilih rumah warga terlebih dahulu']"
><template #prepend><q-icon name="home" color="deep-purple-7" /></template></q-select><div v-else class="q-pa-sm rounded-borders row items-center justify-between" style="background:#f5f3ff; border: 1px solid #ddd6fe;"><div><div class="text-caption text-deep-purple-9 text-weight-bold">Rumah Anda</div><div class="text-body2 text-weight-bold text-grey-9">{{ user.no_rumah }} — {{ user.nama }}</div></div><q-badge color="deep-purple-7" class="q-pa-xs">{{ formatRupiah(rapelForm.nominal_per_bulan) }} / bln</q-badge></div><div class="q-mt-xs"><q-btn-toggle
v-model="rapelForm.mode"
spread
no-caps
unelevated
dense
toggle-color="deep-purple-7"
color="grey-2"
text-color="grey-8"
:options="[
{ label: 'Rentang Berurutan (s/d)', value: 'range', icon: 'date_range' },
{ label: 'Pilih Bulan Bebas (Lompat)', value: 'custom', icon: 'checklist' }
]"
/></div><template v-if="rapelForm.mode === 'range'"><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><siwarga-month-picker
v-model="rapelForm.periode_mulai"
label="Dari Bulan *"
:allow-all="false"
:show-nav="false"
:min-periode="currentYm"
/></div><div class="col-12 col-sm-6"><siwarga-month-picker
v-model="rapelForm.periode_selesai"
label="Sampai Bulan *"
:allow-all="false"
:show-nav="false"
:min-periode="rapelForm.periode_mulai && rapelForm.periode_mulai >= currentYm ? rapelForm.periode_mulai : currentYm"
/></div></div><div class="row items-center q-gutter-xs"><span class="text-caption text-grey-7 q-mr-xs">Pintasan cepat:</span><q-btn
outline dense no-caps size="sm" color="teal-8" icon="today"
:label="'s/d Bulan Berjalan (' + formatPeriodeID(currentYm) + ')'"
@click="setRapelEndCurrent"
/><q-btn
outline dense no-caps size="sm" color="deep-purple-7" icon="event_available"
:label="'s/d Akhir Tahun (12-' + currentYear + ')'"
@click="setRapelEndYear"
/></div></template><template v-else><q-select
v-model="rapelForm.custom_periods"
:options="filteredRapelPeriodeOptions"
option-value="value"
option-label="label"
emit-value
map-options
multiple
use-chips
use-input
input-debounce="0"
@filter="filterRapelPeriodeSelect"
outlined dense
label="Pilih Bulan yang Dibayar (mulai bulan berjalan ke depan) *"
hint="Hanya bulan berjalan dan bulan seterusnya yang dapat dipilih (tidak boleh mundur)"
><template #prepend><q-icon name="checklist" color="deep-purple-7" /></template></q-select><div class="row items-center q-gutter-xs"><span class="text-caption text-grey-7 q-mr-xs">Pintasan cepat:</span><q-btn
outline dense no-caps size="sm" color="teal-8" icon="playlist_add"
label="+ Tambah Semua Tunggakan"
@click="addAllUnpaidToCustom"
/><q-btn
v-if="rapelForm.custom_periods.length"
flat dense no-caps size="sm" color="negative" icon="clear_all"
label="Kosongkan"
@click="rapelForm.custom_periods = []"
/></div></template><q-input
v-if="canManage"
:model-value="formatRibuan(rapelForm.nominal_per_bulan, true)"
@update:model-value="v => rapelForm.nominal_per_bulan = parseRibuan(v)"
@input="e => syncRibuanDom(e, true)"
inputmode="numeric"
prefix="Rp"
placeholder="150.000"
class="mono-num"
outlined dense
label="Tarif IPL per Bulan (Rp)"
hint="Otomatis mengikuti tarif rumah (bisa disesuaikan jika perlu)"
/><div class="q-pa-md rounded-borders" style="background:var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-border, #99f6e4);"><div v-if="rapelPreview.invalid" class="text-negative text-caption text-weight-bold"><q-icon name="error_outline" class="q-mr-xs" />
{{ rapelPreview.errorMsg || (rapelForm.mode === 'custom' ? 'Silakan pilih minimal 1 bulan yang akan dibayar.' : 'Periode "Dari Bulan" tidak boleh melebihi "Sampai Bulan".') }}
</div><template v-else><div class="row items-center justify-between q-mb-xs"><div class="text-body2 text-teal-10 text-weight-bold">
Total Pelunasan ({{ rapelPreview.payable.length }} Bulan):
</div><div class="text-h6 text-weight-bolder text-teal-9 mono-num">
{{ formatRupiah(rapelPreview.grandTotal) }}
</div></div><div v-if="rapelPreview.payable.length" class="text-caption text-teal-9 q-mb-xs">
Ringkasan: <strong>{{ formatPeriodsSummary(rapelPreview.payable, false) }}</strong></div><div v-if="rapelPreview.skippedLunas.length" class="text-caption text-positive q-mb-xs"><q-icon name="check_circle" size="14px" class="q-mr-xs" />
{{ rapelPreview.skippedLunas.length }} bulan sudah Lunas otomatis dilewati agar tidak dobel bayar.
</div><div v-if="!rapelPreview.payable.length" class="text-caption text-amber-10 text-weight-bold">
Semua bulan pada rentang ini sudah berstatus Lunas.
</div><div v-else class="row q-gutter-xs q-mt-xs" style="max-height: 92px; overflow-y: auto;"><q-badge
v-for="m in rapelPreview.months"
:key="m.ym"
:color="m.isLunas ? 'positive' : 'deep-purple-7'"
:outline="m.isLunas"
class="q-pa-xs"
>
{{ formatPeriodeID(m.ym) }}{{ m.isLunas ? ' ✓' : '' }}
</q-badge></div></template></div><q-select
v-model="rapelForm.metode_bayar"
:options="['Transfer Bank', 'QRIS', 'Tunai']"
outlined dense label="Metode Pembayaran"
/><template v-if="rapelForm.metode_bayar === 'Transfer Bank' && bankSelectOptions.length"><q-select
v-model="rapelForm.rekening_tujuan"
:options="bankSelectOptions"
option-value="value"
option-label="label"
emit-value
map-options
outlined dense
label="Transfer ke Bank / Rekening Tujuan *"
:rules="[v=>!!v||'Pilih bank tujuan transfer']"
><template #prepend><q-icon name="account_balance" color="teal-8" /></template></q-select><div
v-if="selectedRapelBank"
class="q-pa-sm rounded-borders row items-center justify-between"
style="background: var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-border, #99f6e4);"
><div class="text-caption"><div class="text-teal-9 text-weight-bold">{{ selectedRapelBank.bank }} · <span class="mono-num">{{ selectedRapelBank.norek }}</span></div><div class="text-grey-7">a.n. {{ selectedRapelBank.atas_nama || '-' }}</div></div><q-btn flat dense size="sm" color="teal-9" icon="content_copy" label="Salin" @click="copyRekening(selectedRapelBank.norek, selectedRapelBank.bank)" /></div></template><div class="q-gutter-xs"><div class="row q-col-gutter-xs"><div class="col-6"><q-btn
unelevated no-caps color="deep-purple-7" icon="photo_camera"
label="Foto Bukti (Kamera)"
class="full-width"
:loading="compressingRapel"
@click="triggerRapelCamera"
/><input ref="rapelCameraInput" type="file" accept="image/*" capture="environment" style="display:none;" @change="onRapelCameraPicked" /></div><div class="col-6"><q-btn
outline no-caps color="deep-purple-7" icon="photo_library"
label="Galeri / File PDF"
class="full-width"
:loading="compressingRapel"
@click="triggerRapelGallery"
/></div></div><q-file
ref="rapelFilePicker"
v-model="rapelFile"
outlined dense clearable
accept=".jpg,.jpeg,.png,.webp,.pdf"
label="File bukti terpilih (Foto otomatis dikompres < 1 MB)"
@update:model-value="onPickRapelFile"
><template #prepend><q-icon name="cloud_upload" color="deep-purple-7" /></template></q-file><div v-if="rapelSizeInfo" class="q-pa-xs q-px-sm rounded-borders bg-teal-1 text-teal-10 text-caption row items-center no-wrap q-gutter-xs"><q-icon name="compress" size="16px" color="teal-8" /><span>{{ rapelSizeInfo }}</span></div></div><div
v-if="rapelPreviewDataUrl || rapelPreviewPdfUrl"
class="q-pa-sm rounded-borders q-my-xs"
style="background: #f5f3ff; border: 1.5px solid #7c3aed;"
><div class="row items-center justify-between q-mb-sm q-col-gutter-xs"><div class="col-12 col-sm row items-center no-wrap q-gutter-xs ellipsis"><q-icon :name="rapelPreviewPdfUrl ? 'picture_as_pdf' : 'image'" color="deep-purple-7" size="20px" /><span class="text-caption text-weight-bold text-deep-purple-10 ellipsis">Pratinjau Bukti: {{ rapelFileName }}</span></div><div class="col-12 col-sm-auto row items-center no-wrap q-gutter-xs"><q-btn v-if="rapelPreviewDataUrl" outline no-caps size="sm" color="deep-purple-8" icon="zoom_in" label="Perbesar" class="q-px-sm bg-white" @click="openLocalZoom(rapelPreviewDataUrl, rapelFileName)" /><q-btn v-if="rapelPreviewPdfUrl" outline no-caps size="sm" color="deep-purple-8" icon="open_in_new" label="Buka PDF" class="q-px-sm bg-white" type="a" :href="rapelPreviewPdfUrl" target="_blank" /><q-btn outline no-caps size="sm" color="negative" icon="delete" label="Hapus" class="q-px-sm bg-white" @click="clearRapelFile" /></div></div><div v-if="rapelPreviewDataUrl" class="text-center"><img
:src="rapelPreviewDataUrl"
class="proof-thumb"
style="max-height: 230px; cursor: zoom-in; border-radius: 8px; border: 1px solid #ddd6fe;"
alt="Pratinjau bukti rapel"
@click="openLocalZoom(rapelPreviewDataUrl, rapelFileName)"
/><div class="text-caption text-grey-7 q-mt-xs" style="font-size: 11px;">Pastikan foto jelas &amp; sesuai nominal transfer. Klik gambar untuk memperbesar.</div></div><div v-else-if="rapelPreviewPdfUrl"><iframe :src="rapelPreviewPdfUrl" style="width: 100%; height: 220px; border: 1px solid #ddd6fe; border-radius: 8px; background: #fff;"></iframe><div class="text-caption text-grey-7 text-center q-mt-xs" style="font-size: 11px;">File PDF terpilih. Jika pratinjau tidak tampil di HP, klik tombol <strong>Buka PDF</strong> di kanan atas.</div></div></div><q-input
v-model="rapelForm.catatan_warga"
outlined dense
label="Catatan Transfer"
placeholder="Contoh: IPL C7 Maret sd Des 2026"
/><q-checkbox
v-if="canManage"
v-model="rapelForm.langsung_lunas"
color="positive"
label="Langsung tandai semua bulan Lunas & catat 1 transaksi Kas Masuk di Buku Kas"
class="text-body2 text-weight-medium text-teal-10"
/></q-form></q-card-section><q-card-actions
align="right"
class="col-auto bg-white q-px-md q-py-sm q-gutter-sm"
style="border-top: 1px solid #e2e8f0; padding-bottom: max(12px, env(safe-area-inset-bottom));"
><q-btn flat no-caps color="grey-8" label="Batal" v-close-popup /><q-btn
type="submit"
form="rapelIplForm"
unelevated
no-caps
color="deep-purple-7"
icon="send"
class="text-weight-bold q-px-md"
:disable="rapelPreview.invalid || !rapelPreview.payable.length"
:label="rapelForm.langsung_lunas && canManage ? ('Simpan Lunas (' + rapelPreview.payable.length + ' Bln)') : ('Kirim Rapel (' + rapelPreview.payable.length + ' Bln)')"
:loading="saving"
/></q-card-actions></q-card></q-dialog><q-dialog v-model="uploadDialog" persistent :maximized="$q.screen.lt.sm"><q-card
:style="$q.screen.lt.sm ? 'height: 100dvh; max-height: 100dvh;' : 'width: 540px; max-width: 95vw; max-height: 90dvh;'"
class="column no-wrap"
><q-card-section class="bg-teal-8 text-white row items-center justify-between col-auto"><div><div class="text-subtitle1 text-weight-bold">Upload Bukti Pembayaran IPL</div><div class="text-caption text-teal-1">Rumah {{ selectedBill.no_rumah }} · Periode {{ formatPeriodeID(selectedBill.periode) }}</div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="col scroll"><div class="q-pa-sm bg-teal-1 rounded-borders q-mb-md row items-center justify-between"><div class="text-body2 text-teal-10">Total Tagihan IPL:</div><div class="text-h6 text-weight-bolder text-teal-9 mono-num">{{ formatRupiah(selectedBill.total) }}</div></div><q-banner
v-if="selectedBill.catatan_bendahara"
dense rounded
:class="selectedBill.status === 'Ditolak' ? 'bg-red-1 text-negative' : 'bg-amber-1 text-amber-10'"
class="q-mb-md"
style="border: 1px solid #fcd34d;"
><template #avatar><q-icon name="comment" :color="selectedBill.status === 'Ditolak' ? 'negative' : 'amber-9'" /></template><div class="text-caption text-weight-bold">Komentar / Catatan Bendahara:</div><div class="text-body2">{{ selectedBill.catatan_bendahara }}</div></q-banner><q-form id="uploadIplForm" @submit.prevent="submitUpload" class="q-gutter-sm"><q-select
v-model="uploadForm.metode_bayar"
:options="['Transfer Bank', 'QRIS', 'Tunai']"
outlined dense label="Metode Pembayaran"
/><template v-if="uploadForm.metode_bayar === 'Transfer Bank' && bankSelectOptions.length"><q-select
v-model="uploadForm.rekening_tujuan"
:options="bankSelectOptions"
option-value="value"
option-label="label"
emit-value
map-options
outlined dense
label="Transfer ke Bank / Rekening Tujuan *"
:rules="[v=>!!v||'Pilih bank tujuan transfer']"
><template #prepend><q-icon name="account_balance" color="teal-8" /></template></q-select><div
v-if="selectedUploadBank"
class="q-pa-xs q-px-sm rounded-borders row items-center justify-between"
style="background: var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-border, #99f6e4);"
><div><div class="text-caption text-teal-10 text-weight-bold mono-num">
{{ selectedUploadBank.bank }} · {{ selectedUploadBank.norek }}
</div><div class="text-caption text-grey-7" style="font-size:11px;">a.n. {{ selectedUploadBank.atas_nama || '-' }}</div></div><q-btn flat dense size="sm" color="teal-9" icon="content_copy" label="Salin" @click="copyRekening(selectedUploadBank.norek, selectedUploadBank.bank)" /></div></template><div class="q-gutter-xs"><div class="row q-col-gutter-xs"><div class="col-6"><q-btn
unelevated no-caps color="teal-8" icon="photo_camera"
label="Foto Bukti (Kamera)"
class="full-width"
:loading="compressingUpload"
@click="triggerUploadCamera"
/><input ref="uploadCameraInput" type="file" accept="image/*" capture="environment" style="display:none;" @change="onUploadCameraPicked" /></div><div class="col-6"><q-btn
outline no-caps color="indigo-8" icon="photo_library"
label="Galeri / File PDF"
class="full-width"
:loading="compressingUpload"
@click="triggerUploadGallery"
/></div></div><q-file
ref="uploadFilePicker"
v-model="uploadFile"
outlined dense clearable
accept=".jpg,.jpeg,.png,.webp,.pdf"
label="File bukti terpilih (Foto otomatis dikompres < 1 MB)"
@update:model-value="onPickFile"
><template #prepend><q-icon name="cloud_upload" color="teal-8" /></template></q-file><div v-if="uploadSizeInfo" class="q-pa-xs q-px-sm rounded-borders bg-teal-1 text-teal-10 text-caption row items-center no-wrap q-gutter-xs"><q-icon name="compress" size="16px" color="teal-8" /><span>{{ uploadSizeInfo }}</span></div></div><div
v-if="uploadPreviewDataUrl || uploadPreviewPdfUrl"
class="q-pa-sm rounded-borders q-my-sm"
style="background: var(--siwarga-primary-soft, #f0fdfa); border: 1.5px solid var(--siwarga-primary, #0f766e);"
><div class="row items-center justify-between q-mb-sm q-col-gutter-xs"><div class="col-12 col-sm row items-center no-wrap q-gutter-xs ellipsis"><q-icon :name="uploadPreviewPdfUrl ? 'picture_as_pdf' : 'image'" color="teal-8" size="20px" /><span class="text-caption text-weight-bold text-teal-10 ellipsis">Pratinjau Bukti: {{ uploadFileName }}</span></div><div class="col-12 col-sm-auto row items-center no-wrap q-gutter-xs"><q-btn v-if="uploadPreviewDataUrl" outline no-caps size="sm" color="teal-9" icon="zoom_in" label="Perbesar" class="q-px-sm bg-white" @click="openLocalZoom(uploadPreviewDataUrl, uploadFileName)" /><q-btn v-if="uploadPreviewPdfUrl" outline no-caps size="sm" color="teal-9" icon="open_in_new" label="Buka PDF" class="q-px-sm bg-white" type="a" :href="uploadPreviewPdfUrl" target="_blank" /><q-btn outline no-caps size="sm" color="negative" icon="delete" label="Hapus" class="q-px-sm bg-white" @click="clearUploadFile" /></div></div><div v-if="uploadPreviewDataUrl" class="text-center"><img
:src="uploadPreviewDataUrl"
class="proof-thumb"
style="max-height: 240px; cursor: zoom-in; border-radius: 8px; border: 1px solid var(--siwarga-primary-border, #99f6e4);"
alt="Preview bukti bayar"
@click="openLocalZoom(uploadPreviewDataUrl, uploadFileName)"
/><div class="text-caption text-grey-7 q-mt-xs" style="font-size: 11px;">Pastikan bukti bayar terlihat jelas &amp; benar. Klik gambar untuk memperbesar.</div></div><div v-else-if="uploadPreviewPdfUrl"><iframe :src="uploadPreviewPdfUrl" style="width: 100%; height: 230px; border: 1px solid var(--siwarga-primary-border, #99f6e4); border-radius: 8px; background: #fff;"></iframe><div class="text-caption text-grey-7 text-center q-mt-xs" style="font-size: 11px;">File PDF terpilih. Jika pratinjau tidak tampil di HP, klik tombol <strong>Buka PDF</strong> di kanan atas.</div></div></div><q-input
v-model="uploadForm.catatan_warga"
outlined dense
label="Catatan (Nama Pengirim / Bank / Tanggal Transfer)"
placeholder="Contoh: Transfer via m-BCA an Ahmad Fauzi"
/></q-form></q-card-section><q-card-actions
align="right"
class="col-auto bg-white q-px-md q-py-sm q-gutter-sm"
style="border-top: 1px solid #e2e8f0; padding-bottom: max(12px, env(safe-area-inset-bottom));"
><q-btn flat no-caps color="grey-8" label="Batal" v-close-popup /><q-btn
type="submit"
form="uploadIplForm"
unelevated
no-caps
color="teal-8"
icon="send"
label="Kirim untuk Verifikasi"
class="text-weight-bold q-px-md"
:loading="saving"
/></q-card-actions></q-card></q-dialog><q-dialog v-model="confirmSubmitDialog" persistent><q-card style="width: 470px; max-width: 95vw; max-height: 88dvh; border-radius: 14px;" class="column no-wrap"><q-card-section class="bg-amber-9 text-white row items-center no-wrap q-py-sm col-auto"><q-icon name="help_outline" size="26px" class="q-mr-sm" /><div><div class="text-subtitle1 text-weight-bold">Konfirmasi Kirim Bukti Pembayaran</div><div class="text-caption text-amber-1">Mohon periksa kembali sebelum dikirim</div></div></q-card-section><q-card-section class="q-pt-md col scroll"><div class="text-body2 text-weight-bold text-grey-9 q-mb-sm">
Apakah Anda yakin data dan file bukti pembayaran yang akan dikirim sudah benar?
</div><div class="q-pa-sm rounded-borders bg-grey-1 text-caption q-gutter-xs" style="border: 1px solid #e2e8f0;"><div class="row justify-between"><span class="text-grey-7">Rumah / Pemilik</span><strong class="text-grey-9">{{ confirmSummary.rumah }}</strong></div><div class="row justify-between"><span class="text-grey-7">Periode IPL</span><strong class="text-grey-9">{{ confirmSummary.periode }}</strong></div><div class="row justify-between"><span class="text-grey-7">Total Nominal</span><strong class="text-teal-9 mono-num">{{ confirmSummary.total }}</strong></div><div class="row justify-between"><span class="text-grey-7">Metode Bayar</span><strong class="text-grey-9">{{ confirmSummary.metode }}</strong></div><div v-if="confirmSummary.rekening" class="row justify-between"><span class="text-grey-7">Rekening Tujuan</span><strong class="text-grey-9 text-right" style="max-width: 62%;">{{ confirmSummary.rekening }}</strong></div><div v-if="confirmSummary.catatan" class="row justify-between"><span class="text-grey-7">Catatan</span><span class="text-grey-9 text-right" style="max-width: 62%;">{{ confirmSummary.catatan }}</span></div><div class="row justify-between"><span class="text-grey-7">File Bukti</span><strong class="text-indigo-9 text-right ellipsis" style="max-width: 65%;">{{ confirmSummary.fileName }}</strong></div></div><div v-if="confirmSummary.previewImg" class="text-center q-mt-sm"><img
:src="confirmSummary.previewImg"
style="max-height: 170px; max-width: 100%; border-radius: 8px; border: 1.5px solid var(--siwarga-primary, #0f766e); object-fit: contain; cursor: zoom-in;"
alt="Konfirmasi bukti bayar"
@click="openLocalZoom(confirmSummary.previewImg, confirmSummary.fileName)"
/></div></q-card-section><q-card-actions
align="right"
class="col-auto bg-white q-px-md q-py-sm q-gutter-xs"
style="border-top: 1px solid #e2e8f0; padding-bottom: max(12px, env(safe-area-inset-bottom));"
><q-btn flat no-caps color="grey-8" label="Cek Ulang" :disable="saving" v-close-popup /><q-btn unelevated no-caps color="teal-8" icon="check_circle" label="Ya, Sudah Benar — Kirim" :loading="saving" @click="proceedConfirmedSubmit" /></q-card-actions></q-card></q-dialog><q-dialog v-model="localZoomDialog" :maximized="$q.screen.lt.sm"><q-card style="width: 780px; max-width: 96vw; background: #0f172a;"><q-card-section class="row items-center justify-between bg-teal-9 text-white q-py-sm"><div class="text-subtitle2 text-weight-bold ellipsis">Pratinjau Penuh — {{ localZoomTitle }}</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="flex flex-center q-pa-md" style="min-height: 60vh; max-height: 82vh; overflow: auto;"><img v-if="localZoomSrc" :src="localZoomSrc" style="max-width: 100%; max-height: 76vh; object-fit: contain; border-radius: 6px;" alt="Perbesar bukti" /></q-card-section></q-card></q-dialog><q-dialog v-model="proofDialog" :maximized="$q.screen.lt.sm"><q-card style="width: 860px; max-width: 96vw;"><q-card-section class="row items-center justify-between no-wrap bg-teal-9 text-white q-py-sm"><div class="ellipsis q-pr-sm"><div class="text-subtitle1 text-weight-bold ellipsis">Bukti Bayar — Rumah {{ proofItem.no_rumah }} ({{ formatPeriodeID(proofItem.periode) }})</div><div class="text-caption text-teal-2 ellipsis">
{{ proofItem.kepala_keluarga || '-' }} · {{ formatRupiah(proofItem.total || proofItem.nominal) }}
</div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><div class="bg-grey-2 q-px-md q-py-xs row items-center justify-between q-gutter-xs" style="border-bottom: 1px solid #e2e8f0;"><div class="row items-center q-gutter-xs" v-if="!proofItem._loading && !proofItem._error && proofItem._resolvedUrl && !proofItem._isPdf"><q-btn outline dense size="sm" color="grey-8" icon="zoom_out" @click="zoomProof(-0.25)" :disable="proofZoom <= 0.5"><q-tooltip>Perkecil</q-tooltip></q-btn><q-btn flat dense size="sm" color="teal-9" :label="Math.round(proofZoom * 100) + '%'" @click="resetProofView"><q-tooltip>Reset ukuran 100%</q-tooltip></q-btn><q-btn outline dense size="sm" color="grey-8" icon="zoom_in" @click="zoomProof(0.25)" :disable="proofZoom >= 3"><q-tooltip>Perbesar</q-tooltip></q-btn><q-btn outline dense size="sm" color="grey-8" icon="rotate_right" label="Putar" @click="rotateProof" /><span class="text-caption text-grey-6 gt-xs q-ml-xs">(Klik gambar untuk zoom cepat)</span></div><div v-else class="text-caption text-grey-7">
{{ proofItem._loading ? 'Memuat dokumen terenkripsi...' : (proofItem._isPdf ? 'Pratinjau Dokumen PDF' : 'Pratinjau Bukti Pembayaran') }}
</div><div class="row items-center q-gutter-xs"><q-btn
v-if="canDeleteProof(proofItem)"
outline dense no-caps size="sm"
color="negative" icon="delete_forever" label="Hapus Bukti & Drive"
class="q-px-sm"
:loading="deletingProofId === proofItem.id"
@click="confirmDeleteProof(proofItem, true)"
/><q-btn
v-if="proofItem._resolvedUrl"
outline dense no-caps size="sm"
color="teal-9"
icon="download"
label="Unduh"
type="a"
:href="proofItem._resolvedUrl"
:download="proofItem._fileName || ('Bukti_IPL_' + (proofItem.no_rumah || 'warga') + (proofItem._isPdf ? '.pdf' : '.jpg'))"
/><q-btn
v-if="proofItem.bukti_id || proofItem.bukti_url"
outline dense no-caps size="sm"
color="indigo-8"
icon="open_in_new"
label="Buka Tab Baru"
@click="openProofInNewTab(proofItem)"
/></div></div><q-card-section
class="q-pa-md text-center"
style="background: #1e293b; min-height: 360px; max-height: 72vh; overflow: auto;"
><div v-if="proofItem._loading" class="column items-center justify-center text-white q-py-xl" style="min-height: 300px;"><q-spinner-dots color="teal-3" size="46px" /><div class="text-body2 q-mt-md text-teal-1">Memuat bukti pembayaran secara aman...</div><div class="text-caption text-grey-4 q-mt-xs">Mengambil file dari Google Drive Private melalui server</div></div><div v-else-if="proofItem._error" class="column items-center justify-center text-white q-py-xl" style="min-height: 300px;"><q-icon name="error_outline" color="amber-4" size="48px" /><div class="text-subtitle2 q-mt-sm text-amber-2">Gagal Memuat Pratinjau Dokumen</div><div class="text-caption text-grey-3 q-mt-xs q-mb-md" style="max-width: 440px;">{{ proofItem._error }}</div><q-btn unelevated dense no-caps color="teal-7" icon="refresh" label="Coba Muat Ulang" @click="openProofPreview(proofItem)" /></div><iframe
v-else-if="proofItem._resolvedUrl && proofItem._isPdf"
:src="proofItem._resolvedUrl"
style="width: 100%; height: 66vh; border: none; border-radius: 8px; background: #fff;"
/><img
v-else-if="proofItem._resolvedUrl"
:src="proofItem._resolvedUrl"
alt="Bukti pembayaran"
@click="toggleProofZoom"
:style="proofZoom > 1
? { height: Math.round(68 * proofZoom) + 'vh', width: 'auto', maxWidth: 'none', borderRadius: '8px', background: '#fff', cursor: 'zoom-out', transform: proofRotate ? ('rotate(' + proofRotate + 'deg)') : 'none', transition: 'all 0.2s ease' }
: { maxWidth: '100%', maxHeight: '66vh', objectFit: 'contain', borderRadius: '8px', background: '#fff', cursor: 'zoom-in', transform: 'scale(' + proofZoom + ') rotate(' + proofRotate + 'deg)', transition: 'all 0.2s ease' }"
/></q-card-section><q-card-actions class="bg-white q-px-md q-py-sm justify-between" style="border-top: 1px solid #e2e8f0;"><div class="text-caption text-grey-7 col q-pr-sm" style="word-break: break-word;">
Metode: <strong>{{ proofItem.metode_bayar || '-' }}</strong><span v-if="proofItem.rekening_tujuan"> · Tujuan: <strong class="text-teal-9 mono-num">{{ proofItem.rekening_tujuan }}</strong></span>
· Diunggah: {{ formatDateID(proofItem.tanggal_upload) }} · {{ proofItem.catatan_warga || '-' }}
</div><q-btn flat dense color="grey-8" label="Tutup" v-close-popup /></q-card-actions></q-card></q-dialog><q-dialog v-model="waBulkDialog" persistent><q-card style="width: 660px; max-width: 96vw;"><q-card-section class="bg-green-7 text-white row items-center justify-between"><div><div class="text-subtitle1 text-weight-bold">Kirim Pengingat WhatsApp API (Massal)</div><div class="text-caption text-green-1">Pilih rumah tangga belum bayar IPL yang ingin dikirimi pesan pengingat</div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="q-gutter-md"><div class="row items-center justify-between"><div class="text-subtitle2 text-weight-bold">Daftar Penerima ({{ selectedWaIds.length }}/{{ unpaidRows.length }} dipilih)</div><div class="q-gutter-xs"><q-btn flat dense size="sm" color="teal-8" label="Pilih Semua" @click="selectAllWa(true)" /><q-btn flat dense size="sm" color="grey-7" label="Kosongkan" @click="selectAllWa(false)" /></div></div><q-list bordered separator class="rounded-borders" style="max-height: 220px; overflow-y: auto;"><q-item v-for="b in unpaidRows" :key="b.id" dense tag="label" v-ripple><q-item-section side><q-checkbox v-model="selectedWaIds" :val="b.id" color="green-7" :disable="!b.no_hp" /></q-item-section><q-item-section><q-item-label class="text-weight-bold">
Rumah {{ b.no_rumah }} — {{ b.kepala_keluarga }}
<q-badge color="blue-grey-6" class="q-ml-xs">{{ formatPeriodeID(b.periode) }}</q-badge></q-item-label><q-item-label caption>
WA: <span :class="b.no_hp ? 'text-green-9 text-weight-medium' : 'text-negative'">{{ b.no_hp || 'Nomor HP belum diisi di Data KK' }}</span>
· Tagihan: {{ formatRupiah(b.total) }}
</q-item-label></q-item-section><q-item-section side><q-badge :color="statusColor(b.status)">{{ b.status }}</q-badge></q-item-section></q-item></q-list><div><div class="text-caption text-weight-bold text-grey-8 q-mb-xs">Pratinjau / Edit Template Pesan (Opsional):</div><q-input v-model="waBulkTemplate" type="textarea" rows="4" outlined dense /><div class="text-caption text-grey-6 q-mt-xs">
Variabel otomatis: <code>{nama}</code>, <code>{no_rumah}</code>, <code>{periode}</code>, <code>{nominal}</code>, <code>{jatuh_tempo}</code>, <code>{bank_info}</code></div></div><div v-if="waBulkResult" class="q-pa-sm rounded-borders bg-green-1 text-green-10"><div class="text-weight-bold">{{ waBulkResult.message }}</div><div v-for="(d, i) in waBulkResult.details" :key="i" class="text-caption">
• Rumah {{ d.no_rumah }} ({{ d.nama }}): <strong>{{ d.status }}</strong></div></div><div class="row justify-end q-gutter-sm"><q-btn flat label="Tutup" v-close-popup /><q-btn
unelevated
color="green-7"
icon="send"
:label="'Kirim ke ' + selectedWaIds.length + ' Warga'"
:disable="!selectedWaIds.length"
:loading="sendingBulkWa"
@click="submitWaBulk"
/></div></q-card-section></q-card></q-dialog><q-dialog v-model="deleteDialog" persistent><q-card style="width: 520px; max-width: 96vw;"><q-card-section class="bg-negative text-white row items-center justify-between"><div class="row items-center q-gutter-sm"><q-icon name="delete_forever" size="24px" /><div><div class="text-subtitle1 text-weight-bold">Hapus Tagihan IPL Permanen</div><div class="text-caption text-red-1">Khusus Superadmin · Data yang dihapus tidak dapat dikembalikan</div></div></div><q-btn flat round dense icon="close" v-close-popup :disable="deletingBills" /></q-card-section><q-card-section class="q-gutter-sm"><div class="text-body2 text-grey-9">
Anda akan menghapus permanen <strong class="text-negative">{{ deleteTargets.length }} tagihan IPL</strong>
dengan total nominal <strong class="mono-num text-negative">{{ formatRupiah(deleteTargetsTotal) }}</strong>:
</div><q-list bordered separator dense class="rounded-borders" style="max-height: 220px; overflow-y: auto;"><q-item v-for="t in deleteTargets" :key="t.id"><q-item-section><q-item-label class="text-weight-bold text-grey-9">
Rumah {{ t.no_rumah }} — {{ t.kepala_keluarga }}
<q-badge color="teal-8" class="q-ml-xs">{{ formatPeriodeID(t.periode) }}</q-badge></q-item-label><q-item-label caption>
Status: <strong>{{ t.status }}</strong> · Nominal: <span class="mono-num">{{ formatRupiah(t.total) }}</span></q-item-label></q-item-section></q-item></q-list><q-banner dense rounded class="bg-amber-1 text-amber-10 text-caption" style="border: 1px solid #fcd34d;"><template #avatar><q-icon name="warning" color="amber-9" /></template>
Pastikan tagihan ini memang salah/duplikat. Tagihan berstatus <strong>Lunas</strong> tidak dapat dihapus langsung sebelum direvisi di menu <em>Verifikasi Bayar IPL</em>.
</q-banner></q-card-section><q-separator /><q-card-actions align="right" class="q-pa-md"><q-btn flat label="Batal" v-close-popup :disable="deletingBills" /><q-btn
unelevated
color="negative"
icon="delete_forever"
:label="'Hapus Permanen (' + deleteTargets.length + ')'"
:loading="deletingBills"
@click="confirmDeleteBills"
/></q-card-actions></q-card></q-dialog><q-dialog v-model="waLogDialog"><q-card style="width: 780px; max-width: 96vw;"><q-card-section class="bg-teal-9 text-white row items-center justify-between"><div class="text-subtitle1 text-weight-bold">Riwayat Pengiriman Pengingat WhatsApp</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section><q-table flat bordered dense :rows="waLogs" :columns="waLogColumns" row-key="id" :loading="loadingLogs" :pagination="{ rowsPerPage: 10 }"><template #body-cell-status="props"><q-td :props="props"><q-badge :color="props.row.status === 'Terkirim' ? 'positive' : 'negative'">{{ props.row.status }}</q-badge></q-td></template></q-table></q-card-section></q-card></q-dialog></div>
`,
setup(props, { emit }) {
const { ref, reactive, computed, watch, onMounted } = Vue;
const $q = Quasar.useQuasar();
const canManage = computed(() => SiwargaAPI.canManageFinance(props.user, props.settings));
const waFeatureEnabled = computed(() => SiwargaAPI.isFeatureEnabled('tab_whatsapp', props.settings));
const isSuperadmin = computed(() => Boolean(props.user && props.user.role === 'superadmin'));
const loading = ref(false);
const saving = ref(false);
const rows = ref([]);
const selectedDeleteIds = ref([]);
const deleteDialog = ref(false);
const deleteTargets = ref([]);
const deletingBills = ref(false);
const filterPeriode = ref(SiwargaAPI.canManageFinance(props.user, props.settings) ? SiwargaAPI.currentPeriode() : '');
const filterStatus = ref('Semua');
const search = ref('');
const mobileLimit = ref(20);
function normYm(v) {
return String(v || '').trim().substring(0, 7);
}
const genDialog = ref(false);
const genForm = reactive({ periode: SiwargaAPI.currentPeriode(), nominal_default: 150000 });
const uploadDialog = ref(false);
const selectedBill = ref({});
const uploadFile = ref(null);
const uploadPreviewDataUrl = ref('');
const uploadPreviewPdfUrl = ref('');
const uploadFileName = ref('');
const uploadPreparedPayload = ref(null);
const uploadSizeInfo = ref('');
const compressingUpload = ref(false);
const uploadCameraInput = ref(null);
const uploadFilePicker = ref(null);
const uploadForm = reactive({ metode_bayar: 'Transfer Bank', rekening_tujuan: '', catatan_warga: '' });
const confirmSubmitDialog = ref(false);
const confirmSubmitMode = ref('single');
const confirmSummary = reactive({
rumah: '', periode: '', total: '', metode: '', rekening: '', catatan: '', fileName: '', previewImg: ''
});
const localZoomDialog = ref(false);
const localZoomSrc = ref('');
const localZoomTitle = ref('');
const currentYm = SiwargaAPI.currentPeriode();
const currentYear = currentYm.split('-')[0];
const rapelDialog = ref(false);
const loadingKk = ref(false);
const myHouseTarif = ref(0);
const kkList = ref([]);
const kkSearchFilter = ref('');
const allHouseBills = ref([]);
const rapelFile = ref(null);
const rapelPreviewDataUrl = ref('');
const rapelPreviewPdfUrl = ref('');
const rapelFileName = ref('');
const rapelPreparedPayload = ref(null);
const rapelSizeInfo = ref('');
const compressingRapel = ref(false);
const rapelCameraInput = ref(null);
const rapelFilePicker = ref(null);
const rapelPeriodeFilter = ref('');
const rapelForm = reactive({
mode: 'range',
kk_id: '',
periode_mulai: currentYm,
periode_selesai: currentYear + '-12',
custom_periods: [],
nominal_per_bulan: 150000,
metode_bayar: 'Transfer Bank',
rekening_tujuan: '',
catatan_warga: '',
langsung_lunas: true
});
const proofDialog = ref(false);
const proofItem = ref({});
const proofZoom = ref(1);
const proofRotate = ref(0);
const sendingSingleId = ref('');
const waBulkDialog = ref(false);
const selectedWaIds = ref([]);
const waBulkTemplate = ref('');
const sendingBulkWa = ref(false);
const waBulkResult = ref(null);
const waLogDialog = ref(false);
const loadingLogs = ref(false);
const waLogs = ref([]);
const exportingExcel = ref(false);
const waLogColumns = [
{ name: 'tanggal', label: 'Waktu', field: 'tanggal', align: 'left', format: val => SiwargaAPI.formatDateTimeID(val) },
{ name: 'no_rumah', label: 'Rumah', field: 'no_rumah', align: 'center' },
{ name: 'nama_warga', label: 'Warga', field: 'nama_warga', align: 'left' },
{ name: 'no_hp', label: 'No. WA', field: 'no_hp', align: 'left' },
{ name: 'provider', label: 'Provider', field: 'provider', align: 'center' },
{ name: 'status', label: 'Status', field: 'status', align: 'center' },
{ name: 'response_msg', label: 'Keterangan', field: 'response_msg', align: 'left' }
];
const periodeFilterOptions = SiwargaAPI.buildPeriodeOptions(true);
const periodeGenerateOptions = SiwargaAPI.buildPeriodeOptions(false);
const periodeRapelOptions = SiwargaAPI.buildPeriodeOptions(false, 0, 24)
.filter(o => o.value >= currentYm)
.sort((a, b) => String(a.value).localeCompare(String(b.value)));
const columns = [
{ name: 'periode', label: 'Periode', field: 'periode', align: 'left', sortable: true, format: val => SiwargaAPI.formatPeriodeID(val) },
{ name: 'no_rumah', label: 'Rumah', field: 'no_rumah', align: 'left', sortable: true },
{ name: 'kepala_keluarga', label: 'Kepala Keluarga', field: 'kepala_keluarga', align: 'left', sortable: true },
{ name: 'total', label: 'Nominal IPL', field: 'total', align: 'right', sortable: true },
{ name: 'tanggal_jatuh_tempo', label: 'Jatuh Tempo', field: 'tanggal_jatuh_tempo', align: 'center', format: val => SiwargaAPI.formatDateID(val) },
{ name: 'status', label: 'Status', field: 'status', align: 'center', sortable: true },
{ name: 'actions', label: 'Aksi', field: 'id', align: 'right' }
];
const tableColumns = computed(() => {
if (!isSuperadmin.value) return columns;
return [{ name: 'select', label: '', field: 'id', align: 'center', style: 'width: 42px;' }].concat(columns);
});
const filteredRows = computed(() => {
const q = (search.value || '').toLowerCase();
return rows.value.filter(r => {
const st = String(r.status || '').trim();
if (filterStatus.value !== 'Semua' && st !== filterStatus.value) return false;
if (!q) return true;
return [r.no_rumah, r.kepala_keluarga, r.periode, SiwargaAPI.formatPeriodeID(r.periode)].some(v => String(v || '').toLowerCase().includes(q));
});
});
const activeBankAccounts = computed(() =>
SiwargaAPI.parseBankAccounts(props.settings).filter(a => a.aktif !== false && (a.bank || a.norek))
);
const bankSelectOptions = computed(() =>
activeBankAccounts.value.map(a => {
const val = a.bank + ' · ' + a.norek + (a.atas_nama ? (' (a.n. ' + a.atas_nama + ')') : '');
return {
value: val,
label: a.bank + ' — ' + a.norek,
raw: a
};
})
);
const selectedUploadBank = computed(() => {
const found = bankSelectOptions.value.find(o => o.value === uploadForm.rekening_tujuan);
return found ? found.raw : null;
});
const selectedRapelBank = computed(() => {
const found = bankSelectOptions.value.find(o => o.value === rapelForm.rekening_tujuan);
return found ? found.raw : null;
});
const kkOptions = computed(() =>
kkList.value
.filter(k => k.status_aktif !== 'Nonaktif')
.map(k => ({
value: k.id,
label: k.no_rumah + ' — ' + k.kepala_keluarga,
raw: k
}))
);
const filteredKkOptions = computed(() => {
const q = (kkSearchFilter.value || '').toLowerCase();
if (!q) return kkOptions.value;
return kkOptions.value.filter(o => o.label.toLowerCase().includes(q));
});
const filteredRapelPeriodeOptions = computed(() => {
const q = (rapelPeriodeFilter.value || '').toLowerCase();
if (!q) return periodeRapelOptions;
return periodeRapelOptions.filter(o => o.label.toLowerCase().includes(q) || o.value.toLowerCase().includes(q));
});
const rapelPreview = computed(() => {
let range = [];
if (rapelForm.mode === 'custom') {
const seen = {};
(rapelForm.custom_periods || []).forEach(ym => {
const s = String(ym || '').trim();
if (/^\d{4}-\d{2}$/.test(s) && !seen[s]) { seen[s] = true; range.push(s); }
});
range.sort();
if (!range.length) {
return { invalid: true, errorMsg: 'Silakan pilih minimal 1 bulan yang akan dibayar.', months: [], payable: [], skippedLunas: [], grandTotal: 0 };
}
if (range.some(ym => ym < currentYm)) {
return { invalid: true, errorMsg: 'Rapel IPL tidak boleh mundur sebelum bulan berjalan (' + SiwargaAPI.formatPeriodeID(currentYm) + ').', months: [], payable: [], skippedLunas: [], grandTotal: 0 };
}
} else {
const s = rapelForm.periode_mulai;
const e = rapelForm.periode_selesai;
if (!s || !e || s > e) {
return { invalid: true, errorMsg: 'Periode "Dari Bulan" tidak boleh melebihi "Sampai Bulan".', months: [], payable: [], skippedLunas: [], grandTotal: 0 };
}
if (s < currentYm || e < currentYm) {
return { invalid: true, errorMsg: 'Rapel IPL tidak boleh mundur sebelum bulan berjalan (' + SiwargaAPI.formatPeriodeID(currentYm) + ').', months: [], payable: [], skippedLunas: [], grandTotal: 0 };
}
range = SiwargaAPI.expandPeriodeRange(s, e);
}
const targetKkId = canManage.value ? String(rapelForm.kk_id || '') : String(props.user.kk_id || '');
const existingMap = {};
allHouseBills.value.forEach(b => {
if (!targetKkId || String(b.kk_id) === targetKkId) {
existingMap[normYm(b.periode)] = b;
}
});
const months = [];
const payable = [];
const skippedLunas = [];
let grandTotal = 0;
const baseNom = Number(rapelForm.nominal_per_bulan || props.settings.nominal_ipl_default || 150000);
range.forEach(ym => {
const ex = existingMap[ym];
const isLunas = !!(ex && ex.status === 'Lunas');
const nom = ex ? Number(ex.total || ex.nominal || baseNom) : baseNom;
months.push({ ym, isLunas, nom });
if (isLunas) {
skippedLunas.push(ym);
} else {
payable.push(ym);
grandTotal += nom;
}
});
return { invalid: false, months, payable, skippedLunas, grandTotal };
});
const unpaidRows = computed(() =>
filteredRows.value.filter(r => {
const st = String(r.status || '').trim();
return st === 'Belum Bayar' || st === 'Ditolak';
})
);
const summary = computed(() => {
let totalDitagih = 0, totalLunas = 0, totalPending = 0, totalUnpaid = 0;
let countLunas = 0, countPending = 0, countUnpaid = 0;
filteredRows.value.forEach(r => {
const nom = Number(r.total || r.nominal || 0);
const st = String(r.status || '').trim();
totalDitagih += nom;
if (st === 'Lunas') { totalLunas += nom; countLunas++; }
else if (st === 'Menunggu Verifikasi') { totalPending += nom; countPending++; }
else { totalUnpaid += nom; countUnpaid++; }
});
return { totalDitagih, totalLunas, totalPending, totalUnpaid, countLunas, countPending, countUnpaid };
});
function statusColor(st) {
if (st === 'Lunas') return 'positive';
if (st === 'Menunggu Verifikasi') return 'amber-9';
if (st === 'Ditolak') return 'negative';
return 'blue-grey-6';
}
async function loadData() {
loading.value = true;
try {
const reqs = [SiwargaAPI.call('getTagihanIpl', { periode: filterPeriode.value || 'ALL' })];
if (!canManage.value && myHouseTarif.value <= 0) {
reqs.push(SiwargaAPI.call('getMyProfile').catch(() => null));
}
const resArr = await Promise.all(reqs);
rows.value = resArr[0] || [];
if (resArr[1] && resArr[1].keluarga) {
const profNom = Number(resArr[1].keluarga.nominal_ipl || 0);
if (profNom > 0) myHouseTarif.value = profNom;
}
if (props.autoOpenBillId) {
const targetBill = rows.value.find(b => String(b.id) === String(props.autoOpenBillId));
if (targetBill && (targetBill.status === 'Belum Bayar' || targetBill.status === 'Ditolak')) {
openUploadDialog(targetBill);
}
emit('clear-auto-open');
}
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
loading.value = false;
}
}
function openGenerateDialog() {
genForm.periode = filterPeriode.value || SiwargaAPI.currentPeriode();
genForm.nominal_default = Number(props.settings.nominal_ipl_default || 150000);
genDialog.value = true;
}
async function submitGenerate() {
saving.value = true;
try {
const res = await SiwargaAPI.call('generateTagihanBulanan', Object.assign({}, genForm));
$q.notify({ type: 'positive', message: res.message });
filterPeriode.value = genForm.periode;
genDialog.value = false;
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
saving.value = false;
}
}
function revokeUrlSafe(u) {
if (u && typeof u === 'string' && u.startsWith('blob:')) {
try { URL.revokeObjectURL(u); } catch (e) {}
}
}
function openLocalZoom(src, title) {
if (!src) return;
localZoomSrc.value = src;
localZoomTitle.value = title || 'Bukti Pembayaran';
localZoomDialog.value = true;
}
function clearUploadFile() {
revokeUrlSafe(uploadPreviewPdfUrl.value);
uploadFile.value = null;
uploadPreviewDataUrl.value = '';
uploadPreviewPdfUrl.value = '';
uploadFileName.value = '';
uploadPreparedPayload.value = null;
uploadSizeInfo.value = '';
}
function clearRapelFile() {
revokeUrlSafe(rapelPreviewPdfUrl.value);
rapelFile.value = null;
rapelPreviewDataUrl.value = '';
rapelPreviewPdfUrl.value = '';
rapelFileName.value = '';
rapelPreparedPayload.value = null;
rapelSizeInfo.value = '';
}
function openUploadDialog(bill) {
selectedBill.value = bill;
clearUploadFile();
uploadForm.metode_bayar = bill.metode_bayar || 'Transfer Bank';
uploadForm.rekening_tujuan = bill.rekening_tujuan || (bankSelectOptions.value[0] ? bankSelectOptions.value[0].value : '');
uploadForm.catatan_warga = bill.catatan_warga || '';
uploadDialog.value = true;
}
function formatCompressionLabel(p) {
if (!p) return '';
const orig = SiwargaAPI.formatFileSize(p.originalSize);
const comp = SiwargaAPI.formatFileSize(p.compressedSize);
if (p.wasCompressed && p.originalSize > p.compressedSize) {
const pct = Math.max(1, Math.round((1 - p.compressedSize / p.originalSize) * 100));
return 'Dikompres otomatis: ' + orig + ' → ' + comp + ' (Hemat ' + pct + '% ruang Drive · < 1 MB)';
}
return 'Ukuran file: ' + comp + ' (Siap simpan ke Google Drive)';
}
function triggerUploadCamera() {
if (uploadCameraInput.value) {
uploadCameraInput.value.value = '';
uploadCameraInput.value.click();
}
}
function triggerUploadGallery() {
if (uploadFilePicker.value && typeof uploadFilePicker.value.pickFiles === 'function') {
uploadFilePicker.value.pickFiles();
}
}
function onUploadCameraPicked(ev) {
const f = ev && ev.target && ev.target.files && ev.target.files[0];
if (f) {
uploadFile.value = f;
onPickFile(f);
}
}
async function onPickFile(file) {
revokeUrlSafe(uploadPreviewPdfUrl.value);
uploadPreviewDataUrl.value = '';
uploadPreviewPdfUrl.value = '';
uploadFileName.value = file ? String(file.name || 'Bukti Bayar') : '';
uploadPreparedPayload.value = null;
uploadSizeInfo.value = '';
if (!file) return;
compressingUpload.value = true;
try {
const p = await SiwargaAPI.readFileAsPayload(file, { maxBytes: 950 * 1024, maxDim: 1600 });
uploadPreparedPayload.value = p;
uploadSizeInfo.value = formatCompressionLabel(p);
if (p && p.mimeType && p.mimeType.startsWith('image/')) {
uploadPreviewDataUrl.value = p.base64Data;
} else if ((p && p.mimeType === 'application/pdf') || String(file.name || '').toLowerCase().endsWith('.pdf')) {
uploadPreviewPdfUrl.value = URL.createObjectURL(file);
}
} catch (err) {
clearUploadFile();
$q.notify({ type: 'negative', message: err.message });
} finally {
compressingUpload.value = false;
}
}
function filterKkSelect(val, update) {
update(() => { kkSearchFilter.value = val || ''; });
}
function filterRapelPeriodeSelect(val, update) {
update(() => { rapelPeriodeFilter.value = val || ''; });
}
function addAllUnpaidToCustom() {
const targetKkId = canManage.value ? String(rapelForm.kk_id || '') : String(props.user.kk_id || '');
if (!targetKkId) {
$q.notify({ type: 'warning', message: 'Pilih rumah warga terlebih dahulu.' });
return;
}
const unpaid = allHouseBills.value
.filter(b => String(b.kk_id) === targetKkId && (String(b.status || '').trim() === 'Belum Bayar' || String(b.status || '').trim() === 'Ditolak') && b.periode && normYm(b.periode) >= currentYm)
.map(b => normYm(b.periode));
const merged = Array.from(new Set((rapelForm.custom_periods || []).filter(ym => ym >= currentYm).concat(unpaid))).sort();
rapelForm.custom_periods = merged;
if (!unpaid.length) {
$q.notify({ type: 'info', message: 'Belum ada tagihan belum bayar mulai bulan berjalan (' + SiwargaAPI.formatPeriodeID(currentYm) + '). Silakan pilih bulan ke depan secara manual.' });
}
}
function onSelectRapelKk(kkId) {
const found = kkList.value.find(k => String(k.id) === String(kkId));
if (found) {
const kkNom = Number(found.nominal_ipl || 0);
rapelForm.nominal_per_bulan = kkNom > 0 ? kkNom : Number(props.settings.nominal_ipl_default || 150000);
}
}
function setRapelEndCurrent() {
rapelForm.periode_selesai = currentYm;
if (rapelForm.periode_mulai > currentYm) {
rapelForm.periode_mulai = currentYm;
}
}
function setRapelEndYear() {
rapelForm.periode_selesai = currentYear + '-12';
}
function triggerRapelCamera() {
if (rapelCameraInput.value) {
rapelCameraInput.value.value = '';
rapelCameraInput.value.click();
}
}
function triggerRapelGallery() {
if (rapelFilePicker.value && typeof rapelFilePicker.value.pickFiles === 'function') {
rapelFilePicker.value.pickFiles();
}
}
function onRapelCameraPicked(ev) {
const f = ev && ev.target && ev.target.files && ev.target.files[0];
if (f) {
rapelFile.value = f;
onPickRapelFile(f);
}
}
async function onPickRapelFile(file) {
revokeUrlSafe(rapelPreviewPdfUrl.value);
rapelPreviewDataUrl.value = '';
rapelPreviewPdfUrl.value = '';
rapelFileName.value = file ? String(file.name || 'Bukti Rapel') : '';
rapelPreparedPayload.value = null;
rapelSizeInfo.value = '';
if (!file) return;
compressingRapel.value = true;
try {
const p = await SiwargaAPI.readFileAsPayload(file, { maxBytes: 950 * 1024, maxDim: 1600 });
rapelPreparedPayload.value = p;
rapelSizeInfo.value = formatCompressionLabel(p);
if (p && p.mimeType && p.mimeType.startsWith('image/')) {
rapelPreviewDataUrl.value = p.base64Data;
} else if ((p && p.mimeType === 'application/pdf') || String(file.name || '').toLowerCase().endsWith('.pdf')) {
rapelPreviewPdfUrl.value = URL.createObjectURL(file);
}
} catch (err) {
clearRapelFile();
$q.notify({ type: 'negative', message: err.message });
} finally {
compressingRapel.value = false;
}
}
async function openRapelDialog() {
clearRapelFile();
rapelForm.mode = 'range';
rapelForm.custom_periods = [];
rapelForm.metode_bayar = 'Transfer Bank';
rapelForm.rekening_tujuan = bankSelectOptions.value[0] ? bankSelectOptions.value[0].value : '';
rapelForm.catatan_warga = '';
rapelForm.langsung_lunas = canManage.value;
rapelForm.periode_mulai = currentYm;
rapelForm.periode_selesai = currentYear + '-12';
rapelForm.nominal_per_bulan = (!canManage.value && myHouseTarif.value > 0)
? myHouseTarif.value
: Number(props.settings.nominal_ipl_default || 150000);
rapelForm.kk_id = canManage.value ? '' : (props.user.kk_id || '');
rapelDialog.value = true;
loadingKk.value = true;
try {
const reqs = [SiwargaAPI.call('getTagihanIpl', { periode: 'ALL' })];
if (canManage.value && !kkList.value.length) {
reqs.push(SiwargaAPI.call('getWargaData'));
} else if (!canManage.value) {
reqs.push(SiwargaAPI.call('getMyProfile').catch(() => null));
}
const results = await Promise.all(reqs);
allHouseBills.value = results[0] || [];
if (canManage.value && results[1] && results[1].keluarga) {
kkList.value = results[1].keluarga;
}
if (!canManage.value) {
const prof = results[1];
const profTarif = Number((prof && prof.keluarga && prof.keluarga.nominal_ipl) || 0);
if (profTarif > 0) {
myHouseTarif.value = profTarif;
rapelForm.nominal_per_bulan = profTarif;
}
const unpaidMine = allHouseBills.value
.filter(b => b.status !== 'Lunas' && b.periode && normYm(b.periode) >= currentYm)
.sort((a, b) => String(a.periode).localeCompare(String(b.periode)));
if (unpaidMine.length) {
rapelForm.periode_mulai = normYm(unpaidMine[0].periode);
if (rapelForm.periode_selesai < rapelForm.periode_mulai) {
rapelForm.periode_selesai = rapelForm.periode_mulai;
}
if (profTarif <= 0 && Number(unpaidMine[0].nominal || 0) > 0) {
rapelForm.nominal_per_bulan = Number(unpaidMine[0].nominal);
}
}
}
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
loadingKk.value = false;
}
}
function submitRapel() {
if (canManage.value && !rapelForm.kk_id) {
$q.notify({ type: 'warning', message: 'Pilih rumah warga terlebih dahulu.' });
return;
}
if (rapelPreview.value.invalid || !rapelPreview.value.payable.length) {
$q.notify({ type: 'warning', message: 'Tidak ada bulan yang perlu dibayar pada rentang periode tersebut.' });
return;
}
if (rapelForm.metode_bayar === 'Transfer Bank' && bankSelectOptions.value.length && !rapelForm.rekening_tujuan) {
$q.notify({ type: 'warning', message: 'Silakan pilih bank / rekening tujuan transfer terlebih dahulu.' });
return;
}
if (!rapelPreparedPayload.value && !rapelFile.value && rapelForm.metode_bayar !== 'Tunai' && !(canManage.value && rapelForm.langsung_lunas)) {
$q.notify({ type: 'warning', message: 'Silakan lampirkan foto/PDF bukti transfer pembayaran rapel.' });
return;
}
const kkObj = kkList.value.find(k => String(k.id) === String(rapelForm.kk_id));
const rumahLbl = kkObj ? (kkObj.no_rumah + ' (' + kkObj.kepala_keluarga + ')') : ((props.user && props.user.no_rumah) || '-');
const totalAmt = Number(rapelPreview.value.grandTotal || 0);
Object.assign(confirmSummary, {
rumah: rumahLbl,
periode: rapelPreview.value.payable.length + ' Bulan (' + SiwargaAPI.formatPeriodsSummary(rapelPreview.value.payable) + ')',
total: SiwargaAPI.formatRupiah(totalAmt),
metode: rapelForm.metode_bayar,
rekening: rapelForm.metode_bayar === 'Transfer Bank' ? rapelForm.rekening_tujuan : '',
catatan: String(rapelForm.catatan_warga || '').trim(),
fileName: rapelFileName.value || (rapelForm.metode_bayar === 'Tunai' ? 'Pembayaran Tunai (tanpa file)' : '-'),
previewImg: rapelPreviewDataUrl.value || ''
});
confirmSubmitMode.value = 'rapel';
confirmSubmitDialog.value = true;
}
async function executeSubmitRapel() {
saving.value = true;
try {
let filePayload = null;
if (rapelPreparedPayload.value) {
filePayload = rapelPreparedPayload.value;
} else if (rapelFile.value) {
filePayload = await SiwargaAPI.readFileAsPayload(rapelFile.value, { maxBytes: 950 * 1024, maxDim: 1600 });
} else if (rapelForm.metode_bayar !== 'Tunai' && !(canManage.value && rapelForm.langsung_lunas)) {
throw new Error('Silakan lampirkan foto/PDF bukti transfer pembayaran rapel.');
}
const res = await SiwargaAPI.call('submitRapelIpl', {
kk_id: rapelForm.kk_id,
periode_mulai: rapelForm.mode === 'range' ? rapelForm.periode_mulai : '',
periode_selesai: rapelForm.mode === 'range' ? rapelForm.periode_selesai : '',
periods: rapelForm.mode === 'custom' ? rapelPreview.value.payable.slice() : [],
nominal_per_bulan: rapelForm.nominal_per_bulan,
metode_bayar: rapelForm.metode_bayar,
rekening_tujuan: rapelForm.rekening_tujuan,
catatan_warga: rapelForm.catatan_warga,
langsung_lunas: canManage.value ? rapelForm.langsung_lunas : false,
filePayload: filePayload
});
$q.notify({ type: 'positive', message: res.message || 'Pembayaran rapel berhasil diproses!' });
confirmSubmitDialog.value = false;
rapelDialog.value = false;
clearRapelFile();
emit('refresh-badges');
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
saving.value = false;
}
}
function submitUpload() {
if (uploadForm.metode_bayar === 'Transfer Bank' && bankSelectOptions.value.length && !uploadForm.rekening_tujuan) {
$q.notify({ type: 'warning', message: 'Silakan pilih bank / rekening tujuan transfer terlebih dahulu.' });
return;
}
if (!uploadPreparedPayload.value && !uploadFile.value && uploadForm.metode_bayar !== 'Tunai') {
$q.notify({ type: 'warning', message: 'Silakan unggah foto/PDF bukti pembayaran terlebih dahulu.' });
return;
}
Object.assign(confirmSummary, {
rumah: (selectedBill.value.no_rumah || '-') + (selectedBill.value.kepala_keluarga ? (' (' + selectedBill.value.kepala_keluarga + ')') : ''),
periode: SiwargaAPI.formatPeriodeID(selectedBill.value.periode),
total: SiwargaAPI.formatRupiah(selectedBill.value.total || selectedBill.value.nominal),
metode: uploadForm.metode_bayar,
rekening: uploadForm.metode_bayar === 'Transfer Bank' ? uploadForm.rekening_tujuan : '',
catatan: String(uploadForm.catatan_warga || '').trim(),
fileName: uploadFileName.value || (uploadForm.metode_bayar === 'Tunai' ? 'Pembayaran Tunai (tanpa file)' : '-'),
previewImg: uploadPreviewDataUrl.value || ''
});
confirmSubmitMode.value = 'single';
confirmSubmitDialog.value = true;
}
async function executeSubmitUpload() {
saving.value = true;
try {
let filePayload = null;
if (uploadPreparedPayload.value) {
filePayload = uploadPreparedPayload.value;
} else if (uploadFile.value) {
filePayload = await SiwargaAPI.readFileAsPayload(uploadFile.value, { maxBytes: 950 * 1024, maxDim: 1600 });
} else if (uploadForm.metode_bayar !== 'Tunai') {
throw new Error('Silakan unggah foto/PDF bukti pembayaran terlebih dahulu.');
}
await SiwargaAPI.call('uploadBuktiIpl', {
tagihan_id: selectedBill.value.id,
metode_bayar: uploadForm.metode_bayar,
rekening_tujuan: uploadForm.metode_bayar === 'Transfer Bank' ? uploadForm.rekening_tujuan : '',
catatan_warga: uploadForm.catatan_warga,
filePayload: filePayload
});
$q.notify({ type: 'positive', message: 'Bukti pembayaran berhasil dikirim! Menunggu verifikasi Bendahara.' });
confirmSubmitDialog.value = false;
uploadDialog.value = false;
clearUploadFile();
emit('refresh-badges');
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
saving.value = false;
}
}
function proceedConfirmedSubmit() {
if (confirmSubmitMode.value === 'rapel') executeSubmitRapel();
else executeSubmitUpload();
}
const deletingProofId = ref('');
function canDeleteProof(row) {
if (!row || !(row.bukti_url || row.bukti_id)) return false;
const st = String(row.status || '').trim();
if (st.toLowerCase() === 'lunas') return false;
const isRevised = String(row.catatan_bendahara || '').indexOf('[Revisi') !== -1;
if (st !== 'Ditolak' && st !== 'Belum Bayar' && !isRevised) return false;
if (canManage.value) return true;
return String(row.kk_id || '').trim() === String((props.user && props.user.kk_id) || '').trim();
}
function confirmDeleteProof(row, closePreviewAfter) {
if (!row || !row.id) return;
$q.dialog({
title: 'Hapus Gambar Bukti & File Drive?',
message: 'Hapus file bukti pembayaran IPL Rumah ' + (row.no_rumah || '-') + ' periode ' + SiwargaAPI.formatPeriodeID(row.periode) + ' dari aplikasi sekaligus memindahkan filenya ke Sampah (Trash) Google Drive?',
cancel: { label: 'Batal', flat: true },
ok: { label: 'Ya, Hapus Bukti', color: 'negative', unelevated: true },
persistent: true
}).onOk(async () => {
deletingProofId.value = row.id;
try {
const res = await SiwargaAPI.call('deleteBuktiIpl', { tagihan_id: row.id });
const driveNote = res && res.drive_trashed
? ' & file di Google Drive berhasil dihapus.'
: ' dari data tagihan.';
$q.notify({ type: 'positive', message: 'Gambar bukti pembayaran berhasil dihapus' + driveNote });
if (closePreviewAfter) proofDialog.value = false;
emit('refresh-badges');
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
deletingProofId.value = '';
}
});
}
async function openProofPreview(bill) {
const rawUrl = String((bill && (bill._origBuktiUrl || bill.bukti_url)) || '').trim();
const isDirectData = rawUrl.startsWith('data:');
const isDirectPdf = rawUrl.startsWith('data:application/pdf');
proofItem.value = Object.assign({}, bill || {}, {
_origBuktiUrl: rawUrl,
_loading: !isDirectData,
_error: '',
_resolvedUrl: isDirectData ? rawUrl : '',
_isPdf: isDirectPdf,
_fileName: ''
});
proofZoom.value = 1;
proofRotate.value = 0;
proofDialog.value = true;
if (!isDirectData && bill && (bill.bukti_id || rawUrl)) {
try {
const res = await SiwargaAPI.fetchPrivateDriveFile(bill.bukti_id, rawUrl);
if (res && (res.dataUrl || res.objectUrl)) {
const mime = String(res.mimeType || '').toLowerCase();
const isPdf = mime === 'application/pdf' || /\.pdf$/i.test(String(res.fileName || ''));
const resolvedUrl = isPdf ? (res.objectUrl || res.dataUrl) : (res.dataUrl || res.objectUrl);
proofItem.value = Object.assign({}, proofItem.value, {
_loading: false,
_error: '',
_resolvedUrl: resolvedUrl,
_isPdf: isPdf,
_fileName: res.fileName || ''
});
} else {
proofItem.value = Object.assign({}, proofItem.value, {
_loading: false,
_error: 'File bukti pembayaran tidak ditemukan atau kosong.'
});
}
} catch (err) {
proofItem.value = Object.assign({}, proofItem.value, {
_loading: false,
_error: (err && err.message) ? err.message : 'Gagal mengambil file bukti dari Google Drive.'
});
}
}
}
async function openProofInNewTab(bill) {
if (!bill) return;
try {
const rawUrl = String(bill._origBuktiUrl || bill.bukti_url || '').trim();
await SiwargaAPI.openPrivateDriveFile(bill.bukti_id, rawUrl, 'Bukti Bayar — Rumah ' + (bill.no_rumah || '-'));
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal membuka dokumen bukti.' });
}
}
function zoomProof(delta) {
const next = Math.round((proofZoom.value + delta) * 100) / 100;
proofZoom.value = Math.max(0.5, Math.min(3, next));
}
function toggleProofZoom() {
proofZoom.value = proofZoom.value > 1 ? 1 : 2;
}
function rotateProof() {
proofRotate.value = (proofRotate.value + 90) % 360;
}
function resetProofView() {
proofZoom.value = 1;
proofRotate.value = 0;
}
function copyRekening(norek, bankName) {
const txt = norek || (activeBankAccounts.value[0] && activeBankAccounts.value[0].norek) || props.settings.bank_norek || '';
if (navigator.clipboard && txt) {
navigator.clipboard.writeText(txt);
$q.notify({ type: 'positive', message: 'Nomor rekening ' + (bankName ? bankName + ' ' : '') + 'disalin: ' + txt });
}
}
function renderWaPreviewText(bill) {
const tpl = props.settings.wa_template_ipl ||
'Halo Bapak/Ibu {nama} (Rumah {no_rumah}), mengingatkan tagihan IPL {nama_lingkungan} periode {periode} sebesar {nominal} (jatuh tempo {jatuh_tempo}). Transfer ke:\n{bank_info}';
const bankInfo = SiwargaAPI.formatBankInfo(props.settings);
return tpl
.replace(/\{nama\}/g, bill.kepala_keluarga || 'Warga')
.replace(/\{no_rumah\}/g, bill.no_rumah || '-')
.replace(/\{periode\}/g, SiwargaAPI.formatPeriodeID(bill.periode))
.replace(/\{nominal\}/g, SiwargaAPI.formatRupiah(bill.total || bill.nominal))
.replace(/\{jatuh_tempo\}/g, SiwargaAPI.formatDateID(bill.tanggal_jatuh_tempo))
.replace(/\{nama_rt\}/g, props.settings.nama_rt || 'RT')
.replace(/\{nama_lingkungan\}/g, props.settings.nama_lingkungan || 'Perumahan Griya Kedaung Asri')
.replace(/\{bank_info\}/g, bankInfo);
}
function buildWaMeLink(bill) {
let p = String(bill.no_hp || '').replace(/[^0-9]/g, '');
if (p.startsWith('0')) p = '62' + p.slice(1);
const txt = encodeURIComponent(renderWaPreviewText(bill));
return 'https://wa.me/' + p + '?text=' + txt;
}
async function sendSingleWa(bill) {
if (!bill.no_hp) {
$q.notify({ type: 'warning', message: 'Nomor HP/WA untuk rumah ' + bill.no_rumah + ' belum diisi di Data Keluarga.' });
return;
}
sendingSingleId.value = bill.id;
try {
const res = await SiwargaAPI.call('sendIplReminderSingle', { tagihan_id: bill.id });
$q.notify({ type: 'positive', message: 'Pengingat WA terkirim ke Rumah ' + res.no_rumah + ' (' + res.target + ')' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
sendingSingleId.value = '';
}
}
function openWaBulkDialog() {
waBulkResult.value = null;
waBulkTemplate.value = props.settings.wa_template_ipl || '';
selectedWaIds.value = unpaidRows.value.filter(r => !!r.no_hp).map(r => r.id);
waBulkDialog.value = true;
}
function selectAllWa(checked) {
selectedWaIds.value = checked ? unpaidRows.value.filter(r => !!r.no_hp).map(r => r.id) : [];
}
async function submitWaBulk() {
sendingBulkWa.value = true;
waBulkResult.value = null;
try {
const res = await SiwargaAPI.call('sendIplReminderBulk', {
periode: filterPeriode.value || SiwargaAPI.currentPeriode(),
tagihan_ids: selectedWaIds.value.slice(),
custom_template: waBulkTemplate.value
});
waBulkResult.value = res;
$q.notify({ type: res.failed > 0 ? 'warning' : 'positive', message: res.message });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
sendingBulkWa.value = false;
}
}
async function openWaLogDialog() {
waLogDialog.value = true;
loadingLogs.value = true;
try {
waLogs.value = await SiwargaAPI.call('getWaLogList') || [];
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
loadingLogs.value = false;
}
}
const EXCEL_MONTH_NAMES = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const excelPeriodLabel = computed(() => {
const ym = String(filterPeriode.value || '').trim();
if (!ym || !/^\d{4}-\d{2}$/.test(ym)) return 'Semua Periode';
const p = ym.split('-');
const mIdx = parseInt(p[1], 10) - 1;
return (EXCEL_MONTH_NAMES[mIdx] || p[1]) + ' ' + p[0];
});
const excelCounts = computed(() => {
let lunas = 0, belum = 0, pending = 0;
(rows.value || []).forEach(r => {
const st = String(r.status || '').trim();
if (st === 'Lunas') lunas++;
else if (st === 'Menunggu Verifikasi') pending++;
else belum++;
});
return { lunas, belum, pending, belumAll: belum + pending, total: (rows.value || []).length };
});
function sortRowsForExcel(list) {
return (list || []).slice().sort((a, b) => {
const pCmp = String(a.periode || '').localeCompare(String(b.periode || ''));
if (pCmp !== 0) return pCmp;
return String(a.no_rumah || '').localeCompare(String(b.no_rumah || ''), 'id', { numeric: true, sensitivity: 'base' });
});
}
function loadScriptUrl(src) {
return new Promise((resolve, reject) => {
const existing = document.querySelector('script[src="' + src + '"]');
if (existing) {
if (existing.getAttribute('data-loaded') === 'true') return resolve();
existing.addEventListener('load', () => resolve());
existing.addEventListener('error', () => reject(new Error('Gagal memuat script ' + src)));
return;
}
const s = document.createElement('script');
s.src = src;
if (window.SIWARGA_SRI && window.SIWARGA_SRI[src]) {
s.integrity = window.SIWARGA_SRI[src];
s.crossOrigin = 'anonymous';
}
s.onload = () => { s.setAttribute('data-loaded', 'true'); resolve(); };
s.onerror = () => reject(new Error('Gagal memuat script ' + src));
document.head.appendChild(s);
});
}
async function ensureXlsxLib() {
if (window.XLSX && window.XLSX.utils && window.XLSX.writeFile) return window.XLSX;
const urls = [
'https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js',
'https://unpkg.com/xlsx@0.18.5/dist/xlsx.full.min.js'
];
for (let i = 0; i < urls.length; i++) {
try {
await loadScriptUrl(urls[i]);
if (window.XLSX && window.XLSX.utils && window.XLSX.writeFile) return window.XLSX;
} catch (e) {}
}
return null;
}
function buildPaidAoa(paidList, titleLine, subtitleLine) {
const headers = [
'No', 'Periode', 'No. Rumah', 'Kepala Keluarga', 'No. HP / WA',
'Nominal IPL', 'Denda', 'Total Bayar', 'Status',
'Metode Bayar', 'Rekening Tujuan', 'Tgl Bayar / Verifikasi', 'Diverifikasi Oleh', 'Catatan'
];
const aoa = [[titleLine], [subtitleLine], [], headers];
let sumNominal = 0, sumDenda = 0, sumTotal = 0;
paidList.forEach((r, idx) => {
const nom = Number(r.nominal || 0);
const den = Number(r.denda || 0);
const tot = Number(r.total || (nom + den));
sumNominal += nom;
sumDenda += den;
sumTotal += tot;
const tglBayar = r.tanggal_verifikasi ? SiwargaAPI.formatDateTimeID(r.tanggal_verifikasi) : (r.tanggal_upload ? SiwargaAPI.formatDateTimeID(r.tanggal_upload) : '-');
const note = [r.catatan_warga, r.catatan_bendahara].filter(Boolean).join(' | ');
aoa.push([
idx + 1,
SiwargaAPI.formatPeriodeID(r.periode),
r.no_rumah || '-',
r.kepala_keluarga || '-',
r.no_hp ? String(r.no_hp) : '-',
nom,
den,
tot,
r.status || 'Lunas',
r.metode_bayar || '-',
r.rekening_tujuan || '-',
tglBayar,
r.diverifikasi_oleh || '-',
note || '-'
]);
});
aoa.push([
'', '', '', 'TOTAL SUDAH BAYAR (' + paidList.length + ' tagihan)', '',
sumNominal, sumDenda, sumTotal, '', '', '', '', '', ''
]);
return { aoa, currencyCols: [5, 6, 7], headerRowIdx: 3 };
}
function buildUnpaidAoa(unpaidList, titleLine, subtitleLine, totalLabel) {
const headers = [
'No', 'Periode', 'No. Rumah', 'Kepala Keluarga', 'No. HP / WA',
'Nominal IPL', 'Denda', 'Total Tagihan', 'Jatuh Tempo', 'Status', 'Catatan'
];
const aoa = [[titleLine], [subtitleLine], [], headers];
let sumNominal = 0, sumDenda = 0, sumTotal = 0;
unpaidList.forEach((r, idx) => {
const nom = Number(r.nominal || 0);
const den = Number(r.denda || 0);
const tot = Number(r.total || (nom + den));
sumNominal += nom;
sumDenda += den;
sumTotal += tot;
const note = [r.catatan_bendahara, r.catatan_warga].filter(Boolean).join(' | ');
aoa.push([
idx + 1,
SiwargaAPI.formatPeriodeID(r.periode),
r.no_rumah || '-',
r.kepala_keluarga || '-',
r.no_hp ? String(r.no_hp) : '-',
nom,
den,
tot,
SiwargaAPI.formatDateID(r.tanggal_jatuh_tempo),
r.status || 'Belum Bayar',
note || '-'
]);
});
aoa.push([
'', '', '', (totalLabel || 'TOTAL BELUM BAYAR') + ' (' + unpaidList.length + ' tagihan)', '',
sumNominal, sumDenda, sumTotal, '', '', ''
]);
return { aoa, currencyCols: [5, 6, 7], headerRowIdx: 3 };
}
function buildSummaryAndAllAoa(allList, paidList, pendingList, unpaidOnlyList, titleLine, subtitleLine) {
const sumOf = arr => arr.reduce((s, r) => s + Number(r.total || r.nominal || 0), 0);
const totAll = sumOf(allList);
const totPaid = sumOf(paidList);
const totPend = sumOf(pendingList);
const totUnpaid = sumOf(unpaidOnlyList);
const pct = allList.length ? ((paidList.length / allList.length) * 100).toFixed(1).replace('.', ',') + '%' : '0%';
const aoa = [
[titleLine],
[subtitleLine],
[],
['RINGKASAN PEMBAYARAN IPL', 'Jumlah Tagihan', 'Total Nominal (Rp)', 'Persentase'],
['Sudah Bayar (Lunas)', paidList.length, totPaid, pct],
['Menunggu Verifikasi', pendingList.length, totPend, allList.length ? ((pendingList.length / allList.length) * 100).toFixed(1).replace('.', ',') + '%' : '0%'],
['Belum Bayar / Ditolak', unpaidOnlyList.length, totUnpaid, allList.length ? ((unpaidOnlyList.length / allList.length) * 100).toFixed(1).replace('.', ',') + '%' : '0%'],
['TOTAL KESELURUHAN', allList.length, totAll, '100%'],
[],
['DAFTAR SELURUH WARGA (SUDAH & BELUM BAYAR)'],
[
'No', 'Periode', 'No. Rumah', 'Kepala Keluarga', 'No. HP / WA',
'Nominal IPL', 'Denda', 'Total Tagihan', 'Jatuh Tempo', 'Status',
'Metode Bayar', 'Tgl Bayar / Verifikasi', 'Catatan'
]
];
let sumNom = 0, sumDen = 0, sumTot = 0;
allList.forEach((r, idx) => {
const nom = Number(r.nominal || 0);
const den = Number(r.denda || 0);
const tot = Number(r.total || (nom + den));
sumNom += nom;
sumDen += den;
sumTot += tot;
const tgl = r.status === 'Lunas'
? (r.tanggal_verifikasi ? SiwargaAPI.formatDateTimeID(r.tanggal_verifikasi) : (r.tanggal_upload ? SiwargaAPI.formatDateTimeID(r.tanggal_upload) : '-'))
: '-';
const note = [r.catatan_bendahara, r.catatan_warga].filter(Boolean).join(' | ');
aoa.push([
idx + 1,
SiwargaAPI.formatPeriodeID(r.periode),
r.no_rumah || '-',
r.kepala_keluarga || '-',
r.no_hp ? String(r.no_hp) : '-',
nom,
den,
tot,
SiwargaAPI.formatDateID(r.tanggal_jatuh_tempo),
r.status || 'Belum Bayar',
r.metode_bayar || '-',
tgl,
note || '-'
]);
});
aoa.push([
'', '', '', 'TOTAL KESELURUHAN (' + allList.length + ' tagihan)', '',
sumNom, sumDen, sumTot, '', '', '', '', ''
]);
return { aoa, currencyCols: [5, 6, 7], summaryCurrencyCol: 2, headerRowIdx: 10 };
}
function applyWorksheetFormatting(XLSX, ws, spec) {
const aoa = spec.aoa;
const maxCols = aoa.reduce((m, row) => Math.max(m, row.length), 1);
const colWidths = [];
for (let c = 0; c < maxCols; c++) {
let maxLen = 8;
for (let r = spec.headerRowIdx; r < aoa.length; r++) {
const v = aoa[r] && aoa[r][c] !== undefined && aoa[r][c] !== null ? String(aoa[r][c]) : '';
maxLen = Math.max(maxLen, v.length + 2);
}
colWidths.push({ wch: Math.min(36, Math.max(6, maxLen)) });
}
if (colWidths[0]) colWidths[0].wch = Math.max(colWidths[0].wch, 5);
ws['!cols'] = colWidths;
const range = XLSX.utils.decode_range(ws['!ref'] || 'A1');
for (let r = range.s.r; r <= range.e.r; r++) {
for (let c = range.s.c; c <= range.e.c; c++) {
const isCurr = (r > spec.headerRowIdx && spec.currencyCols.indexOf(c) !== -1) ||
(spec.summaryCurrencyCol !== undefined && r >= 4 && r <= 7 && c === spec.summaryCurrencyCol);
if (!isCurr) continue;
const addr = XLSX.utils.encode_cell({ r, c });
if (ws[addr] && typeof ws[addr].v === 'number') {
ws[addr].z = '#,##0';
}
}
}
}
function downloadSpreadsheetMlFallback(sheetsSpec, filenameBase) {
const esc = s => String(s === null || s === undefined ? '' : s)
.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
let xml = '<?xml version="1.0" encoding="UTF-8"?>\n' +
'<?mso-application progid="Excel.Sheet"?>\n' +
'<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" ' +
'xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">\n' +
'<Styles>' +
'<Style ss:ID="num"><NumberFormat ss:Format="#,##0"/></Style>' +
'<Style ss:ID="hdr"><Font ss:Bold="1"/></Style>' +
'</Styles>\n';
sheetsSpec.forEach(s => {
xml += '<Worksheet ss:Name="' + esc(s.name.slice(0, 31)) + '"><Table>\n';
s.spec.aoa.forEach((row, rIdx) => {
xml += '<Row>';
row.forEach((cell, cIdx) => {
const isNum = typeof cell === 'number' && !isNaN(cell);
const isHdr = rIdx === 0 || rIdx === s.spec.headerRowIdx;
const styleAttr = isNum ? ' ss:StyleID="num"' : (isHdr ? ' ss:StyleID="hdr"' : '');
xml += '<Cell' + styleAttr + '><Data ss:Type="' + (isNum ? 'Number' : 'String') + '">' + esc(cell) + '</Data></Cell>';
});
xml += '</Row>\n';
});
xml += '</Table></Worksheet>\n';
});
xml += '</Workbook>';
const blob = new Blob([xml], { type: 'application/vnd.ms-excel;charset=utf-8;' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
a.download = filenameBase + '.xls';
document.body.appendChild(a);
a.click();
document.body.removeChild(a);
setTimeout(() => URL.revokeObjectURL(url), 1000);
}
async function exportIplExcel(mode) {
if (!rows.value.length) {
$q.notify({ type: 'warning', message: 'Belum ada data tagihan IPL untuk diekspor.' });
return;
}
exportingExcel.value = true;
try {
const allSorted = sortRowsForExcel(rows.value);
const paidList = allSorted.filter(r => String(r.status || '').trim() === 'Lunas');
const pendingList = allSorted.filter(r => String(r.status || '').trim() === 'Menunggu Verifikasi');
const unpaidOnlyList = allSorted.filter(r => {
const st = String(r.status || '').trim();
return st !== 'Lunas' && st !== 'Menunggu Verifikasi';
});
const belumAllList = allSorted.filter(r => String(r.status || '').trim() !== 'Lunas');
const filteredSorted = sortRowsForExcel(filteredRows.value);
const rtTitle = [(props.settings && props.settings.nama_rt) || 'RT 009 / RW 004', (props.settings && props.settings.nama_lingkungan) || 'Perumahan Griya Kedaung Asri'].filter(Boolean).join(' · ');
const periodLbl = excelPeriodLabel.value;
const periodSlug = periodLbl.replace(/[^A-Za-z0-9]+/g, '_');
const nowStr = new Date().toLocaleString('id-ID');
const sheetsToBuild = [];
let fileBase = 'IPL_Lengkap_' + periodSlug;
if (mode === 'lunas') {
if (!paidList.length) {
$q.notify({ type: 'warning', message: 'Belum ada warga yang berstatus Lunas pada periode ini.' });
return;
}
fileBase = 'IPL_Sudah_Bayar_' + periodSlug;
sheetsToBuild.push({
name: 'Sudah Bayar (Lunas)',
spec: buildPaidAoa(paidList, 'DAFTAR WARGA SUDAH BAYAR IPL (LUNAS) — ' + rtTitle, 'Periode: ' + periodLbl + ' | Jumlah: ' + paidList.length + ' rumah | Diekspor: ' + nowStr)
});
} else if (mode === 'belum') {
if (!belumAllList.length) {
$q.notify({ type: 'positive', message: 'Semua warga sudah melunasi IPL pada periode ini!' });
return;
}
fileBase = 'IPL_Belum_Bayar_' + periodSlug;
sheetsToBuild.push({
name: 'Belum Bayar',
spec: buildUnpaidAoa(belumAllList, 'DAFTAR WARGA BELUM BAYAR IPL — ' + rtTitle, 'Periode: ' + periodLbl + ' | Jumlah: ' + belumAllList.length + ' rumah | Diekspor: ' + nowStr, 'TOTAL BELUM BAYAR')
});
} else if (mode === 'pending') {
if (!pendingList.length) {
$q.notify({ type: 'info', message: 'Tidak ada tagihan yang sedang menunggu verifikasi.' });
return;
}
fileBase = 'IPL_Menunggu_Verifikasi_' + periodSlug;
sheetsToBuild.push({
name: 'Menunggu Verifikasi',
spec: buildUnpaidAoa(pendingList, 'DAFTAR IPL MENUNGGU VERIFIKASI — ' + rtTitle, 'Periode: ' + periodLbl + ' | Jumlah: ' + pendingList.length + ' rumah | Diekspor: ' + nowStr, 'TOTAL MENUNGGU VERIFIKASI')
});
} else if (mode === 'filtered') {
if (!filteredSorted.length) {
$q.notify({ type: 'warning', message: 'Tidak ada data pada filter tabel saat ini.' });
return;
}
fileBase = 'IPL_Filter_' + String(filterStatus.value || 'Semua').replace(/[^A-Za-z0-9]+/g, '_') + '_' + periodSlug;
const filterInfo = 'Periode: ' + periodLbl + ' | Filter Status: ' + filterStatus.value + (search.value ? (' | Pencarian: ' + search.value) : '') + ' | Diekspor: ' + nowStr;
sheetsToBuild.push({
name: 'Data IPL',
spec: filterStatus.value === 'Lunas'
? buildPaidAoa(filteredSorted, 'DAFTAR TAGIHAN IPL — ' + rtTitle, filterInfo)
: buildUnpaidAoa(filteredSorted, 'DAFTAR TAGIHAN IPL — ' + rtTitle, filterInfo, 'TOTAL TAGIHAN')
});
} else {
fileBase = 'IPL_Sudah_dan_Belum_Bayar_' + periodSlug;
sheetsToBuild.push({
name: 'Ringkasan & Semua',
spec: buildSummaryAndAllAoa(
allSorted, paidList, pendingList, unpaidOnlyList,
'LAPORAN PEMBAYARAN IPL — ' + rtTitle,
'Periode: ' + periodLbl + ' | Sudah Bayar: ' + paidList.length + ' | Belum Bayar: ' + belumAllList.length + ' | Diekspor: ' + nowStr
)
});
sheetsToBuild.push({
name: 'Sudah Bayar (Lunas)',
spec: buildPaidAoa(
paidList,
'DAFTAR WARGA SUDAH BAYAR IPL (LUNAS) — ' + rtTitle,
'Periode: ' + periodLbl + ' | Jumlah: ' + paidList.length + ' rumah | Diekspor: ' + nowStr
)
});
sheetsToBuild.push({
name: 'Belum Bayar',
spec: buildUnpaidAoa(
belumAllList,
'DAFTAR WARGA BELUM BAYAR IPL — ' + rtTitle,
'Periode: ' + periodLbl + ' | Jumlah: ' + belumAllList.length + ' rumah | Diekspor: ' + nowStr,
'TOTAL BELUM BAYAR'
)
});
}
const XLSX = await ensureXlsxLib();
if (XLSX) {
const wb = XLSX.utils.book_new();
sheetsToBuild.forEach(item => {
const ws = XLSX.utils.aoa_to_sheet(item.spec.aoa);
applyWorksheetFormatting(XLSX, ws, item.spec);
XLSX.utils.book_append_sheet(wb, ws, item.name.slice(0, 31));
});
XLSX.writeFile(wb, fileBase + '.xlsx');
$q.notify({
type: 'positive',
icon: 'table_view',
message: 'File Excel "' + fileBase + '.xlsx" berhasil diunduh!'
});
} else {
downloadSpreadsheetMlFallback(sheetsToBuild, fileBase);
$q.notify({
type: 'positive',
icon: 'table_view',
message: 'File Excel "' + fileBase + '.xls" berhasil diunduh (mode offline).'
});
}
} catch (err) {
$q.notify({ type: 'negative', message: 'Gagal export Excel: ' + (err && err.message ? err.message : err) });
} finally {
exportingExcel.value = false;
}
}
const deletableFilteredRows = computed(() =>
filteredRows.value.filter(r => String(r.status || '').trim() !== 'Lunas')
);
const selectedDeleteRows = computed(() => {
const idMap = {};
selectedDeleteIds.value.forEach(id => { idMap[String(id)] = true; });
return deletableFilteredRows.value.filter(r => idMap[String(r.id)]);
});
const selectedDeleteTotal = computed(() =>
selectedDeleteRows.value.reduce((s, r) => s + Number(r.total || r.nominal || 0), 0)
);
const allDeletableSelected = computed(() => {
const totalDel = deletableFilteredRows.value.length;
if (!totalDel) return false;
const selCount = selectedDeleteRows.value.length;
if (selCount === 0) return false;
if (selCount === totalDel) return true;
return null;
});
const deleteTargetsTotal = computed(() =>
deleteTargets.value.reduce((s, r) => s + Number(r.total || r.nominal || 0), 0)
);
function toggleSelectAllDelete(checked) {
if (checked) {
selectedDeleteIds.value = deletableFilteredRows.value.map(r => r.id);
} else {
selectedDeleteIds.value = [];
}
}
function openDeleteDialog(list) {
if (!isSuperadmin.value) return;
const valid = (list || []).filter(r => r && String(r.status || '').trim() !== 'Lunas');
if (!valid.length) {
$q.notify({ type: 'warning', message: 'Pilih minimal 1 tagihan non-Lunas untuk dihapus.' });
return;
}
deleteTargets.value = valid;
deleteDialog.value = true;
}
async function confirmDeleteBills() {
if (!deleteTargets.value.length) return;
deletingBills.value = true;
try {
const res = await SiwargaAPI.call('deleteTagihanIpl', {
ids: deleteTargets.value.map(t => t.id).filter(Boolean),
items: deleteTargets.value.map(t => ({ id: t.id || '', row_num: t._row_num || 0 }))
});
$q.notify({ type: 'positive', message: (res && res.message) || 'Tagihan berhasil dihapus.' });
deleteDialog.value = false;
deleteTargets.value = [];
selectedDeleteIds.value = [];
emit('refresh-badges');
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
deletingBills.value = false;
}
}
watch(() => rapelForm.periode_mulai, (val) => {
if (val && val < currentYm) {
rapelForm.periode_mulai = currentYm;
return;
}
if (val && rapelForm.periode_selesai && rapelForm.periode_selesai < val) {
rapelForm.periode_selesai = val;
}
});
watch(() => (props.user ? (props.user.id + ':' + props.user.role) : ''), () => {
filterPeriode.value = SiwargaAPI.canManageFinance(props.user, props.settings) ? SiwargaAPI.currentPeriode() : '';
filterStatus.value = 'Semua';
selectedDeleteIds.value = [];
myHouseTarif.value = 0;
loadData();
});
onMounted(loadData);
return {
canManage, waFeatureEnabled, isSuperadmin, loading, saving, rows, filterPeriode, filterStatus, search, mobileLimit,
columns, tableColumns, periodeFilterOptions, periodeGenerateOptions, periodeRapelOptions, filteredRapelPeriodeOptions, filteredRows, unpaidRows,
selectedDeleteIds, deletableFilteredRows, selectedDeleteRows, selectedDeleteTotal, allDeletableSelected,
deleteDialog, deleteTargets, deleteTargetsTotal, deletingBills, toggleSelectAllDelete, openDeleteDialog, confirmDeleteBills,
activeBankAccounts, bankSelectOptions, selectedUploadBank, selectedRapelBank, summary, genDialog, genForm,
uploadDialog, selectedBill, uploadFile, uploadPreviewDataUrl, uploadPreviewPdfUrl, uploadFileName, uploadSizeInfo, compressingUpload, uploadCameraInput, uploadFilePicker, uploadForm,
confirmSubmitDialog, confirmSummary, proceedConfirmedSubmit, localZoomDialog, localZoomSrc, localZoomTitle, openLocalZoom, clearUploadFile, clearRapelFile,
currentYm, currentYear, rapelDialog, loadingKk, filteredKkOptions, rapelFile, rapelPreviewDataUrl, rapelPreviewPdfUrl, rapelFileName, rapelSizeInfo, compressingRapel, rapelCameraInput, rapelFilePicker, rapelForm, rapelPreview,
proofDialog, proofItem, proofZoom, proofRotate, sendingSingleId, waBulkDialog, selectedWaIds, waBulkTemplate,
sendingBulkWa, waBulkResult, waLogDialog, loadingLogs, waLogs, waLogColumns,
exportingExcel, excelPeriodLabel, excelCounts, exportIplExcel,
statusColor, loadData, openGenerateDialog, submitGenerate,
openUploadDialog, onPickFile, triggerUploadCamera, triggerUploadGallery, onUploadCameraPicked, submitUpload, openRapelDialog, filterKkSelect, filterRapelPeriodeSelect, addAllUnpaidToCustom, onSelectRapelKk, setRapelEndCurrent, setRapelEndYear, onPickRapelFile, triggerRapelCamera, triggerRapelGallery, onRapelCameraPicked, submitRapel,
openProofPreview, openProofInNewTab, deletingProofId, canDeleteProof, confirmDeleteProof, zoomProof, toggleProofZoom, rotateProof, resetProofView, copyRekening,
buildWaMeLink, sendSingleWa, openWaBulkDialog, selectAllWa, submitWaBulk, openWaLogDialog,
formatRupiah: SiwargaAPI.formatRupiah, formatRibuan: SiwargaAPI.formatRibuan, parseRibuan: SiwargaAPI.parseRibuan, syncRibuanDom: SiwargaAPI.syncRibuanDom, formatDateID: SiwargaAPI.formatDateID, formatPeriodeID: SiwargaAPI.formatPeriodeID, formatPeriodsSummary: SiwargaAPI.formatPeriodsSummary
};
}
};