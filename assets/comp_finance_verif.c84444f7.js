window.CompFinanceVerif = {
props: ['user', 'settings'],
emits: ['refresh-badges', 'settings-updated'],
template: `
<div><div class="row items-center justify-between q-mb-md q-gutter-sm"><div><div class="text-h6 text-weight-bold text-grey-9">Verifikasi Pembayaran Bendahara</div><div class="text-caption text-grey-6">Periksa bukti pembayaran IPL warga. Persetujuan otomatis mencatat transaksi Kas Masuk ke Buku Kas.</div></div><q-btn outline color="teal-8" icon="refresh" label="Muat Ulang" @click="loadData" :loading="loading" /></div><q-card flat class="surface-card q-mb-md"><q-tabs v-model="tab" dense align="left" active-color="teal-8" indicator-color="teal-8" class="text-grey-7 q-px-md q-pt-sm"><q-tab name="pending" icon="hourglass_top" :label="'Menunggu Verifikasi (' + pendingCards.length + ')'" /><q-tab name="history" icon="history" :label="'Riwayat Verifikasi (' + historyList.length + ')'" /></q-tabs><q-separator /><q-tab-panels v-model="tab" animated><q-tab-panel name="pending" class="q-pa-md"><div v-if="pendingCards.length" class="row q-col-gutter-sm q-mb-md"><div class="col-12 col-sm-6"><q-input
v-model="searchPending"
outlined dense clearable
placeholder="Cari no. rumah, nama warga, periode (11-2026), atau catatan..."
><template #prepend><q-icon name="search" /></template></q-input></div></div><div v-if="!pendingCards.length" class="text-center q-pa-xl text-grey-6"><q-icon name="verified" size="48px" color="teal-3" /><div class="text-subtitle1 text-weight-bold text-grey-8 q-mt-sm">Semua pembayaran sudah diverifikasi!</div><div class="text-caption">Tidak ada antrean bukti transfer yang menunggu saat ini.</div></div><div v-else-if="!filteredPendingCards.length" class="text-center q-pa-lg text-grey-6 bg-grey-1 rounded-borders">
Tidak ada antrean verifikasi yang cocok dengan pencarian "{{ searchPending }}".
</div><div v-else class="row q-col-gutter-md"><div v-for="item in filteredPendingCards" :key="item.cardKey" class="col-12 col-md-6"><q-card flat bordered :style="item.isBatch ? 'border-radius: 12px; border-left: 4px solid #6d28d9;' : 'border-radius: 12px; border-left: 4px solid #f59e0b;'"><q-card-section><div class="row items-start justify-between"><div><q-badge color="teal-8" class="q-mr-xs">{{ item.no_rumah }}</q-badge><q-badge v-if="item.isBatch" color="deep-purple-7" class="q-mr-xs">RAPEL {{ item.count }} BULAN</q-badge><q-badge color="amber-9">
{{ item.isBatch ? item.periodeLabel : ('Periode ' + formatPeriodeID(item.periode)) }}
</q-badge><div class="text-subtitle1 text-weight-bold text-grey-9 q-mt-xs">{{ item.kepala_keluarga }}</div><div class="text-caption text-grey-6">Diunggah: {{ formatDateID(item.tanggal_upload) }} · Metode: {{ item.metode_bayar || 'Transfer Bank' }}</div></div><div class="text-right"><div class="text-h6 text-weight-bolder text-teal-9 mono-num">{{ formatRupiah(item.total) }}</div><div v-if="item.isBatch" class="text-caption text-deep-purple-8">Gabungan {{ item.count }} bulan</div></div></div><div v-if="item.isBatch" class="q-mt-sm q-pa-xs rounded-borders" style="background:#f5f3ff; border: 1px solid #ddd6fe;"><div class="text-caption text-deep-purple-9 text-weight-bold q-mb-xs">Rincian Bulan Rapel:</div><div class="row q-gutter-xs"><q-badge v-for="p in item.periods" :key="p" color="deep-purple-6" outline>{{ formatPeriodeID(p) }}</q-badge></div></div><div
v-if="item.rekening_tujuan"
class="q-mt-sm q-pa-sm rounded-borders row items-center no-wrap q-gutter-xs"
style="background: var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-border, #99f6e4);"
><q-icon name="account_balance" color="teal-8" size="18px" /><div class="text-caption text-teal-10"><span class="text-weight-medium">Rekening Tujuan:</span><strong class="mono-num q-ml-xs">{{ item.rekening_tujuan }}</strong></div></div><div v-if="item.catatan_warga" class="q-mt-sm q-pa-sm bg-grey-1 rounded-borders text-caption text-grey-8"><strong>Catatan Warga:</strong> {{ item.catatan_warga }}
</div><div v-if="item.catatan_bendahara" class="q-mt-xs q-pa-sm bg-amber-1 rounded-borders text-caption text-amber-10" style="border-left: 3px solid #d97706;"><strong>Catatan Revisi / Bendahara:</strong> {{ item.catatan_bendahara }}
</div><div class="q-mt-md text-center" v-if="item.bukti_url"><template v-if="String(item.bukti_url || '').startsWith('data:image/')"><div class="relative-position inline-block cursor-pointer" @click="openProofPreview(item)"><img :src="item.bukti_url" class="proof-thumb" style="max-height: 220px; cursor: zoom-in;" alt="Bukti transfer" /><q-tooltip>Klik untuk memperbesar / preview bukti transfer</q-tooltip></div></template><div v-else class="q-pa-sm rounded-borders bg-grey-1 text-caption text-grey-8 q-mb-xs" style="border: 1px dashed #cbd5e1;"><q-icon :name="String(item.bukti_url || '').endsWith('/preview') ? 'picture_as_pdf' : 'image'" :color="String(item.bukti_url || '').endsWith('/preview') ? 'red-7' : 'teal-8'" size="22px" class="q-mr-xs" /><span>Lampiran {{ String(item.bukti_url || '').endsWith('/preview') ? 'Dokumen PDF' : 'Foto' }} Bukti Transfer Tersimpan (Private Drive)</span></div><div class="row justify-center q-gutter-xs q-mt-xs"><q-btn unelevated dense no-caps size="sm" color="teal-8" icon="visibility" label="Preview Bukti" class="q-px-sm" @click="openProofPreview(item)" /><q-btn outline dense no-caps size="sm" color="indigo-8" icon="open_in_new" label="Buka Tab Baru" class="q-px-sm" @click="openProofInNewTab(item)" /></div></div><div v-else class="q-mt-md q-pa-sm bg-amber-1 text-amber-10 text-caption rounded-borders"><q-icon name="info" /> Tanpa lampiran gambar (pembayaran tunai / catatan manual).
</div></q-card-section><q-separator /><q-card-actions class="justify-end q-pa-sm q-gutter-sm"><q-btn outline color="negative" icon="close" :label="item.isBatch ? ('Tolak Semua (' + item.count + ' Bln)') : 'Tolak'" @click="openActionDialog(item, 'reject')" /><q-btn unelevated color="positive" icon="check_circle" :label="item.isBatch ? ('Setujui Semua (' + item.count + ' Bln) & Catat Kas') : 'Setujui & Catat Kas'" @click="openActionDialog(item, 'approve')" /></q-card-actions></q-card></div></div></q-tab-panel><q-tab-panel name="history" class="q-pa-md"><div class="row q-col-gutter-sm q-mb-md items-center"><div class="col-12 col-sm-6"><q-input
v-model="searchHistory"
outlined dense clearable
placeholder="Cari no. rumah, nama warga, periode (11-2026), verifikator, atau catatan..."
><template #prepend><q-icon name="search" /></template></q-input></div><div class="col-6 col-sm-3"><q-select
v-model="filterHistoryPeriode"
:options="historyPeriodeOptions"
option-value="value"
option-label="label"
emit-value map-options
outlined dense
label="Filter Periode"
/></div><div class="col-6 col-sm-3"><q-select
v-model="filterHistoryStatus"
:options="['Semua', 'Lunas', 'Ditolak']"
outlined dense
label="Filter Hasil"
/></div></div><div v-if="searchHistory || filterHistoryPeriode || filterHistoryStatus !== 'Semua'" class="text-caption text-grey-7 q-mb-sm">
Menampilkan <strong>{{ filteredHistoryList.length }}</strong> dari {{ historyList.length }} riwayat verifikasi
</div><div v-if="$q.screen.lt.md"><div v-if="!filteredHistoryList.length" class="text-center q-pa-lg text-grey-6"><q-icon name="history" size="40px" color="grey-4" /><div class="text-body2 q-mt-xs">Belum ada riwayat verifikasi pada filter ini.</div></div><div v-else class="q-gutter-sm"><div
v-for="row in filteredHistoryList.slice(0, mobileHistLimit)"
:key="row._row_num || row.id"
class="ipl-mobile-card"
:style="'border-left: 4px solid ' + (row.status === 'Lunas' ? '#16a34a' : '#dc2626') + ';'"
><div class="row items-center justify-between no-wrap q-gutter-xs q-mb-xs"><div class="row items-center q-gutter-xs ellipsis"><q-badge color="teal-8" class="text-weight-bold">{{ row.no_rumah }}</q-badge><span class="text-subtitle2 text-weight-bold text-grey-9 ellipsis">{{ row.kepala_keluarga }}</span></div><div class="row items-center q-gutter-xs no-wrap"><q-badge :color="row.status === 'Lunas' ? 'positive' : 'negative'">{{ row.status }}</q-badge><q-badge v-if="isLegacyApproved(row)" color="amber-9" style="font-size: 10px;">Rek. Lama</q-badge></div></div><div class="row items-center justify-between q-mt-xs"><div class="text-caption text-grey-7">
Periode: <strong class="text-grey-9">{{ formatPeriodeID(row.periode) }}</strong><q-badge v-if="row.batch_id" color="deep-purple-7" class="q-ml-xs" style="font-size: 10px;">Rapel</q-badge></div><div class="text-subtitle2 text-weight-bolder text-teal-9 mono-num">{{ formatRupiah(row.total) }}</div></div><div class="text-caption text-grey-6 q-mt-xs">
{{ row.rekening_tujuan || row.metode_bayar || '-' }} · Verif: {{ row.diverifikasi_oleh || '-' }} ({{ formatDateID(row.tanggal_verifikasi) }})
</div><div v-if="row.catatan_bendahara" class="text-caption text-grey-8 q-mt-xs" style="word-break: break-word;">
Catatan: {{ row.catatan_bendahara }}
</div><div class="row items-center justify-end q-mt-sm q-pt-xs q-gutter-xs" style="border-top: 1px dashed #e2e8f0;"><q-btn v-if="row.bukti_url" outline dense no-caps size="sm" color="indigo-7" icon="image" label="Lihat Bukti" class="q-px-sm" @click="openProofPreview(row)" /><q-btn v-if="row.status === 'Ditolak' && (row.bukti_url || row.bukti_id)" outline dense no-caps size="sm" color="negative" icon="delete_forever" label="Hapus Bukti" class="q-px-sm" :loading="deletingProofId === row.id" @click="confirmDeleteProof(row)" /><q-btn v-if="canRevert" outline dense no-caps size="sm" color="amber-9" icon="undo" label="Revisi" class="q-px-sm" @click="openActionDialog(row, 'revert')" /></div></div><div v-if="filteredHistoryList.length > mobileHistLimit" class="text-center q-pt-sm"><q-btn outline no-caps color="teal-8" size="sm" :label="'Tampilkan lebih banyak (' + (filteredHistoryList.length - mobileHistLimit) + ' lagi)'" @click="mobileHistLimit += 20" /></div></div></div><q-table v-else flat bordered wrap-cells :rows="filteredHistoryList" :columns="histColumns" :row-key="row => row._row_num || row.id" :pagination="{ rowsPerPage: 15 }"><template #body-cell-periode="props"><q-td :props="props" class="no-wrap-cell"><span>{{ formatPeriodeID(props.row.periode) }}</span><q-badge v-if="props.row.batch_id" color="deep-purple-7" class="q-ml-xs" style="font-size:10px">Rapel</q-badge></q-td></template><template #body-cell-rekening_tujuan="props"><q-td :props="props" class="text-caption"><span v-if="props.row.rekening_tujuan" class="text-teal-9 text-weight-medium">{{ props.row.rekening_tujuan }}</span><span v-else class="text-grey-7">{{ props.row.metode_bayar || '-' }}</span></q-td></template><template #body-cell-total="props"><q-td :props="props" class="mono-num no-wrap-cell text-weight-bold">{{ formatRupiah(props.row.total) }}</q-td></template><template #body-cell-status="props"><q-td :props="props" class="no-wrap-cell"><q-badge :color="props.row.status === 'Lunas' ? 'positive' : 'negative'">{{ props.row.status }}</q-badge><q-badge v-if="isLegacyApproved(props.row)" color="amber-9" class="q-ml-xs" style="font-size:10px">
Rek. Lama (Non-Kas)
</q-badge></q-td></template><template #body-cell-tanggal_verifikasi="props"><q-td :props="props" class="no-wrap-cell">{{ formatDateID(props.row.tanggal_verifikasi) }}</q-td></template><template #body-cell-actions="props"><q-td :props="props" class="text-right q-gutter-xs" style="white-space: nowrap;"><q-btn
v-if="props.row.bukti_url"
outline dense size="sm"
color="indigo-7"
icon="image"
label="Bukti"
@click="openProofPreview(props.row)"
><q-tooltip>Preview gambar bukti pembayaran</q-tooltip></q-btn><q-btn
v-if="props.row.status === 'Ditolak' && (props.row.bukti_url || props.row.bukti_id)"
outline dense size="sm"
color="negative"
icon="delete_forever"
label="Hapus Bukti"
:loading="deletingProofId === props.row.id"
@click="confirmDeleteProof(props.row)"
><q-tooltip>Hapus gambar bukti yang ditolak dari aplikasi &amp; Google Drive</q-tooltip></q-btn><q-btn
v-if="canRevert"
outline dense size="sm"
color="amber-9"
icon="undo"
label="Revisi"
@click="openActionDialog(props.row, 'revert')"
><q-tooltip>Batalkan keputusan / kembalikan ke verifikasi ulang</q-tooltip></q-btn></q-td></template></q-table></q-tab-panel></q-tab-panels></q-card><q-dialog v-model="actionDialog" persistent><q-card style="width: 520px; max-width: 95vw;"><q-card-section
:class="actionType === 'approve' ? (approveMode === 'rekening_lama' ? 'bg-amber-9 text-white' : 'bg-positive text-white') : (actionType === 'revert' ? 'bg-amber-9 text-white' : 'bg-negative text-white')"
class="row items-center justify-between"
><div class="text-subtitle1 text-weight-bold">
{{ actionType === 'approve' ? (approveMode === 'rekening_lama' ? 'Setujui Lunas — Rekening Lama (Tanpa Kas Aktif)' : 'Setujui Pembayaran IPL') : (actionType === 'revert' ? 'Revisi / Verifikasi Ulang IPL' : 'Tolak Bukti Pembayaran') }}
</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section><div class="q-mb-md"><div><strong>Rumah {{ selectedItem.no_rumah }}</strong> — {{ selectedItem.kepala_keluarga }}</div><div class="text-caption text-grey-7">
{{ selectedItem.isBatch ? ('Paket Rapel ' + selectedItem.count + ' Bulan (' + selectedItem.periodeLabel + ')') : ('Periode ' + formatPeriodeID(selectedItem.periode)) }} · Nominal {{ formatRupiah(selectedItem.total) }}
<q-badge v-if="actionType === 'revert'" class="q-ml-xs" :color="selectedItem.status === 'Lunas' ? 'positive' : 'negative'">{{ selectedItem.status }}</q-badge></div><div v-if="selectedItem.rekening_tujuan" class="text-caption text-teal-9 text-weight-bold mono-num q-mt-xs"><q-icon name="account_balance" size="14px" class="q-mr-xs" />Tujuan: {{ selectedItem.rekening_tujuan }}
</div><div v-if="selectedItem.catatan_warga" class="text-caption text-grey-8 q-mt-xs"><strong>Catatan Warga:</strong> {{ selectedItem.catatan_warga }}
</div></div><div v-if="actionType === 'approve'" class="q-mb-md"><div v-if="hasLegacyNoteHint" class="q-pa-xs q-px-sm rounded-borders bg-amber-1 text-amber-10 text-caption q-mb-sm" style="border: 1px solid #fcd34d;"><q-icon name="info" size="15px" class="q-mr-xs" />
Catatan warga menyebut <strong>rekening lama</strong>. Pilih opsi <strong>Rekening Lama</strong> di bawah agar tidak menambah saldo rekening aktif.
</div><div class="text-caption text-weight-bold text-grey-8 q-mb-xs">Pilih Pencatatan Saldo Kas:</div><q-option-group
v-model="approveMode"
:options="approveModeOptions"
:color="approveMode === 'rekening_lama' ? 'amber-9' : 'positive'"
dense
class="text-body2"
@update:model-value="onChangeApproveMode"
/></div><q-banner v-if="actionType === 'approve' && approveMode !== 'rekening_lama'" dense rounded class="bg-teal-1 text-teal-10 q-mb-md"><span v-if="selectedItem.isBatch">
Seluruh <strong>{{ selectedItem.count }} bulan</strong> dalam paket rapel akan ditandai <strong>Lunas</strong> dan <strong>1 transaksi Kas Masuk gabungan ({{ formatRupiah(selectedItem.total) }})</strong> akan otomatis tercatat di Buku Kas.
</span><span v-else>
Tagihan akan ditandai <strong>Lunas</strong> dan transaksi <strong>Kas Masuk (IPL Bulanan)</strong> akan otomatis tercatat di Buku Kas.
</span></q-banner><q-banner v-if="actionType === 'approve' && approveMode === 'rekening_lama'" dense rounded class="bg-amber-1 text-amber-10 q-mb-md" style="border: 1px solid #fcd34d;"><template #avatar><q-icon name="account_balance_wallet" color="amber-9" /></template><div>
Tagihan {{ selectedItem.isBatch ? (selectedItem.count + ' bulan rapel') : 'IPL' }} akan ditandai <strong>Lunas</strong> (kwitansi warga tetap terbit),
<strong>TIDAK dicatat ke Buku Kas</strong>, dan <strong>TIDAK menambah saldo rekening aktif</strong>.
</div></q-banner><div v-if="actionType === 'approve' && approveMode === 'rekening_lama'" class="q-mb-md q-gutter-sm"><q-input
v-model="rekeningLamaInfo"
outlined dense
label="Keterangan Rekening Lama (Opsional)"
placeholder="Contoh: BCA 067-056-2395 a.n. Tubagus Muhammad Irhas"
maxlength="120"
/><q-checkbox
v-if="canEditLegacyCard"
v-model="addToLegacyCard"
dense
color="amber-9"
:label="'Sekalian tambahkan ' + formatRupiah(selectedItem.total) + ' ke Kolom Info Saldo Rekening Lama di Laporan Keuangan'"
class="text-caption text-grey-9"
/></div><q-banner v-if="actionType === 'revert' && selectedItem.status === 'Lunas'" dense rounded class="bg-amber-1 text-amber-10 q-mb-md" style="border: 1px solid #fcd34d;"><template #avatar><q-icon name="warning" color="amber-9" /></template>
Status <strong>Lunas</strong> akan dibatalkan<span v-if="selectedItem.kas_id"> dan <strong>transaksi Kas Masuk IPL terkait akan otomatis dihapus</strong> dari Buku Kas agar saldo tetap akurat</span><span v-else> (pembayaran ini sebelumnya bertanda Rekening Lama / Non-Kas, sehingga tidak mengubah Buku Kas)</span>.
<span v-if="selectedItem.batch_id"> (Karena ini bagian dari paket <strong>Rapel</strong>, seluruh bulan dalam paket rapel yang sama akan ikut direvisi agar saldo kas tetap sinkron.)</span></q-banner><q-option-group
v-if="actionType === 'revert'"
v-model="revertTargetStatus"
:options="[
{ label: 'Kembalikan ke Antrean Verifikasi Ulang (bukti lama tetap tersimpan)', value: 'Menunggu Verifikasi' },
{ label: 'Kembalikan ke Belum Bayar (warga perlu unggah bukti ulang)', value: 'Belum Bayar' }
]"
color="amber-9"
dense
class="q-mb-sm text-body2"
@update:model-value="val => { if (val === 'Belum Bayar') deleteProofOnAction = true; else deleteProofOnAction = false; }"
/><q-checkbox
v-if="(actionType === 'reject' || actionType === 'revert') && (selectedItem.bukti_url || selectedItem.bukti_id)"
v-model="deleteProofOnAction"
dense
color="negative"
label="Sekalian hapus file gambar bukti dari aplikasi & Google Drive"
class="text-caption text-negative text-weight-medium q-mb-md"
/><q-input
v-model="catatanBendahara"
outlined dense
type="textarea"
rows="3"
:label="actionType === 'approve' ? 'Catatan Bendahara (Opsional)' : (actionType === 'revert' ? 'Alasan Revisi / Salah Klik (Wajib diisi) *' : 'Alasan Penolakan (Wajib diisi) *')"
:placeholder="actionType === 'approve' ? (approveMode === 'rekening_lama' ? 'Terverifikasi transfer ke rekening lama' : 'Mutasi BCA sesuai') : (actionType === 'revert' ? 'Contoh: Salah klik setujui, bukti transfer perlu dicek ulang' : 'Contoh: Nominal transfer kurang / foto bukti buram')"
/><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat label="Batal" v-close-popup /><q-btn
unelevated
:color="actionType === 'approve' ? (approveMode === 'rekening_lama' ? 'amber-9' : 'positive') : (actionType === 'revert' ? 'amber-9' : 'negative')"
:label="actionType === 'approve' ? (approveMode === 'rekening_lama' ? 'Konfirmasi Lunas (Tanpa Kas)' : 'Konfirmasi Lunas & Catat Kas') : (actionType === 'revert' ? 'Ya, Revisi Sekarang' : 'Tolak Bukti')"
:loading="saving"
@click="submitVerify"
/></div></q-card-section></q-card></q-dialog><q-dialog v-model="proofDialog" :maximized="$q.screen.lt.sm"><q-card style="width: 820px; max-width: 96vw;"><q-card-section class="bg-teal-9 text-white row items-center justify-between no-wrap q-py-sm"><div class="ellipsis q-pr-sm"><div class="text-subtitle1 text-weight-bold ellipsis">
Bukti Bayar · Rumah {{ proofItem.no_rumah }} ({{ proofItem.kepala_keluarga }})
</div><div class="text-caption text-teal-2">
{{ proofItem.isBatch ? ('Rapel ' + proofItem.count + ' Bulan: ' + proofItem.periodeLabel) : ('Periode ' + formatPeriodeID(proofItem.periode)) }}
· {{ formatRupiah(proofItem.total) }}
<span v-if="proofItem.rekening_tujuan"> · {{ proofItem.rekening_tujuan }}</span></div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><div class="bg-grey-2 q-px-md q-py-xs row items-center justify-between q-gutter-xs" style="border-bottom: 1px solid #e2e8f0;"><div class="row items-center q-gutter-xs" v-if="!proofItem._loading && !proofItem._error && proofItem._resolvedUrl && !proofItem._isPdf"><q-btn outline dense size="sm" color="grey-8" icon="zoom_out" @click="zoomProof(-0.25)" :disable="proofZoom <= 0.5"><q-tooltip>Perkecil</q-tooltip></q-btn><q-btn flat dense size="sm" color="teal-9" :label="Math.round(proofZoom * 100) + '%'" @click="resetProofView"><q-tooltip>Reset ukuran 100%</q-tooltip></q-btn><q-btn outline dense size="sm" color="grey-8" icon="zoom_in" @click="zoomProof(0.25)" :disable="proofZoom >= 3"><q-tooltip>Perbesar</q-tooltip></q-btn><q-btn outline dense size="sm" color="grey-8" icon="rotate_right" label="Putar" @click="rotateProof" /></div><div v-else class="text-caption text-grey-7">
{{ proofItem._loading ? 'Memuat dokumen terenkripsi...' : (proofItem._isPdf ? 'Pratinjau Dokumen PDF' : 'Pratinjau Bukti Pembayaran') }}
</div><div class="row items-center q-gutter-xs"><q-btn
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
alt="Preview Bukti Transfer"
@click="proofZoom = proofZoom > 1 ? 1 : 2"
:style="proofZoom > 1
? { height: Math.round(68 * proofZoom) + 'vh', width: 'auto', maxWidth: 'none', borderRadius: '8px', background: '#fff', cursor: 'zoom-out', transform: proofRotate ? ('rotate(' + proofRotate + 'deg)') : 'none', transition: 'all 0.2s ease' }
: { maxWidth: '100%', maxHeight: '66vh', objectFit: 'contain', borderRadius: '8px', background: '#fff', cursor: 'zoom-in', transform: 'scale(' + proofZoom + ') rotate(' + proofRotate + 'deg)', transition: 'all 0.2s ease' }"
/></q-card-section><q-card-actions class="bg-white q-pa-sm justify-between" style="border-top: 1px solid #e2e8f0;"><div class="text-caption text-grey-7" v-if="proofItem.catatan_warga"><strong>Catatan Warga:</strong> {{ proofItem.catatan_warga }}
</div><div v-else></div><div class="row q-gutter-xs"><template v-if="String(proofItem.status || '').trim() === 'Menunggu Verifikasi'"><q-btn outline dense color="negative" icon="close" label="Tolak" @click="verifyFromPreview('reject')" /><q-btn unelevated dense color="positive" icon="check_circle" label="Setujui" @click="verifyFromPreview('approve')" /></template><q-btn flat dense label="Tutup" color="grey-8" v-close-popup /></div></q-card-actions></q-card></q-dialog></div>
`,
setup(props, { emit }) {
const { ref, computed, onMounted } = Vue;
const $q = Quasar.useQuasar();
const tab = ref('pending');
const loading = ref(false);
const saving = ref(false);
const allRows = ref([]);
const searchPending = ref('');
const searchHistory = ref('');
const filterHistoryStatus = ref('Semua');
const filterHistoryPeriode = ref('');
const mobileHistLimit = ref(20);
const actionDialog = ref(false);
const actionType = ref('approve');
const selectedItem = ref({});
const catatanBendahara = ref('');
const revertTargetStatus = ref('Menunggu Verifikasi');
const deleteProofOnAction = ref(false);
const deletingProofId = ref('');
const approveMode = ref('catat_kas');
const rekeningLamaInfo = ref('');
const addToLegacyCard = ref(false);
const approveModeOptions = [
{ value: 'catat_kas', label: 'Catat ke Kas Rekening Aktif (menambah saldo Buku Kas)' },
{ value: 'rekening_lama', label: 'Transfer ke Rekening Lama (Lunas SAJA — TANPA tambah saldo Kas Rekening Aktif)' }
];
const canEditLegacyCard = computed(() => {
const r = String((props.user && props.user.role) || '').trim().toLowerCase();
const lbl = String((props.user && props.user.role_label) || '').trim().toLowerCase();
return r === 'superadmin' || r === 'ketua_rt' || lbl === 'ketua rt';
});
const hasLegacyNoteHint = computed(() => {
const txt = String((selectedItem.value && selectedItem.value.catatan_warga) || '').toLowerCase();
return /rek(?:ening)?\s*lama|pengurus\s*lama|rt\s*lama/.test(txt);
});
function isLegacyApproved(row) {
if (!row || String(row.status || '').trim() !== 'Lunas') return false;
const rek = String(row.rekening_tujuan || '').toLowerCase();
return !String(row.kas_id || '').trim() || rek.indexOf('rekening lama') !== -1;
}
function onChangeApproveMode(val) {
if (val === 'rekening_lama') {
if (!catatanBendahara.value || catatanBendahara.value === 'Mutasi rekening terkonfirmasi') {
catatanBendahara.value = 'Terverifikasi transfer ke rekening lama (tidak masuk saldo kas rekening aktif)';
}
} else {
if (catatanBendahara.value.indexOf('rekening lama') !== -1) {
catatanBendahara.value = 'Mutasi rekening terkonfirmasi';
}
}
}
const proofDialog = ref(false);
const proofItem = ref({});
const proofZoom = ref(1);
const proofRotate = ref(0);
const canRevert = computed(() => {
if (!props.user) return false;
if (props.user.role === 'superadmin') return true;
const cfg = SiwargaAPI.parseMenuConfig(props.settings || {});
const allowed = (cfg._permissions && Array.isArray(cfg._permissions.verif_revisi_roles))
? cfg._permissions.verif_revisi_roles
: ['superadmin', 'admin', 'bendahara'];
const eff = SiwargaAPI.getEffectiveRole(props.user, props.settings || {});
return allowed.indexOf(props.user.role) !== -1 || allowed.indexOf(eff) !== -1;
});
const pendingList = computed(() => allRows.value.filter(r => String(r.status || '').trim() === 'Menunggu Verifikasi'));
const pendingCards = computed(() => {
const grouped = {};
const singles = [];
pendingList.value.forEach(r => {
if (r.batch_id) {
if (!grouped[r.batch_id]) grouped[r.batch_id] = [];
grouped[r.batch_id].push(r);
} else {
singles.push(r);
}
});
const cards = [];
Object.keys(grouped).forEach(bid => {
const list = grouped[bid].slice().sort((a, b) => String(a.periode || '').localeCompare(String(b.periode || '')));
if (list.length === 1) {
cards.push(Object.assign({ cardKey: list[0].id, isBatch: false, count: 1 }, list[0]));
} else {
const first = list[0];
const last = list[list.length - 1];
const totalSum = list.reduce((s, x) => s + Number(x.total || x.nominal || 0), 0);
const periods = list.map(x => x.periode);
cards.push(Object.assign({}, first, {
cardKey: 'BATCH-' + bid,
isBatch: true,
batch_id: bid,
count: list.length,
periods: periods,
periodeLabel: SiwargaAPI.formatPeriodsSummary(periods, false),
total: totalSum
}));
}
});
singles.forEach(r => {
cards.push(Object.assign({ cardKey: r.id, isBatch: false, count: 1 }, r));
});
return cards;
});
const filteredPendingCards = computed(() => {
const q = String(searchPending.value || '').trim().toLowerCase();
if (!q) return pendingCards.value;
return pendingCards.value.filter(item => {
const fields = [
item.no_rumah,
item.kepala_keluarga,
item.periode,
SiwargaAPI.formatPeriodeID(item.periode),
item.periodeLabel,
item.rekening_tujuan,
item.metode_bayar,
item.catatan_warga,
item.catatan_bendahara
];
return fields.some(v => String(v || '').toLowerCase().includes(q));
});
});
const historyList = computed(() => allRows.value.filter(r => {
const s = String(r.status || '').trim().toLowerCase();
return s === 'lunas' || s === 'ditolak';
}));
const historyPeriodeOptions = computed(() => {
const set = {};
historyList.value.forEach(r => {
if (r.periode) set[String(r.periode)] = true;
});
const list = Object.keys(set).sort().reverse().map(ym => ({
value: ym,
label: SiwargaAPI.formatPeriodeID(ym)
}));
return [{ value: '', label: 'Semua Periode' }].concat(list);
});
const filteredHistoryList = computed(() => {
const q = String(searchHistory.value || '').trim().toLowerCase();
return historyList.value.filter(r => {
if (filterHistoryStatus.value !== 'Semua' && String(r.status || '').trim() !== filterHistoryStatus.value) return false;
if (filterHistoryPeriode.value && String(r.periode || '').trim() !== filterHistoryPeriode.value) return false;
if (!q) return true;
const fields = [
r.no_rumah,
r.kepala_keluarga,
r.periode,
SiwargaAPI.formatPeriodeID(r.periode),
r.rekening_tujuan,
r.metode_bayar,
r.diverifikasi_oleh,
r.catatan_bendahara,
r.status,
SiwargaAPI.formatDateID(r.tanggal_verifikasi)
];
return fields.some(v => String(v || '').toLowerCase().includes(q));
});
});
const histColumns = [
{ name: 'periode', label: 'Periode', field: 'periode', align: 'left', sortable: true, format: val => SiwargaAPI.formatPeriodeID(val) },
{ name: 'no_rumah', label: 'Rumah', field: 'no_rumah', align: 'left', sortable: true },
{ name: 'kepala_keluarga', label: 'Warga', field: 'kepala_keluarga', align: 'left', sortable: true },
{ name: 'rekening_tujuan', label: 'Rekening Tujuan', field: 'rekening_tujuan', align: 'left' },
{ name: 'total', label: 'Nominal', field: 'total', align: 'right', sortable: true },
{ name: 'status', label: 'Hasil', field: 'status', align: 'center', sortable: true },
{ name: 'diverifikasi_oleh', label: 'Verifikator', field: 'diverifikasi_oleh', align: 'left' },
{ name: 'tanggal_verifikasi', label: 'Tanggal', field: 'tanggal_verifikasi', align: 'center', sortable: true, format: val => SiwargaAPI.formatDateID(val) },
{ name: 'catatan_bendahara', label: 'Catatan', field: 'catatan_bendahara', align: 'left' },
{ name: 'actions', label: 'Aksi', field: 'id', align: 'right' }
];
async function loadData() {
loading.value = true;
try {
allRows.value = await SiwargaAPI.call('getTagihanIpl', { periode: 'ALL' }) || [];
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
loading.value = false;
}
}
async function openProofPreview(item) {
const rawUrl = String((item && (item._origBuktiUrl || item.bukti_url)) || '').trim();
const isDirectData = rawUrl.startsWith('data:');
const isDirectPdf = rawUrl.startsWith('data:application/pdf');
proofItem.value = Object.assign({}, item || {}, {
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
if (!isDirectData && item && (item.bukti_id || rawUrl)) {
try {
const res = await SiwargaAPI.fetchPrivateDriveFile(item.bukti_id, rawUrl);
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
async function openProofInNewTab(item) {
if (!item) return;
try {
const rawUrl = String(item._origBuktiUrl || item.bukti_url || '').trim();
await SiwargaAPI.openPrivateDriveFile(item.bukti_id, rawUrl, 'Bukti Bayar · Rumah ' + (item.no_rumah || '-'));
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal membuka dokumen bukti.' });
}
}
function zoomProof(delta) {
const next = Math.round((proofZoom.value + delta) * 100) / 100;
proofZoom.value = Math.max(0.5, Math.min(3, next));
}
function rotateProof() {
proofRotate.value = (proofRotate.value + 90) % 360;
}
function resetProofView() {
proofZoom.value = 1;
proofRotate.value = 0;
}
function verifyFromPreview(type) {
const target = proofItem.value;
proofDialog.value = false;
openActionDialog(target, type);
}
function openActionDialog(item, type) {
selectedItem.value = item;
actionType.value = type;
revertTargetStatus.value = 'Menunggu Verifikasi';
deleteProofOnAction.value = type === 'reject';
const noteLow = String((item && item.catatan_warga) || '').toLowerCase();
const looksLegacy = type === 'approve' && /rek(?:ening)?\s*lama|pengurus\s*lama|rt\s*lama/.test(noteLow);
approveMode.value = looksLegacy ? 'rekening_lama' : 'catat_kas';
rekeningLamaInfo.value = '';
addToLegacyCard.value = false;
catatanBendahara.value = type === 'approve'
? (looksLegacy ? 'Terverifikasi transfer ke rekening lama (tidak masuk saldo kas rekening aktif)' : 'Mutasi rekening terkonfirmasi')
: '';
actionDialog.value = true;
}
async function submitVerify() {
if ((actionType.value === 'reject' || actionType.value === 'revert') && !catatanBendahara.value.trim()) {
$q.notify({ type: 'warning', message: actionType.value === 'revert' ? 'Mohon isi alasan revisi.' : 'Mohon isi alasan penolakan.' });
return;
}
saving.value = true;
try {
const isSkipKas = actionType.value === 'approve' && approveMode.value === 'rekening_lama';
const res = await SiwargaAPI.call('verifyIplPayment', {
tagihan_id: selectedItem.value.id,
row_num: selectedItem.value._row_num || 0,
no_rumah: selectedItem.value.no_rumah || '',
periode: selectedItem.value.periode || '',
kk_id: selectedItem.value.kk_id || '',
batch_id: selectedItem.value.isBatch ? selectedItem.value.batch_id : (actionType.value === 'revert' && selectedItem.value.batch_id ? selectedItem.value.batch_id : ''),
action: actionType.value,
target_status: revertTargetStatus.value,
delete_proof: (actionType.value === 'reject' || actionType.value === 'revert') && Boolean(deleteProofOnAction.value),
catatan_bendahara: catatanBendahara.value,
skip_kas: isSkipKas,
rekening_lama_info: isSkipKas ? rekeningLamaInfo.value : '',
add_to_legacy_card: isSkipKas && canEditLegacyCard.value && Boolean(addToLegacyCard.value)
});
if (res && res.report_extra_cards_json) {
emit('settings-updated', { report_extra_cards_json: res.report_extra_cards_json });
}
const cnt = (res && res.updatedCount && res.updatedCount > 1) ? (' (' + res.updatedCount + ' bulan)') : '';
const emailNote = (res && res.emailResult && res.emailResult.sent)
? (' Notifikasi email terkirim ke ' + res.emailResult.to + '.')
: '';
const driveNote = (res && res.drive_trashed) ? ' (File bukti di Google Drive ikut dihapus.)' : '';
const msg = actionType.value === 'approve'
? (isSkipKas
? ('Pembayaran' + cnt + ' disetujui Lunas (Rekening Lama — TIDAK menambah saldo Kas Rekening Aktif)!' + emailNote)
: ('Pembayaran' + cnt + ' disetujui Lunas & otomatis tercatat di Kas Masuk!' + emailNote))
: (actionType.value === 'revert'
? ('Verifikasi' + cnt + ' direvisi: dikembalikan ke status ' + revertTargetStatus.value + '.' + driveNote)
: ('Bukti' + cnt + ' ditolak. Warga dapat mengunggah ulang bukti pembayaran.' + driveNote + emailNote));
$q.notify({ type: 'positive', message: msg });
actionDialog.value = false;
emit('refresh-badges');
if (actionType.value === 'revert' && revertTargetStatus.value === 'Menunggu Verifikasi') {
tab.value = 'pending';
}
await loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
if (err && err.message && /berstatus|direvisi|verifikasi/i.test(err.message)) {
loadData();
}
} finally {
saving.value = false;
}
}
function confirmDeleteProof(row) {
if (!row || !row.id) return;
$q.dialog({
title: 'Hapus Gambar Bukti & File Drive?',
message: 'Hapus gambar bukti pembayaran Rumah ' + (row.no_rumah || '-') + ' (' + SiwargaAPI.formatPeriodeID(row.periode) + ') dari aplikasi dan pindahkan file aslinya ke Sampah (Trash) Google Drive?',
cancel: { label: 'Batal', flat: true },
ok: { label: 'Ya, Hapus Bukti', color: 'negative', unelevated: true },
persistent: true
}).onOk(async () => {
deletingProofId.value = row.id;
try {
const res = await SiwargaAPI.call('deleteBuktiIpl', { tagihan_id: row.id });
const driveNote = res && res.drive_trashed ? ' & file di Google Drive ikut dihapus.' : '.';
$q.notify({ type: 'positive', message: 'Bukti pembayaran berhasil dihapus' + driveNote });
emit('refresh-badges');
await loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
deletingProofId.value = '';
}
});
}
onMounted(loadData);
return {
tab, loading, saving, canRevert, pendingList, pendingCards, filteredPendingCards,
historyList, filteredHistoryList, historyPeriodeOptions, histColumns,
searchPending, searchHistory, filterHistoryStatus, filterHistoryPeriode, mobileHistLimit,
actionDialog, actionType, selectedItem, catatanBendahara, revertTargetStatus, deleteProofOnAction, deletingProofId,
approveMode, approveModeOptions, rekeningLamaInfo, addToLegacyCard, canEditLegacyCard, hasLegacyNoteHint, isLegacyApproved, onChangeApproveMode,
proofDialog, proofItem, proofZoom, proofRotate,
loadData, openActionDialog, submitVerify, confirmDeleteProof, openProofPreview, openProofInNewTab, zoomProof, rotateProof, resetProofView, verifyFromPreview,
formatRupiah: SiwargaAPI.formatRupiah, formatDateID: SiwargaAPI.formatDateID, formatPeriodeID: SiwargaAPI.formatPeriodeID
};
}
};