window.CompFinanceReport = {
props: ['user', 'settings'],
emits: ['settings-updated'],
template: `
<div><div class="row items-center justify-between q-mb-md q-col-gutter-sm no-print"><div class="col-12 col-lg"><div class="text-subtitle1 text-md-h6 text-weight-bold text-grey-9">Buku Kas &amp; Laporan Keuangan RT</div><div class="text-caption text-grey-6">Buku Kas Umum dengan saldo berjalan (running balance), rekap per pos kategori, ekspor PDF/CSV, dan cetak laporan</div></div><div class="col-12 col-lg-auto"><div class="row wrap q-gutter-xs"><q-btn
v-if="canManageExtraCards"
outline
no-caps
color="amber-9"
icon="account_balance_wallet"
label="Info Saldo Rek. Lama"
@click="openExtraCardsDialog"
><q-badge v-if="activeExtraCards.length" color="amber-9" class="q-ml-xs">{{ activeExtraCards.length }}</q-badge></q-btn><q-btn
v-if="canManageSignatures"
outline
no-caps
color="deep-purple-7"
icon="draw"
label="TTD & Stempel"
@click="openSigDialog"
/><q-btn unelevated color="red-7" icon="picture_as_pdf" label="Export PDF" :loading="exportingPdf" @click="exportPdf" /><q-btn outline color="teal-8" icon="download" label="Export CSV" @click="exportCsv" /><q-btn outline color="grey-8" icon="print" label="Cetak" @click="printReport" /></div></div></div><q-card flat class="surface-card q-pa-md q-mb-md no-print"><div class="row q-col-gutter-sm items-center"><div class="col-12 col-md-auto"><q-btn-toggle
v-model="filterMode"
unelevated dense no-caps
toggle-color="teal-8"
color="grey-2"
text-color="grey-9"
:options="[
{ label: 'Per Bulan', value: 'month', icon: 'calendar_month' },
{ label: 'Rentang Tanggal', value: 'range', icon: 'date_range' },
{ label: 'Semua Periode', value: 'all', icon: 'all_inclusive' }
]"
@update:model-value="onChangeFilterMode"
/></div><template v-if="filterMode === 'month'"><div class="col-12 col-sm-7 col-md-5"><siwarga-month-picker
v-model="selectedPeriode"
label="Pilih Bulan Laporan"
:allow-all="false"
@update:model-value="loadReport"
/></div><div class="col-12 col-sm-5 col-md-auto row q-gutter-xs"><q-btn outline color="teal-8" icon="today" label="Bulan Ini" @click="goCurrentMonth" :loading="loading" /></div></template><template v-else-if="filterMode === 'range'"><div class="col-6 col-sm-3"><q-input v-model="filters.startDate" type="date" outlined dense label="Dari Tanggal" /></div><div class="col-6 col-sm-3"><q-input v-model="filters.endDate" type="date" outlined dense label="Sampai Tanggal" /></div><div class="col-12 col-sm-auto row q-gutter-xs"><q-btn unelevated color="teal-8" icon="filter_alt" label="Terapkan" @click="loadReport" :loading="loading" /></div></template><template v-else><div class="col-12 col-sm text-caption text-grey-7">
Menampilkan seluruh mutasi kas sejak awal pembukuan (termasuk alokasi rapel seluruh bulan).
</div></template></div></q-card><q-card flat class="surface-card q-pa-sm q-pa-md-lg"><div class="row items-center no-wrap q-pb-md q-mb-md" style="border-bottom: 2px solid var(--siwarga-primary, #0f766e);"><div style="width: 56px;" class="row justify-center gt-xs"><siwarga-logo :src="settings.logo_url" :size="48" variant="color" /></div><div class="col text-center"><div class="text-subtitle1 text-md-h6 text-weight-bolder text-teal-10">LAPORAN BUKU KAS KEUANGAN {{ settings.nama_rt }}</div><div class="text-caption text-md-subtitle2 text-grey-8">{{ settings.nama_lingkungan }} · {{ settings.kelurahan }}</div><div class="text-caption text-grey-7 text-weight-medium">
Periode: {{ activePeriodLabel }}
</div></div><div style="width: 56px;" class="gt-xs"></div></div><div class="report-summary-grid q-mb-md" :class="{ 'has-extra-cards': activeExtraCards.length > 0 }"><div class="q-pa-sm q-pa-sm-md rounded-borders bg-grey-1" style="border: 1px solid #e2e8f0;"><div class="text-caption text-grey-7">Saldo Awal</div><div class="text-body1 text-sm-subtitle1 text-weight-bold text-grey-9 mono-num q-mt-xs">{{ formatRupiah(report.saldoAwalPeriode) }}</div></div><div class="q-pa-sm q-pa-sm-md rounded-borders" style="background:#ecfdf5; border: 1px solid #bbf7d0;"><div class="text-caption text-positive text-weight-medium">Penerimaan IPL Bulan Berjalan</div><div class="text-body1 text-sm-subtitle1 text-weight-bold text-positive mono-num q-mt-xs">
{{ report.totalMasukIpl > 0 ? ('+ ' + formatRupiah(report.totalMasukIpl)) : 'Rp 0' }}
</div><div class="text-grey-7 q-mt-xs" style="font-size: 11px; line-height: 1.3;">
Khusus IPL bulanan periode ini
</div></div><div class="q-pa-sm q-pa-sm-md rounded-borders" style="background:#eff6ff; border: 1px solid #bfdbfe;"><div class="text-caption text-blue-9 text-weight-medium">Pemasukan Lainnya</div><div class="text-body1 text-sm-subtitle1 text-weight-bold text-blue-9 mono-num q-mt-xs">
{{ report.totalMasukNonIpl > 0 ? ('+ ' + formatRupiah(report.totalMasukNonIpl)) : 'Rp 0' }}
</div><div v-if="nonIplCategoriesLabel" class="text-blue-8 q-mt-xs" style="font-size: 11px; line-height: 1.3;">
{{ nonIplCategoriesLabel }}
</div></div><div class="q-pa-sm q-pa-sm-md rounded-borders" style="background:#f5f3ff; border: 1px solid #ddd6fe;"><div class="text-caption text-deep-purple-8 text-weight-medium">Deposit IPL</div><div class="text-body1 text-sm-subtitle1 text-weight-bold text-deep-purple-9 mono-num q-mt-xs">
{{ report.deferredFutureTotal > 0 ? ('+ ' + formatRupiah(report.deferredFutureTotal)) : 'Rp 0' }}
</div><div v-if="report.deferredFutureTotal > 0" class="text-deep-purple-7 q-mt-xs" style="font-size: 11px; line-height: 1.3;">
Periode {{ formatFuturePeriods(report.deferredFuturePeriods) }}
</div></div><div class="q-pa-sm q-pa-sm-md rounded-borders" style="background:#fff7ed; border: 1px solid #fed7aa;"><div class="text-caption text-deep-orange-8 text-weight-medium">Pengeluaran Bulan Berjalan</div><div class="text-body1 text-sm-subtitle1 text-weight-bold text-deep-orange-8 mono-num q-mt-xs">
{{ report.totalKeluar > 0 ? ('- ' + formatRupiah(report.totalKeluar)) : 'Rp 0' }}
</div></div><div class="q-pa-sm q-pa-sm-md rounded-borders report-summary-final" style="background:var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-border, #99f6e4);"><div class="text-caption text-teal-9 text-weight-bold">Saldo Akhir</div><div class="text-subtitle1 text-sm-h6 text-weight-bolder text-teal-9 mono-num q-mt-xs">{{ formatRupiah(report.saldoAkhir) }}</div><div v-if="report.deferredFutureTotal > 0" class="text-teal-8 q-mt-xs" style="font-size: 11px; line-height: 1.3;">
Kas Riil (+Deposit): <strong class="mono-num">{{ formatRupiah(report.saldoKasPerPeriode || report.saldoKasRiil) }}</strong></div></div><div
v-for="ec in activeExtraCards"
:key="ec.id"
class="q-pa-sm q-pa-sm-md rounded-borders"
:style="extraCardStyle(ec.theme)"
><div class="row items-start justify-between no-wrap q-gutter-xs"><div class="text-caption text-weight-bold" :class="extraCardTitleClass(ec.theme)" style="line-height: 1.25;">
{{ ec.judul }}
</div><q-btn
v-if="canManageExtraCards"
flat round dense size="xs" icon="edit"
:color="extraCardBtnColor(ec.theme)"
class="no-print"
@click="openExtraCardsDialog"
><q-tooltip>Edit Kolom Info Saldo Rekening Lama</q-tooltip></q-btn></div><div v-if="ec.nominal > 0" class="text-body1 text-sm-subtitle1 text-weight-bold mono-num q-mt-xs" :class="extraCardValueClass(ec.theme)">
{{ formatRupiah(ec.nominal) }}
</div><div v-if="ec.keterangan" class="q-mt-xs" :class="extraCardSubClass(ec.theme)" style="font-size: 11px; line-height: 1.35;">
{{ ec.keterangan }}
</div><div v-else class="text-grey-7 q-mt-xs" style="font-size: 10.5px; line-height: 1.3;">
Info tambahan di luar mutasi kas berjalan
</div></div></div><q-banner
v-if="report.deferredFutureTotal > 0"
dense rounded
class="q-mb-md text-caption"
style="background:#f5f3ff; border: 1px solid #ddd6fe; color:#4c1d95;"
><template #avatar><q-icon name="event_repeat" color="deep-purple-7" size="22px" /></template><div><strong>Info Deposit IPL</strong> sebesar
<strong class="mono-num">{{ formatRupiah(report.deferredFutureTotal) }}</strong>
({{ formatFuturePeriods(report.deferredFuturePeriods) }}) yang otomatis dialokasikan pada bulan masing-masing.
Total <strong>Saldo Kas Riil di Rekening</strong> sebesar:
<strong class="mono-num text-teal-9">{{ formatRupiah(report.saldoKasPerPeriode || report.saldoKasRiil) }}</strong>.
</div></q-banner><div class="text-subtitle1 text-weight-bold text-grey-9 q-mb-sm">Buku Kas Umum (Mutasi &amp; Saldo Berjalan)</div><div class="lt-md no-print q-gutter-sm"><div class="q-pa-sm rounded-borders bg-grey-2 row items-center justify-between text-weight-bold"><span class="text-caption text-grey-8">Saldo Awal Periode</span><span class="text-body2 mono-num text-grey-9">{{ formatRupiah(report.saldoAwalPeriode) }}</span></div><div v-if="loading" class="text-center q-pa-md"><q-spinner color="teal-8" size="28px" /></div><div v-else-if="!(report.ledger && report.ledger.length)" class="text-center q-pa-md text-caption text-grey-6">
Belum ada mutasi transaksi pada rentang tanggal ini.
</div><div
v-else
v-for="row in report.ledger"
:key="row.id"
class="ipl-mobile-card"
:style="row.debit > 0 ? 'border-left: 4px solid #16a34a;' : 'border-left: 4px solid #ea580c;'"
><div class="row items-center justify-between no-wrap q-gutter-xs q-mb-xs"><div class="row items-center q-gutter-xs ellipsis"><q-badge :color="row.debit > 0 ? 'positive' : 'deep-orange-7'">{{ row.debit > 0 ? 'Masuk' : 'Keluar' }}</q-badge><span class="text-caption text-grey-7 text-weight-medium">{{ formatDateID(row.tanggal) }}</span></div><div class="text-subtitle2 text-weight-bolder mono-num" :class="row.debit > 0 ? 'text-positive' : 'text-negative'">
{{ row.debit > 0 ? ('+ ' + formatRupiah(row.debit)) : ('- ' + formatRupiah(row.kredit)) }}
</div></div><div class="text-caption text-teal-9 text-weight-bold">{{ row.kategori }}</div><div class="text-body2 text-grey-9 q-mt-xs" style="line-height: 1.4; word-break: break-word;">
{{ row.deskripsi }}
</div><div class="row items-center justify-between q-mt-sm q-pt-xs" style="border-top: 1px dashed #e2e8f0;"><span class="text-caption text-grey-6">Saldo Berjalan</span><span class="text-body2 text-weight-bolder text-teal-10 mono-num">{{ formatRupiah(row.saldo_berjalan) }}</span></div></div><div class="q-pa-md rounded-borders bg-teal-1 text-teal-10" style="border: 1px solid var(--siwarga-primary-border, #99f6e4);"><div class="text-caption text-weight-bolder text-uppercase q-mb-xs">Total Mutasi &amp; Saldo Akhir</div><div class="row justify-between text-caption"><span>Total Masuk (Debit)</span><strong class="mono-num text-positive">+ {{ formatRupiah(report.totalMasuk) }}</strong></div><div class="row justify-between text-caption q-mt-xs"><span>Total Keluar (Kredit)</span><strong class="mono-num text-negative">- {{ formatRupiah(report.totalKeluar) }}</strong></div><q-separator class="q-my-xs" /><div class="row justify-between text-subtitle2 text-weight-bolder"><span>Saldo Akhir</span><span class="mono-num">{{ formatRupiah(report.saldoAkhir) }}</span></div></div></div><div class="gt-sm print-force-show"><q-table
flat
bordered
wrap-cells
:rows="report.ledger"
:columns="ledgerColumns"
row-key="id"
:loading="loading"
:rows-per-page-options="[0]"
hide-pagination
><template #body-cell-tanggal="props"><q-td :props="props" class="no-wrap-cell">{{ formatDateID(props.row.tanggal) }}</q-td></template><template #top-row><q-tr class="bg-grey-1 text-weight-bold"><q-td colspan="5">Saldo Awal Periode</q-td><q-td class="text-right mono-num no-wrap-cell">{{ formatRupiah(report.saldoAwalPeriode) }}</q-td></q-tr></template><template #body-cell-debit="props"><q-td :props="props" class="mono-num no-wrap-cell text-positive text-weight-medium">
{{ props.row.debit > 0 ? formatRupiah(props.row.debit) : '-' }}
</q-td></template><template #body-cell-kredit="props"><q-td :props="props" class="mono-num no-wrap-cell text-negative text-weight-medium">
{{ props.row.kredit > 0 ? formatRupiah(props.row.kredit) : '-' }}
</q-td></template><template #body-cell-saldo_berjalan="props"><q-td :props="props" class="mono-num no-wrap-cell text-weight-bold text-teal-10">
{{ formatRupiah(props.row.saldo_berjalan) }}
</q-td></template><template #bottom-row><q-tr class="bg-teal-1 text-weight-bolder text-teal-10"><q-td colspan="3">TOTAL MUTASI &amp; SALDO AKHIR</q-td><q-td class="text-right mono-num">{{ formatRupiah(report.totalMasuk) }}</q-td><q-td class="text-right mono-num">{{ formatRupiah(report.totalKeluar) }}</q-td><q-td class="text-right mono-num">{{ formatRupiah(report.saldoAkhir) }}</q-td></q-tr></template></q-table></div><div class="row q-col-gutter-md q-mt-lg"><div class="col-12 col-md-6"><div class="text-subtitle2 text-weight-bold text-positive q-mb-sm">Rekap Pemasukan per Kategori</div><q-list bordered separator class="rounded-borders"><q-item v-for="(val, cat) in report.perKategoriMasuk" :key="cat" dense><q-item-section>{{ cat }}</q-item-section><q-item-section side class="text-positive text-weight-bold mono-num">{{ formatRupiah(val) }}</q-item-section></q-item><q-item v-if="!Object.keys(report.perKategoriMasuk || {}).length" dense><q-item-section class="text-grey-6">Tidak ada pemasukan pada periode ini.</q-item-section></q-item></q-list></div><div class="col-12 col-md-6"><div class="text-subtitle2 text-weight-bold text-deep-orange-8 q-mb-sm">Rekap Pengeluaran per Kategori</div><q-list bordered separator class="rounded-borders"><q-item v-for="(val, cat) in report.perKategoriKeluar" :key="cat" dense><q-item-section>{{ cat }}</q-item-section><q-item-section side class="text-negative text-weight-bold mono-num">{{ formatRupiah(val) }}</q-item-section></q-item><q-item v-if="!Object.keys(report.perKategoriKeluar || {}).length" dense><q-item-section class="text-grey-6">Tidak ada pengeluaran pada periode ini.</q-item-section></q-item></q-list></div></div><div class="q-mt-xl"><div v-if="canManageSignatures" class="row justify-end q-mb-sm no-print"><q-btn
flat
dense
no-caps
size="sm"
color="deep-purple-7"
icon="draw"
label="Upload / Atur TTD & Stempel"
@click="openSigDialog"
/></div><div class="row q-col-gutter-md text-center items-end"><div class="col-6 report-sig-half"><div class="text-caption text-grey-7">Diperiksa oleh,</div><div class="text-body2 text-weight-bold">Sekretaris {{ settings.nama_rt }}</div><div class="row items-center justify-center no-wrap q-gutter-sm q-my-xs" style="min-height: 84px;"><img
v-if="settings.ttd_sekretaris_rt_url"
:src="settings.ttd_sekretaris_rt_url"
alt="TTD Sekretaris 1 RT"
:style="sigReportImgStyle('sekretaris', Boolean(settings.ttd_sekretaris_rt_url && settings.ttd_sekretaris2_rt_url))"
/><img
v-if="settings.ttd_sekretaris2_rt_url"
:src="settings.ttd_sekretaris2_rt_url"
alt="TTD Sekretaris 2 RT"
:style="sigReportImgStyle('sekretaris2', Boolean(settings.ttd_sekretaris_rt_url && settings.ttd_sekretaris2_rt_url))"
/></div><div class="text-body2 text-weight-bold"><u>{{ combinedSekretarisName }}</u></div></div><div class="col-6 report-sig-half"><div class="text-caption text-grey-7">Disusun oleh,</div><div class="text-body2 text-weight-bold">Bendahara {{ settings.nama_rt }}</div><div class="row items-center justify-center no-wrap q-gutter-sm q-my-xs" style="min-height: 84px;"><img
v-if="settings.ttd_bendahara_rt_url"
:src="settings.ttd_bendahara_rt_url"
alt="TTD Bendahara 1 RT"
:style="sigReportImgStyle('bendahara', Boolean(settings.ttd_bendahara_rt_url && settings.ttd_bendahara2_rt_url))"
/><img
v-if="settings.ttd_bendahara2_rt_url"
:src="settings.ttd_bendahara2_rt_url"
alt="TTD Bendahara 2 RT"
:style="sigReportImgStyle('bendahara2', Boolean(settings.ttd_bendahara_rt_url && settings.ttd_bendahara2_rt_url))"
/></div><div class="text-body2 text-weight-bold"><u>{{ combinedBendaharaName }}</u></div></div></div><div class="row justify-center text-center q-mt-lg"><div class="col-12 col-sm-6"><div class="text-caption text-grey-7">Mengetahui,</div><div class="text-body2 text-weight-bold">Ketua {{ settings.nama_rt }}</div><div class="row items-center justify-center relative-position q-my-xs" style="min-height: 88px;"><img
v-if="settings.stempel_rt_url"
:src="settings.stempel_rt_url"
alt="Stempel RT"
:style="sigReportImgStyle('stempel', false)"
/><img
v-if="settings.ttd_ketua_rt_url"
:src="settings.ttd_ketua_rt_url"
alt="TTD Ketua RT"
:style="sigReportImgStyle('ketua', false)"
/></div><div class="text-body2 text-weight-bold"><u>{{ settings.ketua_rt || '____________________' }}</u></div></div></div></div></q-card><q-dialog v-model="sigDialog" persistent><q-card style="width: 820px; max-width: 96vw;"><q-card-section class="bg-deep-purple-8 text-white row items-center justify-between"><div><div class="text-subtitle1 text-weight-bold">Upload &amp; Atur Tanda Tangan &amp; Stempel Laporan</div><div class="text-caption text-purple-2">Atur gambar, ukuran besar/kecil, dan tingkat ketebalan TTD &amp; stempel (otomatis berlaku di Layar, Cetak, dan Export PDF)</div></div><q-btn flat round dense icon="close" v-close-popup :disable="savingSig" /></q-card-section><q-card-section class="scroll" style="max-height: 76vh;"><div class="row q-col-gutter-md"><div v-for="slot in sigSlots" :key="slot.key" class="col-12 col-sm-6"><div class="q-pa-sm rounded-borders bg-grey-1 full-height column justify-between" style="border: 1px solid #cbd5e1;"><div><div class="row items-center justify-between q-mb-xs"><div class="text-subtitle2 text-weight-bold text-grey-9">{{ slot.label }}</div><q-badge v-if="sigDraft[slot.key].payload" color="teal-8">Siap Simpan</q-badge><q-badge v-else-if="sigDraft[slot.key].removed" color="negative">Akan Dihapus</q-badge><q-badge v-else-if="settings[slot.urlKey]" color="positive">Terpasang</q-badge><q-badge v-else color="grey-5">Kosong</q-badge></div><div class="text-caption text-grey-6 q-mb-sm">{{ slot.hint }}</div><div
class="row items-center justify-center rounded-borders q-pa-sm q-mb-sm overflow-hidden"
style="height: 116px; background: repeating-conic-gradient(#f1f5f9 0% 25%, #ffffff 0% 50%) 50% / 14px 14px; border: 1px dashed #94a3b8;"
><img
v-if="sigSlotPreview(slot)"
:src="sigSlotPreview(slot)"
:alt="slot.label"
:style="sigPreviewImgStyle(slot.key)"
/><div v-else class="text-caption text-grey-5 text-center"><q-icon :name="slot.icon" size="26px" /><br />Belum ada gambar
</div></div><div
v-if="sigSlotPreview(slot)"
class="q-px-sm q-py-xs q-mb-sm rounded-borders bg-white"
style="border: 1px solid #e2e8f0;"
><div class="row items-center justify-between q-mb-xs"><span class="text-caption text-weight-medium text-grey-8"><q-icon name="photo_size_select_large" size="14px" class="q-mr-xs text-deep-purple-7" />
Ukuran: <strong class="text-deep-purple-8">{{ sigStyles[slot.key].scale }}%</strong></span><q-btn
v-if="sigStyles[slot.key].scale !== 100 || sigStyles[slot.key].bold !== 0"
flat dense no-caps
size="xs"
color="grey-7"
icon="restart_alt"
label="Reset"
@click="resetSigStyle(slot.key)"
/></div><q-slider
v-model="sigStyles[slot.key].scale"
:min="50"
:max="180"
:step="5"
dense
color="deep-purple-7"
class="q-mb-xs"
/><div class="row items-center justify-between"><span class="text-caption text-weight-medium text-grey-8"><q-icon name="line_weight" size="14px" class="q-mr-xs text-teal-8" />
Ketebalan: <strong class="text-teal-9">{{ boldLabel(sigStyles[slot.key].bold) }}</strong></span><span class="text-grey-6" style="font-size: 10px;">Tipis ↔ Tebal</span></div><q-slider
v-model="sigStyles[slot.key].bold"
:min="0"
:max="5"
:step="1"
markers
dense
color="teal-8"
/></div><q-input
v-if="slot.nameKey"
v-model="sigNames[slot.nameKey]"
outlined dense
bg-color="white"
class="q-mb-sm"
:label="'Nama ' + slot.roleTitle"
/></div><div class="row items-center justify-between q-gutter-xs"><q-btn
outline
dense
no-caps
size="sm"
color="deep-purple-7"
icon="upload_file"
:label="sigSlotPreview(slot) ? 'Ganti Gambar' : 'Pilih Gambar'"
@click="triggerSigFile(slot.key)"
/><q-btn
v-if="sigSlotPreview(slot)"
flat
dense
no-caps
size="sm"
color="negative"
icon="delete_outline"
label="Hapus"
@click="markRemoveSig(slot.key)"
/><input
:id="'sig-input-' + slot.key"
type="file"
accept="image/png,image/jpeg,image/webp,image/gif"
style="display: none;"
@change="onPickSigFile(slot.key, $event)"
/></div></div></div></div></q-card-section><q-separator /><q-card-actions align="right" class="q-pa-md"><q-btn flat label="Batal" v-close-popup :disable="savingSig" /><q-btn unelevated color="deep-purple-8" icon="save" label="Simpan TTD & Stempel" :loading="savingSig" @click="saveSignatures" /></q-card-actions></q-card></q-dialog><q-dialog v-model="extraCardsDialog" persistent><q-card style="width: 660px; max-width: 96vw; border-radius: 14px;"><q-card-section class="bg-amber-9 text-white row items-center justify-between no-wrap"><div class="row items-center q-gutter-sm"><q-icon name="account_balance_wallet" size="26px" /><div><div class="text-subtitle1 text-weight-bold">Kolom Info Tambahan — Saldo Rekening Lama</div><div class="text-caption text-amber-1">Tampil di ringkasan Laporan Buku Kas, Cetak &amp; PDF tanpa mengubah saldo berjalan</div></div></div><q-btn flat round dense icon="close" v-close-popup :disable="savingExtraCards" /></q-card-section><q-card-section class="scroll" style="max-height: 72vh;"><div class="row items-center justify-between q-mb-sm q-gutter-xs"><div class="text-caption text-grey-7">
Tambahkan 1 atau lebih kolom informasi saldo rekening lama / dana RT sebelumnya (maksimal 8 kolom).
</div><q-btn
outline dense no-caps color="amber-9" icon="add"
label="Tambah Kolom"
:disable="extraCardsDraft.length >= 8"
@click="addExtraCardRow"
/></div><div v-if="!extraCardsDraft.length" class="q-pa-lg text-center rounded-borders bg-grey-1" style="border: 1px dashed #cbd5e1;"><q-icon name="account_balance" size="34px" color="amber-8" /><div class="text-body2 text-weight-bold text-grey-8 q-mt-xs">Belum ada kolom info saldo rekening lama</div><div class="text-caption text-grey-6 q-mb-md">Klik tombol di bawah untuk menambahkan kolom info tambahan di laporan keuangan.</div><q-btn unelevated no-caps color="amber-9" icon="add" label="Tambah Kolom Saldo Rekening Lama" @click="addExtraCardRow" /></div><div v-else class="q-gutter-md"><div
v-for="(item, idx) in extraCardsDraft"
:key="item.id || idx"
class="q-pa-md rounded-borders bg-grey-1"
style="border: 1px solid #e2e8f0;"
><div class="row items-center justify-between q-mb-sm"><div class="row items-center q-gutter-xs"><q-badge color="amber-9">Kolom #{{ idx + 1 }}</q-badge><q-toggle v-model="item.aktif" dense color="positive" :label="item.aktif ? 'Tampil di Laporan' : 'Disembunyikan'" class="text-caption" /></div><q-btn flat dense round size="sm" icon="delete" color="negative" @click="removeExtraCardRow(idx)"><q-tooltip>Hapus Kolom Ini</q-tooltip></q-btn></div><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><q-input
v-model="item.judul"
outlined dense bg-color="white"
label="Judul Kolom *"
placeholder="Contoh: Saldo Rekening Lama"
maxlength="80"
/></div><div class="col-12 col-sm-6"><q-input
:model-value="formatRibuan(item.nominal, false)"
@update:model-value="v => item.nominal = v === '' ? 0 : parseRibuan(v)"
@input="e => syncRibuanDom(e, false)"
inputmode="numeric"
prefix="Rp"
class="mono-num"
outlined dense bg-color="white"
label="Nominal Saldo (Rp)"
hint="Isi 0 jika hanya menampilkan teks keterangan"
/></div><div class="col-12 col-sm-7"><q-input
v-model="item.keterangan"
outlined dense bg-color="white"
label="Keterangan / Info Rekening Lama"
placeholder="Contoh: Sisa saldo Rek. BCA RT lama (dalam proses transfer)"
maxlength="180"
/></div><div class="col-12 col-sm-5"><q-select
v-model="item.theme"
:options="extraCardThemeOptions"
emit-value map-options
outlined dense bg-color="white"
label="Warna Kartu"
/></div></div></div></div></q-card-section><q-separator /><q-card-actions align="right" class="q-pa-md q-gutter-xs"><q-btn flat no-caps color="grey-8" label="Batal" v-close-popup :disable="savingExtraCards" /><q-btn unelevated no-caps color="amber-9" icon="save" label="Simpan Kolom Info" :loading="savingExtraCards" @click="saveExtraCards" /></q-card-actions></q-card></q-dialog></div>
`,
setup(props, { emit }) {
const { ref, reactive, computed, onMounted } = Vue;
const $q = Quasar.useQuasar();
const loading = ref(false);
const exportingPdf = ref(false);
const canManageSignatures = computed(() => SiwargaAPI.canManageReportSignatures(props.user, props.settings));
const canManageExtraCards = computed(() => {
const r = String((props.user && props.user.role) || '').trim().toLowerCase();
const lbl = String((props.user && props.user.role_label) || '').trim().toLowerCase();
return r === 'superadmin' || r === 'ketua_rt' || lbl === 'ketua rt';
});
const extraCardsDialog = ref(false);
const savingExtraCards = ref(false);
const extraCardsDraft = ref([]);
const extraCardThemeOptions = [
{ value: 'amber', label: 'Kuning Emas (Info Rekening Lama)' },
{ value: 'slate', label: 'Abu-abu Netral' },
{ value: 'blue', label: 'Biru' },
{ value: 'teal', label: 'Hijau Tosca' },
{ value: 'purple', label: 'Ungu' }
];
const allExtraCards = computed(() => {
try {
const raw = props.settings && props.settings.report_extra_cards_json;
if (raw && String(raw).trim()) {
const parsed = JSON.parse(String(raw));
if (Array.isArray(parsed)) return parsed;
}
} catch (e) {}
return [];
});
const activeExtraCards = computed(() =>
allExtraCards.value.filter(c => c && c.aktif !== false && String(c.judul || '').trim())
);
function extraCardStyle(theme) {
if (theme === 'slate') return 'background:#f8fafc; border: 1px solid #cbd5e1;';
if (theme === 'blue') return 'background:#eff6ff; border: 1px solid #bfdbfe;';
if (theme === 'teal') return 'background:var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-border, #99f6e4);';
if (theme === 'purple') return 'background:#f5f3ff; border: 1px solid #ddd6fe;';
return 'background:#fffbeb; border: 1px solid #fde68a;';
}
function extraCardTitleClass(theme) {
if (theme === 'slate') return 'text-blue-grey-9';
if (theme === 'blue') return 'text-blue-9';
if (theme === 'teal') return 'text-teal-9';
if (theme === 'purple') return 'text-deep-purple-9';
return 'text-amber-10';
}
function extraCardValueClass(theme) {
if (theme === 'slate') return 'text-grey-9';
if (theme === 'blue') return 'text-blue-9';
if (theme === 'teal') return 'text-teal-9';
if (theme === 'purple') return 'text-deep-purple-9';
return 'text-amber-10';
}
function extraCardSubClass(theme) {
if (theme === 'slate') return 'text-grey-7';
if (theme === 'blue') return 'text-blue-8';
if (theme === 'teal') return 'text-teal-8';
if (theme === 'purple') return 'text-deep-purple-7';
return 'text-amber-9';
}
function extraCardBtnColor(theme) {
if (theme === 'slate') return 'blue-grey-7';
if (theme === 'blue') return 'blue-8';
if (theme === 'teal') return 'teal-8';
if (theme === 'purple') return 'deep-purple-7';
return 'amber-9';
}
function openExtraCardsDialog() {
if (!canManageExtraCards.value) return;
extraCardsDraft.value = allExtraCards.value.map((c, idx) => ({
id: c.id || ('REKOLD-' + (idx + 1)),
judul: String(c.judul || ''),
nominal: Number(c.nominal) || 0,
keterangan: String(c.keterangan || ''),
theme: c.theme || 'amber',
aktif: c.aktif !== false
}));
extraCardsDialog.value = true;
}
function addExtraCardRow() {
if (extraCardsDraft.value.length >= 8) return;
extraCardsDraft.value.push({
id: 'REKOLD-' + Date.now() + '-' + (extraCardsDraft.value.length + 1),
judul: extraCardsDraft.value.length === 0 ? 'Saldo Rekening Lama' : '',
nominal: 0,
keterangan: '',
theme: 'amber',
aktif: true
});
}
function removeExtraCardRow(idx) {
extraCardsDraft.value.splice(idx, 1);
}
async function saveExtraCards() {
if (!canManageExtraCards.value) return;
const cleaned = extraCardsDraft.value
.map((c, idx) => ({
id: c.id || ('REKOLD-' + (idx + 1)),
judul: String(c.judul || '').trim(),
nominal: Math.max(0, Number(c.nominal) || 0),
keterangan: String(c.keterangan || '').trim(),
theme: c.theme || 'amber',
aktif: c.aktif !== false
}))
.filter(c => c.judul);
if (extraCardsDraft.value.some(c => !String(c.judul || '').trim())) {
$q.notify({ type: 'warning', message: 'Judul kolom tidak boleh kosong (isi judul atau hapus baris yang kosong).' });
return;
}
savingExtraCards.value = true;
try {
const res = await SiwargaAPI.call('saveReportExtraCards', { cards: cleaned });
if (res && res.report_extra_cards_json !== undefined) {
emit('settings-updated', { report_extra_cards_json: res.report_extra_cards_json });
} else if (res && res.settings) {
emit('settings-updated', res.settings);
}
extraCardsDialog.value = false;
$q.notify({ type: 'positive', message: (res && res.message) || 'Kolom info saldo rekening lama berhasil disimpan!' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
savingExtraCards.value = false;
}
}
const sigDialog = ref(false);
const savingSig = ref(false);
const sigSlots = [
{ key: 'ketua', urlKey: 'ttd_ketua_rt_url', payloadKey: 'ttd_ketua_rt_payload', removeKey: 'remove_ttd_ketua_rt', nameKey: 'ketua_rt', roleTitle: 'Ketua RT', label: 'TTD Ketua RT', icon: 'draw', hint: 'Tanda tangan Ketua RT (disarankan PNG transparan)' },
{ key: 'stempel', urlKey: 'stempel_rt_url', payloadKey: 'stempel_rt_payload', removeKey: 'remove_stempel_rt', nameKey: '', roleTitle: 'Stempel', label: 'Stempel Resmi RT', icon: 'approval', hint: 'Stempel RT otomatis ditempatkan di sisi kiri TTD Ketua RT' },
{ key: 'sekretaris', urlKey: 'ttd_sekretaris_rt_url', payloadKey: 'ttd_sekretaris_rt_payload', removeKey: 'remove_ttd_sekretaris_rt', nameKey: 'sekretaris_rt', roleTitle: 'Sekretaris 1', label: 'TTD Sekretaris 1', icon: 'draw', hint: 'Tanda tangan Sekretaris 1 RT (disarankan PNG transparan)' },
{ key: 'sekretaris2', urlKey: 'ttd_sekretaris2_rt_url', payloadKey: 'ttd_sekretaris2_rt_payload', removeKey: 'remove_ttd_sekretaris2_rt', nameKey: 'sekretaris2_rt', roleTitle: 'Sekretaris 2 (Opsional)', label: 'TTD Sekretaris 2', icon: 'draw', hint: 'Isi jika ada Sekretaris 2; kosongkan jika hanya 1 Sekretaris' },
{ key: 'bendahara', urlKey: 'ttd_bendahara_rt_url', payloadKey: 'ttd_bendahara_rt_payload', removeKey: 'remove_ttd_bendahara_rt', nameKey: 'bendahara_rt', roleTitle: 'Bendahara 1', label: 'TTD Bendahara 1', icon: 'draw', hint: 'Tanda tangan Bendahara 1 RT (disarankan PNG transparan)' },
{ key: 'bendahara2', urlKey: 'ttd_bendahara2_rt_url', payloadKey: 'ttd_bendahara2_rt_payload', removeKey: 'remove_ttd_bendahara2_rt', nameKey: 'bendahara2_rt', roleTitle: 'Bendahara 2 (Opsional)', label: 'TTD Bendahara 2', icon: 'draw', hint: 'Isi jika ada Bendahara 2; kosongkan jika hanya 1 Bendahara' }
];
function formatCombinedName(n1, n2) {
const a = String(n1 || '').trim().replace(/\s*&\s*$/, '');
const b = String(n2 || '').trim().replace(/^\s*&\s*/, '');
if (a && b) return a + ' & ' + b;
return a || b || '____________________';
}
const combinedSekretarisName = computed(() =>
formatCombinedName(props.settings && props.settings.sekretaris_rt, props.settings && props.settings.sekretaris2_rt)
);
const combinedBendaharaName = computed(() =>
formatCombinedName(props.settings && props.settings.bendahara_rt, props.settings && props.settings.bendahara2_rt)
);
const sigNames = reactive({ ketua_rt: '', sekretaris_rt: '', sekretaris2_rt: '', bendahara_rt: '', bendahara2_rt: '' });
const sigDraft = reactive({
ketua: { payload: null, preview: '', removed: false },
stempel: { payload: null, preview: '', removed: false },
sekretaris: { payload: null, preview: '', removed: false },
sekretaris2: { payload: null, preview: '', removed: false },
bendahara: { payload: null, preview: '', removed: false },
bendahara2: { payload: null, preview: '', removed: false }
});
function defaultSigStylesObj() {
return {
ketua: { scale: 100, bold: 0 },
stempel: { scale: 100, bold: 0 },
sekretaris: { scale: 100, bold: 0 },
sekretaris2: { scale: 100, bold: 0 },
bendahara: { scale: 100, bold: 0 },
bendahara2: { scale: 100, bold: 0 }
};
}
function parseSigStylesFromSettings(cfg) {
const base = defaultSigStylesObj();
try {
const raw = cfg && cfg.ttd_styles_json
? (typeof cfg.ttd_styles_json === 'string' ? JSON.parse(cfg.ttd_styles_json) : cfg.ttd_styles_json)
: {};
Object.keys(base).forEach(k => {
const s = raw && raw[k] ? raw[k] : {};
base[k] = {
scale: Math.max(50, Math.min(180, Math.round(Number(s.scale) || 100))),
bold: Math.max(0, Math.min(5, Math.round(Number(s.bold) || 0)))
};
});
} catch (e) {}
return base;
}
const savedSigStyles = computed(() => parseSigStylesFromSettings(props.settings));
const sigStyles = reactive(defaultSigStylesObj());
const BOLD_LABELS = ['Normal', 'Tebal 1', 'Tebal 2', 'Tebal 3', 'Tebal 4', 'Ekstra'];
function boldLabel(lvl) {
const n = Math.max(0, Math.min(5, Math.round(Number(lvl) || 0)));
return BOLD_LABELS[n] || 'Normal';
}
function buildSigFilter(boldLevel, isStempel) {
const b = Math.max(0, Math.min(5, Math.round(Number(boldLevel) || 0)));
if (b <= 0) return 'none';
if (isStempel) {
const contrast = (1 + b * 0.16).toFixed(2);
const saturate = (1 + b * 0.22).toFixed(2);
const brightness = (1 - b * 0.05).toFixed(2);
const r = (b * 0.18).toFixed(2);
return 'contrast(' + contrast + ') saturate(' + saturate + ') brightness(' + brightness + ') drop-shadow(0 0 ' + r + 'px rgba(55,48,163,0.45))';
}
const specs = [
null,
{ c: 1.25, br: 0.90, d: 0.30, a: 0.55 },
{ c: 1.45, br: 0.82, d: 0.45, a: 0.72 },
{ c: 1.65, br: 0.74, d: 0.65, a: 0.85 },
{ c: 1.85, br: 0.66, d: 0.85, a: 0.92 },
{ c: 2.10, br: 0.58, d: 1.10, a: 0.98 }
];
const sp = specs[b];
const col = 'rgba(15,23,42,' + sp.a + ')';
return 'contrast(' + sp.c + ') brightness(' + sp.br + ') ' +
'drop-shadow(' + sp.d + 'px 0 0 ' + col + ') ' +
'drop-shadow(-' + sp.d + 'px 0 0 ' + col + ') ' +
'drop-shadow(0 ' + sp.d + 'px 0 ' + col + ') ' +
'drop-shadow(0 -' + sp.d + 'px 0 ' + col + ')';
}
function sigPreviewImgStyle(slotKey) {
const st = sigStyles[slotKey] || { scale: 100, bold: 0 };
const isStempel = slotKey === 'stempel';
const h = Math.round(56 * (st.scale / 100));
return {
height: h + 'px',
maxHeight: '104px',
maxWidth: '100%',
width: 'auto',
objectFit: 'contain',
filter: buildSigFilter(st.bold, isStempel),
opacity: isStempel ? Math.min(1, 0.85 + st.bold * 0.03) : 1,
transition: 'height 0.12s ease, filter 0.12s ease'
};
}
function sigReportImgStyle(slotKey, isPaired) {
const st = (savedSigStyles.value && savedSigStyles.value[slotKey]) || { scale: 100, bold: 0 };
const mult = (st.scale || 100) / 100;
const isStempel = slotKey === 'stempel';
const filterVal = buildSigFilter(st.bold, isStempel);
if (isStempel) {
return {
position: 'absolute',
left: '50%',
top: '50%',
transform: 'translate(-102%, -50%)',
height: Math.round(68 * mult) + 'px',
maxWidth: Math.round(92 * mult) + 'px',
width: 'auto',
objectFit: 'contain',
opacity: Math.min(1, 0.85 + st.bold * 0.03),
mixBlendMode: 'multiply',
pointerEvents: 'none',
filter: filterVal
};
}
if (slotKey === 'ketua') {
return {
position: 'relative',
zIndex: 1,
height: Math.round(68 * mult) + 'px',
maxWidth: Math.round(170 * mult) + 'px',
width: 'auto',
objectFit: 'contain',
mixBlendMode: 'multiply',
marginLeft: '18px',
filter: filterVal
};
}
const baseMaxW = isPaired ? 125 : 170;
return {
height: Math.round(66 * mult) + 'px',
maxWidth: Math.round(baseMaxW * Math.min(mult, isPaired ? 1.35 : 1.7)) + 'px',
width: 'auto',
objectFit: 'contain',
mixBlendMode: 'multiply',
filter: filterVal
};
}
function resetSigStyle(slotKey) {
if (sigStyles[slotKey]) {
sigStyles[slotKey].scale = 100;
sigStyles[slotKey].bold = 0;
}
}
function openSigDialog() {
sigNames.ketua_rt = (props.settings && props.settings.ketua_rt) || '';
sigNames.sekretaris_rt = (props.settings && props.settings.sekretaris_rt) || '';
sigNames.sekretaris2_rt = (props.settings && props.settings.sekretaris2_rt) || '';
sigNames.bendahara_rt = (props.settings && props.settings.bendahara_rt) || '';
sigNames.bendahara2_rt = (props.settings && props.settings.bendahara2_rt) || '';
const curStyles = parseSigStylesFromSettings(props.settings);
sigSlots.forEach(s => {
sigDraft[s.key].payload = null;
sigDraft[s.key].preview = '';
sigDraft[s.key].removed = false;
sigStyles[s.key].scale = curStyles[s.key].scale;
sigStyles[s.key].bold = curStyles[s.key].bold;
});
sigDialog.value = true;
}
function sigSlotPreview(slot) {
const d = sigDraft[slot.key];
if (d.removed) return '';
if (d.preview) return d.preview;
return (props.settings && props.settings[slot.urlKey]) || '';
}
function triggerSigFile(slotKey) {
const el = document.getElementById('sig-input-' + slotKey);
if (el) {
el.value = '';
el.click();
}
}
function resizeSignatureImage(file) {
return new Promise((resolve, reject) => {
if (!file) return resolve(null);
if (!file.type || !file.type.startsWith('image/')) {
return reject(new Error('File harus berupa gambar (PNG, JPG, atau WEBP).'));
}
if (file.size > 8 * 1024 * 1024) {
return reject(new Error('Ukuran file maksimal 8 MB.'));
}
const reader = new FileReader();
reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
reader.onload = () => {
const dataUrl = reader.result;
const img = new Image();
img.onerror = () => resolve({
fileName: file.name || 'ttd.png',
mimeType: file.type || 'image/png',
base64Data: dataUrl
});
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
const keepAlpha = file.type === 'image/png' || file.type === 'image/webp' || file.type === 'image/gif';
if (!keepAlpha) {
ctx.fillStyle = '#ffffff';
ctx.fillRect(0, 0, w, h);
}
ctx.drawImage(img, 0, 0, w, h);
const outMime = keepAlpha ? 'image/png' : 'image/jpeg';
const outUrl = keepAlpha ? canvas.toDataURL('image/png') : canvas.toDataURL('image/jpeg', 0.88);
const baseName = (file.name || 'ttd').replace(/\.[^.]+$/, '');
resolve({
fileName: baseName + (keepAlpha ? '.png' : '.jpg'),
mimeType: outMime,
base64Data: outUrl
});
} catch (e) {
resolve({
fileName: file.name || 'ttd.png',
mimeType: file.type || 'image/png',
base64Data: dataUrl
});
}
};
img.src = dataUrl;
};
reader.readAsDataURL(file);
});
}
async function onPickSigFile(slotKey, evt) {
const files = evt && evt.target && evt.target.files;
const file = files && files[0];
if (!file) return;
try {
const prepared = await resizeSignatureImage(file);
if (prepared && prepared.base64Data) {
sigDraft[slotKey].payload = prepared;
sigDraft[slotKey].preview = prepared.base64Data;
sigDraft[slotKey].removed = false;
}
} catch (err) {
$q.notify({ type: 'negative', message: err.message || 'Gagal memproses gambar.' });
}
}
function markRemoveSig(slotKey) {
sigDraft[slotKey].payload = null;
sigDraft[slotKey].preview = '';
sigDraft[slotKey].removed = true;
}
async function saveSignatures() {
savingSig.value = true;
try {
const cleanStyles = {};
sigSlots.forEach(s => {
cleanStyles[s.key] = {
scale: Math.max(50, Math.min(180, Math.round(Number(sigStyles[s.key].scale) || 100))),
bold: Math.max(0, Math.min(5, Math.round(Number(sigStyles[s.key].bold) || 0)))
};
});
const payload = {
ketua_rt: sigNames.ketua_rt,
sekretaris_rt: sigNames.sekretaris_rt,
sekretaris2_rt: sigNames.sekretaris2_rt,
bendahara_rt: sigNames.bendahara_rt,
bendahara2_rt: sigNames.bendahara2_rt,
ttd_styles_json: JSON.stringify(cleanStyles)
};
sigSlots.forEach(s => {
const d = sigDraft[s.key];
if (d.payload) payload[s.payloadKey] = d.payload;
else if (d.removed) payload[s.removeKey] = true;
});
const updated = await SiwargaAPI.call('saveReportSignatures', payload);
emit('settings-updated', updated);
sigDialog.value = false;
$q.notify({ type: 'positive', message: 'TTD, Stempel & pengaturan ukuran/ketebalan berhasil disimpan!' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
savingSig.value = false;
}
}
const currentYm = SiwargaAPI.currentPeriode();
const filterMode = ref('month');
const selectedPeriode = ref(currentYm);
const periodeOptions = SiwargaAPI.buildPeriodeOptions(false, 24, 18);
const filters = reactive({ startDate: '', endDate: '' });
const report = reactive({
periode: '',
saldoAwalPeriode: 0, totalMasuk: 0, totalMasukIpl: 0, totalMasukNonIpl: 0, totalKeluar: 0, surplusDefisit: 0, saldoAkhir: 0,
saldoKasRiil: 0, saldoKasPerPeriode: 0, deferredFutureTotal: 0, deferredFutureCount: 0, deferredFuturePeriods: [],
ledger: [], perKategoriMasuk: {}, perKategoriKeluar: {}, monthlyRecap: []
});
const MONTH_NAMES_FULL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
function formatMonthLong(ym) {
const s = String(ym || '').trim();
if (!/^\d{4}-\d{2}$/.test(s)) return s || '-';
const p = s.split('-');
const mIdx = parseInt(p[1], 10) - 1;
return (MONTH_NAMES_FULL[mIdx] || p[1]) + ' ' + p[0] + ' (' + p[1] + '-' + p[0] + ')';
}
function formatFuturePeriods(periods) {
if (!Array.isArray(periods) || !periods.length) return '-';
return SiwargaAPI.formatPeriodsSummary(periods, true);
}
const nonIplCategoriesLabel = computed(() => {
const cats = Object.keys(report.perKategoriMasuk || {}).filter(k => {
const low = String(k || '').trim().toLowerCase();
return low !== 'ipl bulanan';
});
if (!cats.length) return '';
return cats.slice(0, 3).join(', ') + (cats.length > 3 ? (' +' + (cats.length - 3) + ' lainnya') : '');
});
const activePeriodLabel = computed(() => {
if (filterMode.value === 'month' && selectedPeriode.value) {
return 'Bulan ' + formatMonthLong(selectedPeriode.value);
}
if (filterMode.value === 'range' && (filters.startDate || filters.endDate)) {
return (filters.startDate ? SiwargaAPI.formatDateID(filters.startDate) : 'Awal Pembukuan') +
' s/d ' +
(filters.endDate ? SiwargaAPI.formatDateID(filters.endDate) : 'Hari Ini');
}
return 'Semua Periode (Awal Pembukuan s/d Seluruh Transaksi)';
});
const ledgerColumns = [
{ name: 'tanggal', label: 'Tanggal', field: 'tanggal', align: 'left', format: val => SiwargaAPI.formatDateID(val) },
{ name: 'kategori', label: 'Kategori', field: 'kategori', align: 'left' },
{ name: 'deskripsi', label: 'Uraian Transaksi', field: 'deskripsi', align: 'left' },
{ name: 'debit', label: 'Masuk (Debit)', field: 'debit', align: 'right' },
{ name: 'kredit', label: 'Keluar (Kredit)', field: 'kredit', align: 'right' },
{ name: 'saldo_berjalan', label: 'Saldo Berjalan', field: 'saldo_berjalan', align: 'right' }
];
async function loadReport() {
loading.value = true;
try {
const reqPayload = filterMode.value === 'month'
? { periode: selectedPeriode.value }
: (filterMode.value === 'range'
? { startDate: filters.startDate, endDate: filters.endDate }
: {});
const res = await SiwargaAPI.call('getBukuKasReport', reqPayload);
Object.assign(report, {
periode: '',
saldoAwalPeriode: 0, totalMasuk: 0, totalMasukIpl: 0, totalMasukNonIpl: 0, totalKeluar: 0, surplusDefisit: 0, saldoAkhir: 0,
saldoKasRiil: 0, saldoKasPerPeriode: 0, deferredFutureTotal: 0, deferredFutureCount: 0, deferredFuturePeriods: [],
ledger: [], perKategoriMasuk: {}, perKategoriKeluar: {}, monthlyRecap: []
}, res || {});
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
loading.value = false;
}
}
function onChangeFilterMode(mode) {
if (mode === 'month') {
if (!selectedPeriode.value) selectedPeriode.value = currentYm;
loadReport();
} else if (mode === 'all') {
filters.startDate = '';
filters.endDate = '';
loadReport();
}
}
function shiftMonth(delta) {
const base = selectedPeriode.value || currentYm;
const p = base.split('-');
const d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1 + delta, 1);
const nextYm = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
selectedPeriode.value = nextYm;
filterMode.value = 'month';
loadReport();
}
function goCurrentMonth() {
filterMode.value = 'month';
selectedPeriode.value = currentYm;
loadReport();
}
function selectRecapMonth(ym) {
filterMode.value = 'month';
selectedPeriode.value = ym;
loadReport();
}
function resetFilters() {
filterMode.value = 'all';
filters.startDate = '';
filters.endDate = '';
loadReport();
}
function printReport() {
window.print();
}
function loadExternalScript(src) {
return new Promise((resolve, reject) => {
const existing = document.querySelector('script[src="' + src + '"]');
if (existing) {
if (existing.getAttribute('data-loaded') === 'true') return resolve();
existing.addEventListener('load', () => resolve());
existing.addEventListener('error', () => reject(new Error('Gagal memuat library PDF.')));
return;
}
const s = document.createElement('script');
s.src = src;
if (window.SIWARGA_SRI && window.SIWARGA_SRI[src]) {
s.integrity = window.SIWARGA_SRI[src];
s.crossOrigin = 'anonymous';
}
s.onload = () => { s.setAttribute('data-loaded', 'true'); resolve(); };
s.onerror = () => reject(new Error('Gagal memuat library PDF. Pastikan koneksi internet aktif.'));
document.head.appendChild(s);
});
}
async function ensureJsPdf() {
if (!(window.jspdf && window.jspdf.jsPDF)) {
await loadExternalScript('https://cdn.jsdelivr.net/npm/jspdf@2.5.1/dist/jspdf.umd.min.js');
}
if (!(window.jspdf && window.jspdf.jsPDF && window.jspdf.jsPDF.API && window.jspdf.jsPDF.API.autoTable)) {
await loadExternalScript('https://cdn.jsdelivr.net/npm/jspdf-autotable@3.8.4/dist/jspdf.plugin.autotable.min.js');
}
if (!(window.jspdf && window.jspdf.jsPDF)) {
throw new Error('Library jsPDF tidak tersedia.');
}
return window.jspdf.jsPDF;
}
async function exportPdf() {
exportingPdf.value = true;
try {
const jsPDF = await ensureJsPdf();
const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
const pageW = doc.internal.pageSize.getWidth();
const pageH = doc.internal.pageSize.getHeight();
const margin = 14;
const contentW = pageW - margin * 2;
const cfg = props.settings || {};
const usr = props.user || {};
const namaRt = cfg.nama_rt || 'RT 009 / RW 004';
const namaLingk = cfg.nama_lingkungan || 'Perumahan Griya Kedaung Asri';
const kelKota = [cfg.kelurahan, cfg.kota].filter(Boolean).join(', ');
const periodeLabel = activePeriodLabel.value;
const nowD = new Date();
const todayStr =
String(nowD.getDate()).padStart(2, '0') + '-' +
String(nowD.getMonth() + 1).padStart(2, '0') + '-' +
nowD.getFullYear();
doc.setFillColor(15, 118, 110);
doc.rect(margin, 12, contentW, 22, 'F');
doc.setTextColor(255, 255, 255);
doc.setFont('helvetica', 'bold');
doc.setFontSize(13);
doc.text('LAPORAN BUKU KAS KEUANGAN ' + String(namaRt).toUpperCase(), pageW / 2, 20, { align: 'center' });
doc.setFont('helvetica', 'normal');
doc.setFontSize(9.5);
doc.text(namaLingk + (kelKota ? (' · ' + kelKota) : ''), pageW / 2, 26, { align: 'center' });
doc.setFontSize(8.5);
doc.text('Periode: ' + periodeLabel + '   |   Diunduh: ' + todayStr + (usr.nama ? (' oleh ' + usr.nama) : ''), pageW / 2, 31, { align: 'center' });
const boxY = 38;
const gapX = 3;
const gapY = 2.5;
const boxW = (contentW - gapX * 2) / 3;
const boxH = 15;
const boxes = [
{ label: 'Saldo Awal', val: SiwargaAPI.formatRupiah(report.saldoAwalPeriode), sub: '', bg: [241, 245, 249], txt: [30, 41, 59] },
{ label: 'Penerimaan IPL Bulan Berjalan', val: report.totalMasukIpl > 0 ? ('+ ' + SiwargaAPI.formatRupiah(report.totalMasukIpl)) : 'Rp 0', sub: 'Khusus IPL bulanan periode ini', bg: [236, 253, 245], txt: [21, 128, 61] },
{ label: 'Pemasukan Lainnya', val: report.totalMasukNonIpl > 0 ? ('+ ' + SiwargaAPI.formatRupiah(report.totalMasukNonIpl)) : 'Rp 0', sub: nonIplCategoriesLabel.value || '', bg: [239, 246, 255], txt: [30, 64, 175] },
{ label: 'Deposit IPL', val: report.deferredFutureTotal > 0 ? ('+ ' + SiwargaAPI.formatRupiah(report.deferredFutureTotal)) : 'Rp 0', sub: report.deferredFutureTotal > 0 ? ('Periode ' + formatFuturePeriods(report.deferredFuturePeriods)) : '', bg: [245, 243, 255], txt: [109, 40, 217] },
{ label: 'Pengeluaran Bulan Berjalan', val: report.totalKeluar > 0 ? ('- ' + SiwargaAPI.formatRupiah(report.totalKeluar)) : 'Rp 0', sub: '', bg: [255, 247, 237], txt: [194, 65, 12] },
{ label: 'Saldo Akhir', val: SiwargaAPI.formatRupiah(report.saldoAkhir), sub: report.deferredFutureTotal > 0 ? ('Kas Riil (+Deposit): ' + SiwargaAPI.formatRupiah(report.saldoKasPerPeriode || report.saldoKasRiil)) : '', bg: [240, 253, 250], txt: [15, 118, 110] }
];
const pdfThemeMap = {
amber: { bg: [255, 251, 235], txt: [146, 64, 14] },
slate: { bg: [248, 250, 252], txt: [30, 41, 59] },
blue: { bg: [239, 246, 255], txt: [30, 64, 175] },
teal: { bg: [240, 253, 250], txt: [15, 118, 110] },
purple: { bg: [245, 243, 255], txt: [109, 40, 217] }
};
activeExtraCards.value.forEach(ec => {
const pal = pdfThemeMap[ec.theme] || pdfThemeMap.amber;
boxes.push({
label: String(ec.judul || 'Info Saldo Rekening Lama'),
val: ec.nominal > 0 ? SiwargaAPI.formatRupiah(ec.nominal) : '-',
sub: String(ec.keterangan || 'Info tambahan di luar mutasi kas berjalan'),
bg: pal.bg,
txt: pal.txt
});
});
boxes.forEach((b, i) => {
const col = i % 3;
const row = Math.floor(i / 3);
const bx = margin + col * (boxW + gapX);
const by = boxY + row * (boxH + gapY);
doc.setFillColor(b.bg[0], b.bg[1], b.bg[2]);
doc.setDrawColor(203, 213, 225);
doc.roundedRect(bx, by, boxW, boxH, 2, 2, 'FD');
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.2);
doc.setTextColor(100, 116, 139);
doc.text(b.label, bx + 2.8, by + 4.4);
doc.setFont('helvetica', 'bold');
doc.setFontSize(9.5);
doc.setTextColor(b.txt[0], b.txt[1], b.txt[2]);
doc.text(b.val, bx + 2.8, by + 9.8);
if (b.sub) {
doc.setFont('helvetica', 'normal');
doc.setFontSize(6.3);
doc.setTextColor(100, 116, 139);
const subLines = doc.splitTextToSize(String(b.sub), boxW - 5.2);
const clippedSub = subLines.length > 1 ? (subLines[0].replace(/\s+$/, '') + '...') : (subLines[0] || '');
doc.text(clippedSub, bx + 2.8, by + 13.4);
}
});
const boxRowCount = Math.max(2, Math.ceil(boxes.length / 3));
const boxesBottomY = boxY + boxH * boxRowCount + gapY * (boxRowCount - 1);
let curY = boxesBottomY + 6.5;
if (report.deferredFutureTotal > 0) {
const depositNote =
'Info Deposit IPL sebesar ' + SiwargaAPI.formatRupiah(report.deferredFutureTotal) +
' (' + formatFuturePeriods(report.deferredFuturePeriods) + ') yang otomatis dialokasikan pada bulan masing-masing. Total Saldo Kas Riil di Rekening sebesar: ' +
SiwargaAPI.formatRupiah(report.saldoKasPerPeriode || report.saldoKasRiil) + '.';
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
const depositLines = doc.splitTextToSize(depositNote, contentW - 6);
const noteBoxH = Math.max(9.5, depositLines.length * 3.8 + 4.5);
doc.setFillColor(245, 243, 255);
doc.setDrawColor(221, 214, 254);
doc.roundedRect(margin, boxesBottomY + 2.5, contentW, noteBoxH, 1.5, 1.5, 'FD');
doc.setTextColor(76, 29, 149);
doc.text(depositLines, margin + 3, boxesBottomY + 2.5 + 4.8);
curY = boxesBottomY + 2.5 + noteBoxH + 5;
}
doc.setFont('helvetica', 'bold');
doc.setFontSize(10);
doc.setTextColor(30, 41, 59);
doc.text('Buku Kas Umum (Mutasi & Saldo Berjalan)', margin, curY);
const bodyRows = [
[
{ content: 'Saldo Awal Periode', colSpan: 6, styles: { fontStyle: 'bold', fillColor: [248, 250, 252], textColor: [30, 41, 59] } },
{ content: SiwargaAPI.formatRupiah(report.saldoAwalPeriode), styles: { halign: 'right', fontStyle: 'bold', fillColor: [248, 250, 252], textColor: [30, 41, 59] } }
]
];
(report.ledger || []).forEach((r, idx) => {
bodyRows.push([
String(idx + 1),
SiwargaAPI.formatDateID(r.tanggal),
r.kategori || '-',
r.deskripsi || '-',
r.debit > 0 ? SiwargaAPI.formatRupiah(r.debit) : '-',
r.kredit > 0 ? SiwargaAPI.formatRupiah(r.kredit) : '-',
SiwargaAPI.formatRupiah(r.saldo_berjalan)
]);
});
bodyRows.push([
{ content: 'TOTAL MUTASI & SALDO AKHIR', colSpan: 4, styles: { fontStyle: 'bold', fillColor: [204, 251, 241], textColor: [17, 94, 89] } },
{ content: SiwargaAPI.formatRupiah(report.totalMasuk), styles: { halign: 'right', fontStyle: 'bold', fillColor: [204, 251, 241], textColor: [21, 128, 61] } },
{ content: SiwargaAPI.formatRupiah(report.totalKeluar), styles: { halign: 'right', fontStyle: 'bold', fillColor: [204, 251, 241], textColor: [185, 28, 28] } },
{ content: SiwargaAPI.formatRupiah(report.saldoAkhir), styles: { halign: 'right', fontStyle: 'bold', fillColor: [204, 251, 241], textColor: [17, 94, 89] } }
]);
doc.autoTable({
startY: curY + 2.5,
margin: { left: margin, right: margin, bottom: 16 },
head: [['No', 'Tanggal', 'Kategori', 'Uraian Transaksi', 'Masuk (Debit)', 'Keluar (Kredit)', 'Saldo Berjalan']],
body: bodyRows,
theme: 'grid',
styles: { fontSize: 8, cellPadding: 2.2, textColor: [30, 41, 59], lineColor: [203, 213, 225], lineWidth: 0.2 },
headStyles: { fillColor: [15, 118, 110], textColor: [255, 255, 255], fontStyle: 'bold', halign: 'center' },
columnStyles: {
0: { cellWidth: 9, halign: 'center' },
1: { cellWidth: 21, halign: 'center' },
2: { cellWidth: 28 },
3: { cellWidth: 'auto' },
4: { cellWidth: 25, halign: 'right' },
5: { cellWidth: 25, halign: 'right' },
6: { cellWidth: 27, halign: 'right', fontStyle: 'bold' }
}
});
curY = doc.lastAutoTable.finalY + 8;
if (curY > pageH - 55) {
doc.addPage();
curY = 18;
}
doc.setFont('helvetica', 'bold');
doc.setFontSize(10);
doc.setTextColor(30, 41, 59);
doc.text('Rekap Pemasukan & Pengeluaran per Kategori', margin, curY);
const katRows = [];
Object.keys(report.perKategoriMasuk || {}).forEach(cat => {
katRows.push(['Pemasukan', cat, SiwargaAPI.formatRupiah(report.perKategoriMasuk[cat])]);
});
Object.keys(report.perKategoriKeluar || {}).forEach(cat => {
katRows.push(['Pengeluaran', cat, SiwargaAPI.formatRupiah(report.perKategoriKeluar[cat])]);
});
if (!katRows.length) {
katRows.push(['-', 'Belum ada mutasi pada periode ini', 'Rp 0']);
}
doc.autoTable({
startY: curY + 2.5,
margin: { left: margin, right: margin, bottom: 16 },
head: [['Tipe', 'Kategori Pos Anggaran', 'Jumlah']],
body: katRows,
theme: 'grid',
styles: { fontSize: 8.5, cellPadding: 2.3, textColor: [30, 41, 59], lineColor: [203, 213, 225], lineWidth: 0.2 },
headStyles: { fillColor: [15, 118, 110], textColor: [255, 255, 255], fontStyle: 'bold' },
columnStyles: {
0: { cellWidth: 32 },
1: { cellWidth: 'auto' },
2: { cellWidth: 42, halign: 'right', fontStyle: 'bold' }
}
});
let sigY = doc.lastAutoTable.finalY + 12;
if (sigY > pageH - 82) {
doc.addPage();
sigY = 20;
}
let sigImgs = { ttd_ketua_rt: '', ttd_sekretaris_rt: '', ttd_sekretaris2_rt: '', ttd_bendahara_rt: '', ttd_bendahara2_rt: '', stempel_rt: '' };
if (cfg.ttd_ketua_rt_url || cfg.ttd_sekretaris_rt_url || cfg.ttd_sekretaris2_rt_url || cfg.ttd_bendahara_rt_url || cfg.ttd_bendahara2_rt_url || cfg.stempel_rt_url) {
try {
const fetched = await SiwargaAPI.call('getReportSignatureDataUrls');
if (fetched && typeof fetched === 'object') sigImgs = fetched;
} catch (e) {}
}
const pdfSigStyles = parseSigStylesFromSettings(cfg);
function applyBoldnessToDataUrl(dataUrl, boldLevel, isStempel) {
return new Promise(resolve => {
const b = Math.max(0, Math.min(5, Math.round(Number(boldLevel) || 0)));
if (!dataUrl || b <= 0 || dataUrl.indexOf('data:image/') !== 0) return resolve(dataUrl);
const img = new Image();
img.onload = () => {
try {
const w = img.naturalWidth || img.width || 300;
const h = img.naturalHeight || img.height || 150;
const pad = Math.ceil(b * 2.5);
const canvas = document.createElement('canvas');
canvas.width = w + pad * 2;
canvas.height = h + pad * 2;
const ctx = canvas.getContext('2d');
if (isStempel) {
ctx.filter = 'contrast(' + (1 + b * 0.16).toFixed(2) + ') saturate(' + (1 + b * 0.22).toFixed(2) + ') brightness(' + (1 - b * 0.05).toFixed(2) + ')';
const r = Math.max(0.35, b * 0.25 * (Math.max(w, h) / 360));
ctx.drawImage(img, pad, pad, w, h);
ctx.globalAlpha = 0.45;
ctx.drawImage(img, pad + r, pad, w, h);
ctx.drawImage(img, pad - r, pad, w, h);
ctx.drawImage(img, pad, pad + r, w, h);
ctx.drawImage(img, pad, pad - r, w, h);
ctx.globalAlpha = 1;
} else {
ctx.filter = 'contrast(' + (1 + b * 0.22).toFixed(2) + ') brightness(' + Math.max(0.55, 1 - b * 0.08).toFixed(2) + ')';
const baseR = Math.max(0.5, b * 0.52 * (Math.max(w, h) / 340));
const offsets = [
[0, 0],
[baseR, 0], [-baseR, 0], [0, baseR], [0, -baseR],
[baseR * 0.7, baseR * 0.7], [-baseR * 0.7, baseR * 0.7],
[baseR * 0.7, -baseR * 0.7], [-baseR * 0.7, -baseR * 0.7]
];
offsets.forEach(o => {
ctx.drawImage(img, pad + o[0], pad + o[1], w, h);
});
if (b >= 3) {
const r2 = baseR * 1.45;
ctx.drawImage(img, pad + r2, pad, w, h);
ctx.drawImage(img, pad - r2, pad, w, h);
ctx.drawImage(img, pad, pad + r2, w, h);
ctx.drawImage(img, pad, pad - r2, w, h);
}
}
resolve(canvas.toDataURL('image/png'));
} catch (e) {
resolve(dataUrl);
}
};
img.onerror = () => resolve(dataUrl);
img.src = dataUrl;
});
}
const pdfImgMap = [
{ imgKey: 'ttd_ketua_rt', styleKey: 'ketua', isStempel: false },
{ imgKey: 'stempel_rt', styleKey: 'stempel', isStempel: true },
{ imgKey: 'ttd_sekretaris_rt', styleKey: 'sekretaris', isStempel: false },
{ imgKey: 'ttd_sekretaris2_rt', styleKey: 'sekretaris2', isStempel: false },
{ imgKey: 'ttd_bendahara_rt', styleKey: 'bendahara', isStempel: false },
{ imgKey: 'ttd_bendahara2_rt', styleKey: 'bendahara2', isStempel: false }
];
await Promise.all(pdfImgMap.map(async item => {
if (sigImgs[item.imgKey] && pdfSigStyles[item.styleKey] && pdfSigStyles[item.styleKey].bold > 0) {
sigImgs[item.imgKey] = await applyBoldnessToDataUrl(sigImgs[item.imgKey], pdfSigStyles[item.styleKey].bold, item.isStempel);
}
}));
function addSigImageFit(dataUrl, centerX, centerY, maxW, maxH, scalePct) {
if (!dataUrl || typeof dataUrl !== 'string' || dataUrl.indexOf('data:image/') !== 0) return;
try {
const mult = Math.max(0.5, Math.min(1.8, (Number(scalePct) || 100) / 100));
const effW = maxW * mult;
const effH = maxH * mult;
const propsImg = doc.getImageProperties(dataUrl);
const ratio = (propsImg.width || 1) / (propsImg.height || 1);
let drawW = effW;
let drawH = drawW / ratio;
if (drawH > effH) {
drawH = effH;
drawW = drawH * ratio;
}
const fmt = dataUrl.indexOf('image/jpeg') !== -1 || dataUrl.indexOf('image/jpg') !== -1 ? 'JPEG' : 'PNG';
doc.addImage(dataUrl, fmt, centerX - drawW / 2, centerY - drawH / 2, drawW, drawH);
} catch (e) {}
}
const leftX = margin + contentW * 0.25;
const rightX = margin + contentW * 0.75;
const centerX = pageW / 2;
doc.setFont('helvetica', 'normal');
doc.setFontSize(8.5);
doc.setTextColor(71, 85, 105);
doc.text('Diperiksa oleh,', leftX, sigY, { align: 'center' });
doc.text('Disusun oleh,', rightX, sigY, { align: 'center' });
const maxRow1Scale = Math.max(
sigImgs.ttd_sekretaris_rt ? pdfSigStyles.sekretaris.scale : 100,
sigImgs.ttd_sekretaris2_rt ? pdfSigStyles.sekretaris2.scale : 100,
sigImgs.ttd_bendahara_rt ? pdfSigStyles.bendahara.scale : 100,
sigImgs.ttd_bendahara2_rt ? pdfSigStyles.bendahara2.scale : 100
);
const row1BoxH = Math.max(19, Math.round(18 * Math.min(1.55, maxRow1Scale / 100)));
const imgRow1CenterY = sigY + 6.5 + row1BoxH / 2;
const nameRow1Y = sigY + 6.5 + row1BoxH + 3.5;
doc.setFont('helvetica', 'bold');
doc.setFontSize(8.5);
doc.setTextColor(30, 41, 59);
doc.setDrawColor(30, 41, 59);
doc.text('Sekretaris ' + namaRt, leftX, sigY + 4.8, { align: 'center' });
doc.text('Bendahara ' + namaRt, rightX, sigY + 4.8, { align: 'center' });
if (sigImgs.ttd_sekretaris_rt && sigImgs.ttd_sekretaris2_rt) {
addSigImageFit(sigImgs.ttd_sekretaris_rt, leftX - 16, imgRow1CenterY, 28, 18, pdfSigStyles.sekretaris.scale);
addSigImageFit(sigImgs.ttd_sekretaris2_rt, leftX + 16, imgRow1CenterY, 28, 18, pdfSigStyles.sekretaris2.scale);
} else if (sigImgs.ttd_sekretaris_rt) {
addSigImageFit(sigImgs.ttd_sekretaris_rt, leftX, imgRow1CenterY, 36, 19, pdfSigStyles.sekretaris.scale);
} else if (sigImgs.ttd_sekretaris2_rt) {
addSigImageFit(sigImgs.ttd_sekretaris2_rt, leftX, imgRow1CenterY, 36, 19, pdfSigStyles.sekretaris2.scale);
}
if (sigImgs.ttd_bendahara_rt && sigImgs.ttd_bendahara2_rt) {
addSigImageFit(sigImgs.ttd_bendahara_rt, rightX - 16, imgRow1CenterY, 28, 18, pdfSigStyles.bendahara.scale);
addSigImageFit(sigImgs.ttd_bendahara2_rt, rightX + 16, imgRow1CenterY, 28, 18, pdfSigStyles.bendahara2.scale);
} else if (sigImgs.ttd_bendahara_rt) {
addSigImageFit(sigImgs.ttd_bendahara_rt, rightX, imgRow1CenterY, 36, 19, pdfSigStyles.bendahara.scale);
} else if (sigImgs.ttd_bendahara2_rt) {
addSigImageFit(sigImgs.ttd_bendahara2_rt, rightX, imgRow1CenterY, 36, 19, pdfSigStyles.bendahara2.scale);
}
const sekDisplay = formatCombinedName(cfg.sekretaris_rt, cfg.sekretaris2_rt);
const benDisplay = formatCombinedName(cfg.bendahara_rt, cfg.bendahara2_rt);
doc.text(sekDisplay, leftX, nameRow1Y, { align: 'center' });
doc.text(benDisplay, rightX, nameRow1Y, { align: 'center' });
const sekHalfW = Math.max(24, Math.min(38, doc.getTextWidth(sekDisplay) / 2 + 2));
const benHalfW = Math.max(24, Math.min(38, doc.getTextWidth(benDisplay) / 2 + 2));
doc.line(leftX - sekHalfW, nameRow1Y + 1, leftX + sekHalfW, nameRow1Y + 1);
doc.line(rightX - benHalfW, nameRow1Y + 1, rightX + benHalfW, nameRow1Y + 1);
const maxRow2Scale = Math.max(
sigImgs.ttd_ketua_rt ? pdfSigStyles.ketua.scale : 100,
sigImgs.stempel_rt ? pdfSigStyles.stempel.scale : 100
);
const row2BoxH = Math.max(20, Math.round(19 * Math.min(1.55, maxRow2Scale / 100)));
const sigRow2Y = nameRow1Y + 10;
doc.setFont('helvetica', 'normal');
doc.setFontSize(8.5);
doc.setTextColor(71, 85, 105);
doc.text('Mengetahui,', centerX, sigRow2Y, { align: 'center' });
doc.setFont('helvetica', 'bold');
doc.setTextColor(30, 41, 59);
doc.text('Ketua ' + namaRt, centerX, sigRow2Y + 4.8, { align: 'center' });
const imgRow2CenterY = sigRow2Y + 6.5 + row2BoxH / 2;
if (sigImgs.stempel_rt) {
addSigImageFit(sigImgs.stempel_rt, centerX - 15, imgRow2CenterY, 22, 20, pdfSigStyles.stempel.scale);
}
if (sigImgs.ttd_ketua_rt) {
addSigImageFit(sigImgs.ttd_ketua_rt, centerX + 4, imgRow2CenterY, 36, 19, pdfSigStyles.ketua.scale);
}
const nameRow2Y = sigRow2Y + 6.5 + row2BoxH + 3.5;
doc.setFontSize(8.5);
doc.text(cfg.ketua_rt || '____________________', centerX, nameRow2Y, { align: 'center' });
doc.setDrawColor(30, 41, 59);
doc.line(centerX - 25, nameRow2Y + 1, centerX + 25, nameRow2Y + 1);
const totalPages = doc.internal.getNumberOfPages();
for (let p = 1; p <= totalPages; p++) {
doc.setPage(p);
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(148, 163, 184);
doc.text('SIWARGA GKA (Sistem Informasi Warga GKA) · Laporan Keuangan ' + namaRt, margin, pageH - 8);
doc.text('Halaman ' + p + ' / ' + totalPages, pageW - margin, pageH - 8, { align: 'right' });
}
const fileTag = filterMode.value === 'month' && selectedPeriode.value
? SiwargaAPI.formatPeriodeID(selectedPeriode.value)
: (filters.startDate && filters.endDate
? (SiwargaAPI.formatDateID(filters.startDate) + '_sd_' + SiwargaAPI.formatDateID(filters.endDate))
: 'Semua_Periode');
doc.save('Laporan_Buku_Kas_SIWARGA_' + fileTag + '.pdf');
$q.notify({ type: 'positive', message: 'Laporan PDF berhasil diunduh!' });
} catch (err) {
$q.notify({ type: 'negative', message: err && err.message ? err.message : 'Gagal membuat file PDF.' });
} finally {
exportingPdf.value = false;
}
}
function exportCsv() {
const headers = ['Tanggal', 'Tipe', 'Kategori', 'Deskripsi', 'Metode', 'Masuk', 'Keluar', 'Saldo Berjalan', 'Pencatat'];
const lines = [headers.join(',')];
(report.ledger || []).forEach(r => {
const vals = [
SiwargaAPI.formatDateID(r.tanggal), r.tipe, r.kategori, r.deskripsi, r.metode,
r.debit || 0, r.kredit || 0, r.saldo_berjalan || 0, r.dicatat_oleh
].map(v => '"' + String(v || '').replace(/"/g, '""') + '"');
lines.push(vals.join(','));
});
if (activeExtraCards.value.length > 0) {
lines.push('');
lines.push('"INFO TAMBAHAN SALDO REKENING LAMA","Nominal","Keterangan"');
activeExtraCards.value.forEach(ec => {
lines.push([ec.judul, ec.nominal || 0, ec.keterangan || ''].map(v => '"' + String(v || '').replace(/"/g, '""') + '"').join(','));
});
}
const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
const url = URL.createObjectURL(blob);
const a = document.createElement('a');
a.href = url;
const csvTag = filterMode.value === 'month' && selectedPeriode.value
? SiwargaAPI.formatPeriodeID(selectedPeriode.value)
: 'Semua_Periode';
a.download = 'Buku_Kas_SIWARGA_' + csvTag + '.csv';
a.click();
URL.revokeObjectURL(url);
}
onMounted(loadReport);
return {
loading, exportingPdf, canManageSignatures, canManageExtraCards, extraCardsDialog, savingExtraCards, extraCardsDraft, extraCardThemeOptions, activeExtraCards,
extraCardStyle, extraCardTitleClass, extraCardValueClass, extraCardSubClass, extraCardBtnColor,
openExtraCardsDialog, addExtraCardRow, removeExtraCardRow, saveExtraCards,
sigDialog, savingSig, sigSlots, sigNames, sigDraft, sigStyles, savedSigStyles, combinedSekretarisName, combinedBendaharaName,
boldLabel, sigPreviewImgStyle, sigReportImgStyle, resetSigStyle,
openSigDialog, sigSlotPreview, triggerSigFile, onPickSigFile, markRemoveSig, saveSignatures,
currentYm, filterMode, selectedPeriode, periodeOptions, activePeriodLabel,
filters, report, ledgerColumns, loadReport, onChangeFilterMode, shiftMonth, goCurrentMonth, selectRecapMonth,
resetFilters, printReport, exportPdf, exportCsv, formatFuturePeriods, nonIplCategoriesLabel,
formatRupiah: SiwargaAPI.formatRupiah, formatRibuan: SiwargaAPI.formatRibuan, parseRibuan: SiwargaAPI.parseRibuan, syncRibuanDom: SiwargaAPI.syncRibuanDom,
formatDateID: SiwargaAPI.formatDateID, formatPeriodeID: SiwargaAPI.formatPeriodeID
};
}
};