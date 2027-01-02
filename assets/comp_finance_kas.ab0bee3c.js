window.CompFinanceKas = {
props: ['user', 'settings'],
emits: ['settings-updated'],
template: `
<div><div class="row items-center justify-between q-mb-md q-col-gutter-sm"><div class="col-12 col-md-auto"><div class="text-subtitle1 text-md-h6 text-weight-bold text-grey-9">Pencatatan Kas Masuk &amp; Keluar</div><div class="text-caption text-grey-6">Catat pemasukan non-IPL, pengeluaran operasional RT, buat kwitansi pengeluaran tanpa nota, &amp; kwitansi gaji</div></div><div v-if="canManage" class="col-12 col-md-auto"><div class="row q-gutter-xs q-gutter-sm-sm"><q-btn unelevated no-caps color="indigo-8" icon="receipt_long" label="Buat Kwitansi" @click="openPayrollDialog('umum')" /><q-btn outline no-caps color="teal-8" icon="category" label="Pos Anggaran" @click="openKatDialog" /><q-btn unelevated no-caps color="positive" icon="add_circle" label="Kas Masuk" @click="openForm('Masuk')" /><q-btn unelevated no-caps color="deep-orange-7" icon="remove_circle" label="Kas Keluar" @click="openForm('Keluar')" /></div></div></div><div class="row q-col-gutter-sm q-col-gutter-sm-md q-mb-md"><div class="col-6 col-sm-4"><q-card flat class="stat-card q-pa-sm q-pa-sm-md"><div class="text-caption text-grey-6">Kas Masuk (Filter)</div><div class="text-body1 text-sm-h6 text-weight-bolder text-positive mono-num q-mt-xs">{{ formatRupiah(totals.masuk) }}</div></q-card></div><div class="col-6 col-sm-4"><q-card flat class="stat-card q-pa-sm q-pa-sm-md"><div class="text-caption text-grey-6">Kas Keluar (Filter)</div><div class="text-body1 text-sm-h6 text-weight-bolder text-negative mono-num q-mt-xs">{{ formatRupiah(totals.keluar) }}</div></q-card></div><div class="col-12 col-sm-4"><q-card flat class="stat-card q-pa-sm q-pa-sm-md"><div class="text-caption text-grey-6">Selisih Arus Kas</div><div class="text-subtitle1 text-sm-h6 text-weight-bolder mono-num q-mt-xs" :class="totals.net >= 0 ? 'text-teal-9' : 'text-negative'">{{ formatRupiah(totals.net) }}</div></q-card></div></div><q-card flat class="surface-card q-pa-sm q-pa-sm-md"><div class="row q-col-gutter-sm q-mb-md"><div class="col-12 col-sm-3"><q-select v-model="filterTipe" :options="['Semua', 'Masuk', 'Keluar']" outlined dense label="Tipe Transaksi" /></div><div class="col-12 col-sm-4"><siwarga-month-picker
v-model="filterBulan"
label="Filter Bulan"
:allow-all="true"
/></div><div class="col-12 col-sm-5"><q-input v-model="search" outlined dense clearable placeholder="Cari deskripsi, kategori, pencatat..."><template #prepend><q-icon name="search" /></template></q-input></div></div><div
v-if="canManage && (missingBuktiCount > 0 || filterTanpaBukti)"
class="q-pa-xs q-px-sm rounded-borders q-mb-md row items-center justify-between q-col-gutter-xs"
:style="filterTanpaBukti ? 'background:#fff7ed; border:1.5px solid #f97316;' : 'background:#fffbeb; border:1px solid #fcd34d;'"
><div class="col-12 col-sm row no-wrap items-center q-gutter-xs text-caption text-amber-10"><q-icon name="receipt_long" color="deep-orange-7" size="20px" /><span>
Ada <strong>{{ missingBuktiCount }} transaksi pengeluaran</strong> yang belum memiliki bukti nota/kwitansi. Anda dapat membuat <strong>Kwitansi Pengeluaran Resmi</strong> dan langsung melampirkannya ke transaksi terkait.
</span></div><div class="col-12 col-sm-auto"><q-btn
:unelevated="filterTanpaBukti"
:outline="!filterTanpaBukti"
dense no-caps
color="deep-orange-8"
:icon="filterTanpaBukti ? 'filter_alt_off' : 'filter_alt'"
:label="filterTanpaBukti ? 'Tampilkan Semua Transaksi' : ('Lihat Belum Ada Bukti (' + missingBuktiCount + ')')"
class="q-px-sm bg-white"
:class="filterTanpaBukti ? 'bg-deep-orange-8 text-white' : 'bg-white'"
@click="toggleFilterTanpaBukti"
/></div></div><div v-if="$q.screen.lt.md"><div v-if="loading" class="text-center q-pa-lg"><q-spinner color="teal-8" size="32px" /><div class="text-caption text-grey-6 q-mt-sm">Memuat transaksi arus kas...</div></div><div v-else-if="!filteredRows.length" class="text-center q-pa-lg text-grey-6"><q-icon name="swap_vert" size="40px" color="grey-4" /><div class="text-body2 q-mt-xs">Belum ada transaksi kas pada filter ini.</div></div><div v-else class="q-gutter-sm"><div
v-for="row in filteredRows.slice(0, mobileLimit)"
:key="row.id"
class="ipl-mobile-card"
:style="row.tipe === 'Masuk' ? 'border-left: 4px solid #16a34a;' : 'border-left: 4px solid #ea580c;'"
><div class="row items-center justify-between no-wrap q-gutter-xs q-mb-xs"><div class="row items-center q-gutter-xs ellipsis"><q-badge :color="row.tipe === 'Masuk' ? 'positive' : 'deep-orange-7'">{{ row.tipe }}</q-badge><span class="text-caption text-grey-7 text-weight-medium">{{ formatDateID(row.tanggal) }}</span></div><div class="text-subtitle2 text-weight-bolder mono-num" :class="row.tipe === 'Masuk' ? 'text-positive' : 'text-negative'">
{{ row.tipe === 'Masuk' ? '+' : '-' }} {{ formatRupiah(row.nominal) }}
</div></div><div class="text-caption text-teal-9 text-weight-bold">{{ row.kategori }}</div><div class="text-body2 text-grey-9 q-mt-xs" style="line-height: 1.4; word-break: break-word;">
{{ row.deskripsi }}
</div><div class="row items-center justify-between q-mt-sm q-pt-xs" style="border-top: 1px dashed #e2e8f0;"><div class="text-caption text-grey-6 ellipsis q-pr-xs">
{{ row.metode || 'Tunai' }} · {{ row.dicatat_oleh || '-' }}
</div><div class="row items-center q-gutter-xs no-wrap"><q-chip v-if="row.referensi_id" dense size="xs" :color="String(row.referensi_id).startsWith('DON-') ? 'green-1' : 'teal-1'" :text-color="String(row.referensi_id).startsWith('DON-') ? 'green-9' : 'teal-9'" class="q-ma-none">{{ String(row.referensi_id).startsWith('DON-') ? 'Auto Donasi' : 'Auto IPL' }}</q-chip><q-btn v-if="row.bukti_url" outline dense no-caps size="xs" icon="receipt" label="Bukti" color="teal-8" @click="viewBukti(row)" /><q-btn
v-if="canManage && row.tipe === 'Keluar' && !row.bukti_url"
unelevated dense no-caps size="xs" icon="receipt_long" label="Buat Kwitansi" color="deep-orange-7"
class="q-px-xs"
@click="openPayrollFromTx(row)"
/><q-btn
v-else-if="canManage && row.tipe === 'Keluar'"
outline dense no-caps size="xs" icon="print" label="Kwitansi" color="indigo-8"
@click="openPayrollFromTx(row)"
/><q-btn v-if="canManage && !row.referensi_id" flat dense round size="sm" icon="edit" color="indigo-7" @click="openForm(row.tipe, row)" /><q-btn v-if="canManage && !row.referensi_id" flat dense round size="sm" icon="delete" color="negative" @click="deleteTx(row)" /></div></div></div><div v-if="filteredRows.length > mobileLimit" class="text-center q-pt-sm"><q-btn
outline no-caps color="teal-8" size="sm"
:label="'Tampilkan lebih banyak (' + (filteredRows.length - mobileLimit) + ' lagi)'"
@click="mobileLimit += 20"
/></div></div></div><q-table v-else flat bordered wrap-cells :rows="filteredRows" :columns="columns" row-key="id" :loading="loading" :pagination="{ rowsPerPage: 12 }"><template #body-cell-tanggal="props"><q-td :props="props" class="no-wrap-cell">
{{ formatDateID(props.row.tanggal) }}
</q-td></template><template #body-cell-tipe="props"><q-td :props="props" class="no-wrap-cell"><q-badge :color="props.row.tipe === 'Masuk' ? 'positive' : 'deep-orange-7'">{{ props.row.tipe }}</q-badge></q-td></template><template #body-cell-nominal="props"><q-td :props="props" class="mono-num no-wrap-cell text-weight-bold" :class="props.row.tipe === 'Masuk' ? 'text-positive' : 'text-negative'">
{{ props.row.tipe === 'Masuk' ? '+' : '-' }} {{ formatRupiah(props.row.nominal) }}
</q-td></template><template #body-cell-actions="props"><q-td :props="props" class="no-wrap-cell q-gutter-xs"><q-btn v-if="props.row.bukti_url" flat dense round icon="receipt" color="teal-8" @click="viewBukti(props.row)"><q-tooltip>Lihat Bukti / Kwitansi</q-tooltip></q-btn><q-btn
v-if="canManage && props.row.tipe === 'Keluar' && !props.row.bukti_url"
unelevated dense no-caps size="sm" icon="receipt_long" label="Buat Kwitansi" color="deep-orange-7"
class="q-px-sm"
@click="openPayrollFromTx(props.row)"
><q-tooltip>Belum ada bukti nota — buat &amp; lampirkan Kwitansi Pengeluaran PDF</q-tooltip></q-btn><q-btn
v-else-if="canManage && props.row.tipe === 'Keluar'"
flat dense round icon="print" color="indigo-8"
@click="openPayrollFromTx(props.row)"
><q-tooltip>Cetak / Buat Ulang Kwitansi PDF</q-tooltip></q-btn><q-btn v-if="canManage && !props.row.referensi_id" flat dense round icon="edit" color="indigo-7" @click="openForm(props.row.tipe, props.row)" /><q-btn v-if="canManage && !props.row.referensi_id" flat dense round icon="delete" color="negative" @click="deleteTx(props.row)" /><q-chip v-if="props.row.referensi_id" dense size="xs" :color="String(props.row.referensi_id).startsWith('DON-') ? 'green-1' : 'teal-1'" :text-color="String(props.row.referensi_id).startsWith('DON-') ? 'green-9' : 'teal-9'">{{ String(props.row.referensi_id).startsWith('DON-') ? 'Auto Donasi' : 'Auto IPL' }}</q-chip></q-td></template></q-table></q-card><q-dialog v-model="dialog" persistent><q-card style="width: 520px; max-width: 95vw;"><q-card-section :class="form.tipe === 'Masuk' ? 'bg-positive text-white' : 'bg-deep-orange-7 text-white'" class="row items-center justify-between"><div class="text-subtitle1 text-weight-bold">{{ form.id ? 'Edit Transaksi Kas' : ('Catat Kas ' + form.tipe) }}</div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section style="max-height: 78vh; overflow-y: auto;"><q-form @submit.prevent="submitForm" class="q-gutter-sm"><div class="row q-col-gutter-sm"><div class="col-6"><q-input v-model="form.tanggal" type="date" outlined dense label="Tanggal *" :rules="[v=>!!v||'Wajib']" /></div><div class="col-6"><q-select v-model="form.tipe" :options="['Masuk', 'Keluar']" outlined dense label="Tipe Kas" @update:model-value="onTipeChange" /></div><div class="col-12 col-sm-7"><q-select
v-model="form.kategori"
:options="activeKategoriOptions"
outlined dense label="Kategori Pos Anggaran *"
:rules="[v=>!!v||'Pilih kategori']"
><template #after v-if="canManage"><q-btn flat dense round icon="tune" color="teal-8" @click="openKatDialog"><q-tooltip>Kelola Kategori Pos Anggaran</q-tooltip></q-btn></template></q-select></div><div class="col-12 col-sm-5"><q-select
v-model="form.metode"
:options="['Tunai', 'Transfer Bank', 'QRIS']"
outlined dense
label="Metode"
@update:model-value="onMetodeChange"
/></div></div><div v-if="form.metode === 'Transfer Bank'" class="q-pa-sm rounded-borders" style="background: var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-border, #99f6e4);"><template v-if="bankSelectOptions.length"><q-select
v-model="form.rekening_tujuan"
:options="bankSelectOptions"
option-value="value"
option-label="label"
emit-value map-options
outlined dense
bg-color="white"
:label="form.tipe === 'Masuk' ? 'Rekening Tujuan Transfer (Kas RT) *' : 'Rekening Sumber Transfer (Kas RT) *'"
><template #prepend><q-icon name="account_balance" color="teal-8" /></template></q-select><div v-if="selectedBankAccount" class="row items-center justify-between no-wrap q-mt-xs q-px-xs"><div class="text-caption text-teal-10 ellipsis"><strong>{{ selectedBankAccount.bank }}</strong> ·
<span class="mono-num text-weight-bold">{{ selectedBankAccount.norek }}</span><span v-if="selectedBankAccount.atas_nama"> (a.n. {{ selectedBankAccount.atas_nama }})</span></div><q-btn flat dense round size="sm" color="teal-9" icon="content_copy" @click="copyBankNorek(selectedBankAccount)"><q-tooltip>Salin nomor rekening</q-tooltip></q-btn></div></template><div v-else class="text-caption text-amber-10"><q-icon name="info" size="15px" class="q-mr-xs" />Belum ada nomor rekening aktif di menu Pengaturan RT.
</div></div><q-input
:model-value="formatRibuan(form.nominal, true)"
@update:model-value="v => form.nominal = parseRibuan(v)"
@input="e => syncRibuanDom(e, true)"
inputmode="numeric"
prefix="Rp"
placeholder="0"
class="mono-num"
outlined dense
label="Nominal (Rp) *"
:rules="[() => Number(form.nominal) > 0 || 'Nominal harus lebih dari Rp 0']"
/><q-input v-model="form.deskripsi" type="textarea" rows="3" outlined dense label="Uraian / Keterangan Transaksi *" :rules="[v=>!!v||'Wajib']" /><div class="q-gutter-xs"><div class="row q-col-gutter-xs"><div class="col-6"><q-btn
unelevated no-caps color="teal-8" icon="photo_camera"
label="Foto Nota (Kamera)"
class="full-width"
:loading="compressingKasUpload"
@click="triggerKasCamera"
/><input ref="kasCameraInput" type="file" accept="image/*" capture="environment" style="display:none;" @change="onKasCameraPicked" /></div><div class="col-6"><q-btn
outline no-caps color="indigo-8" icon="photo_library"
label="Galeri / File PDF"
class="full-width"
:loading="compressingKasUpload"
@click="triggerKasGallery"
/></div></div><q-file
ref="kasFilePicker"
v-model="uploadFile"
outlined dense clearable
accept=".jpg,.jpeg,.png,.webp,.pdf"
label="Upload Foto Nota / Kwitansi (Foto otomatis dikompres < 1 MB)"
@update:model-value="onPickUploadFile"
><template #prepend><q-icon name="receipt_long" /></template></q-file><div v-if="uploadSizeInfo" class="q-pa-xs q-px-sm rounded-borders bg-teal-1 text-teal-10 text-caption row items-center no-wrap q-gutter-xs"><q-icon name="compress" size="16px" color="teal-8" /><span>{{ uploadSizeInfo }}</span></div></div><div
v-if="uploadPreviewUrl || (uploadFile && uploadFile.type === 'application/pdf') || (!uploadFile && form.bukti_url)"
class="q-pa-sm rounded-borders bg-grey-1"
style="border: 1px dashed #94a3b8;"
><div class="row items-center justify-between q-mb-xs"><div class="text-caption text-weight-bold text-grey-8"><q-icon name="preview" size="15px" color="teal-8" class="q-mr-xs" />
{{ uploadFile ? 'Pratinjau File yang Akan Diunggah' : 'Bukti Tersimpan Saat Ini' }}
</div><div class="row items-center q-gutter-xs"><span v-if="uploadFile && uploadFile.size" class="text-caption text-grey-6">
{{ (uploadFile.size / 1024).toFixed(0) }} KB
</span><q-btn
v-if="uploadPreviewUrl || (!uploadFile && form.bukti_url)"
flat dense no-caps size="sm"
color="indigo-8"
icon="zoom_in"
label="Perbesar"
@click="previewCurrentUpload"
/></div></div><div v-if="uploadPreviewUrl" class="text-center"><img
:src="uploadPreviewUrl"
alt="Pratinjau bukti transfer"
class="cursor-pointer rounded-borders"
style="max-width: 100%; max-height: 220px; object-fit: contain; border: 1px solid #e2e8f0; background: #ffffff;"
@click="previewCurrentUpload"
/></div><div v-else-if="uploadFile && uploadFile.type === 'application/pdf'" class="row items-center q-gutter-sm q-pa-xs bg-white rounded-borders" style="border: 1px solid #e2e8f0;"><q-icon name="picture_as_pdf" color="red-7" size="28px" /><div class="col ellipsis"><div class="text-body2 text-weight-bold ellipsis">{{ uploadFile.name }}</div><div class="text-caption text-grey-6">Dokumen PDF siap diunggah ke Google Drive</div></div></div><div v-else-if="form.bukti_url && !form.bukti_url.endsWith('/preview')" class="text-center"><img
:src="form.bukti_url"
alt="Bukti tersimpan"
class="cursor-pointer rounded-borders"
style="max-width: 100%; max-height: 200px; object-fit: contain; border: 1px solid #e2e8f0; background: #ffffff;"
@click="previewCurrentUpload"
/></div></div><div class="row justify-end q-gutter-sm q-mt-md"><q-btn flat label="Batal" v-close-popup /><q-btn type="submit" unelevated :color="form.tipe === 'Masuk' ? 'positive' : 'deep-orange-7'" label="Simpan Transaksi" :loading="saving" /></div></q-form></q-card-section></q-card></q-dialog><q-dialog v-model="katDialog" persistent><q-card style="width: 680px; max-width: 96vw;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div><div class="text-subtitle1 text-weight-bold">Kelola Kategori Pos Anggaran</div><div class="text-caption text-teal-1">Tambah, edit, atau aktif/nonaktifkan kategori Kas Masuk &amp; Kas Keluar</div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="q-gutter-md"><q-form @submit.prevent="submitKategori" class="q-pa-md rounded-borders bg-grey-1" style="border: 1px solid #e2e8f0;"><div class="row items-center justify-between q-mb-sm"><div class="text-subtitle2 text-weight-bold text-teal-9">
{{ katForm.id ? 'Edit Kategori Pos Anggaran' : 'Tambah Kategori Pos Anggaran Baru' }}
</div><q-btn v-if="katForm.id" flat dense size="sm" color="grey-7" label="Batal Edit" @click="resetKatForm" /></div><div class="row q-col-gutter-sm"><div class="col-12 col-sm-3"><q-select v-model="katForm.tipe" :options="['Masuk', 'Keluar']" outlined dense bg-color="white" label="Tipe Kas *" /></div><div class="col-12 col-sm-5"><q-input v-model="katForm.nama" outlined dense bg-color="white" label="Nama Pos Anggaran *" :rules="[v=>!!v||'Wajib diisi']" placeholder="Misal: Dana 17 Agustus" /></div><div class="col-12 col-sm-4"><q-select v-model="katForm.status" :options="['Aktif', 'Nonaktif']" outlined dense bg-color="white" label="Status" /></div><div class="col-12 col-sm-9"><q-input v-model="katForm.keterangan" outlined dense bg-color="white" label="Keterangan (Opsional)" placeholder="Deskripsi singkat penggunaan pos anggaran" /></div><div class="col-12 col-sm-3 row items-center justify-end"><q-btn type="submit" unelevated color="teal-8" :icon="katForm.id ? 'save' : 'add'" :label="katForm.id ? 'Simpan' : 'Tambah'" class="full-width" :loading="savingKat" /></div></div></q-form><div class="row items-center justify-between q-gutter-sm"><q-btn-toggle
v-model="katFilterTipe"
dense unelevated toggle-color="teal-8" color="grey-2" text-color="grey-8"
:options="[{label:'Semua (' + kategoriList.length + ')', value:'Semua'}, {label:'Kas Masuk', value:'Masuk'}, {label:'Kas Keluar', value:'Keluar'}]"
/><div class="text-caption text-grey-6">Kategori <strong>Nonaktif</strong> disembunyikan dari form catat kas baru.</div></div><q-list bordered separator class="rounded-borders" style="max-height: 300px; overflow-y: auto;"><q-item v-for="k in filteredKategoriList" :key="k.id" dense class="q-py-xs"><q-item-section avatar><q-badge :color="k.tipe === 'Masuk' ? 'positive' : 'deep-orange-7'">{{ k.tipe }}</q-badge></q-item-section><q-item-section><q-item-label class="text-weight-bold" :class="k.status === 'Nonaktif' ? 'text-grey-5 text-strike' : 'text-grey-9'">
{{ k.nama }}
<q-badge class="q-ml-xs" :color="k.status === 'Aktif' ? 'teal-7' : 'grey-5'">{{ k.status }}</q-badge></q-item-label><q-item-label caption v-if="k.keterangan">{{ k.keterangan }}</q-item-label></q-item-section><q-item-section side><div class="row items-center q-gutter-xs"><q-btn flat dense round size="sm" icon="edit" color="indigo-7" @click="editKategori(k)"><q-tooltip>Edit Kategori</q-tooltip></q-btn><q-toggle
:model-value="k.status === 'Aktif'"
color="teal-8"
dense
@update:model-value="val => toggleKategori(k, val)"
><q-tooltip>{{ k.status === 'Aktif' ? 'Nonaktifkan' : 'Aktifkan' }}</q-tooltip></q-toggle></div></q-item-section></q-item><q-item v-if="!filteredKategoriList.length"><q-item-section class="text-center text-grey-6 q-py-md">Belum ada kategori pada filter ini.</q-item-section></q-item></q-list></q-card-section><q-card-actions align="right" class="q-px-md q-pb-md"><q-btn flat label="Tutup" v-close-popup /></q-card-actions></q-card></q-dialog><q-dialog v-model="buktiDialog" :maximized="$q.screen.lt.sm"><q-card style="width: 860px; max-width: 96vw;"><q-card-section class="bg-teal-9 text-white row items-center justify-between no-wrap q-py-sm"><div class="ellipsis q-pr-sm"><div class="text-subtitle1 text-weight-bold ellipsis">Bukti Transaksi Kas</div><div class="text-caption text-teal-2 ellipsis">
{{ formatDateID(buktiItem.tanggal) }} · {{ buktiItem.kategori || '-' }} · {{ formatRupiah(buktiItem.nominal) }}
</div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><div class="bg-grey-2 q-px-md q-py-xs row items-center justify-between q-gutter-xs" style="border-bottom: 1px solid #e2e8f0;"><div class="row items-center q-gutter-xs" v-if="!buktiItem._loading && !buktiItem._error && buktiItem._resolvedUrl && !buktiItem._isPdf"><q-btn outline dense size="sm" color="grey-8" icon="zoom_out" @click="zoomBukti(-0.25)" :disable="buktiZoom <= 0.5"><q-tooltip>Perkecil</q-tooltip></q-btn><q-btn flat dense size="sm" color="teal-9" :label="Math.round(buktiZoom * 100) + '%'" @click="resetBuktiView"><q-tooltip>Reset ukuran 100%</q-tooltip></q-btn><q-btn outline dense size="sm" color="grey-8" icon="zoom_in" @click="zoomBukti(0.25)" :disable="buktiZoom >= 3"><q-tooltip>Perbesar</q-tooltip></q-btn><q-btn outline dense size="sm" color="grey-8" icon="rotate_right" label="Putar" @click="rotateBukti" /><span class="text-caption text-grey-6 gt-xs q-ml-xs">(Klik gambar untuk zoom cepat)</span></div><div v-else class="text-caption text-grey-7">
{{ buktiItem._loading ? 'Memuat dokumen terenkripsi...' : (buktiItem._isPdf ? 'Pratinjau Dokumen PDF' : 'Pratinjau Bukti Kas') }}
</div><div class="row items-center q-gutter-xs"><q-btn
v-if="buktiItem._resolvedUrl"
outline dense no-caps size="sm"
color="teal-9"
icon="download"
label="Unduh"
type="a"
:href="buktiItem._resolvedUrl"
:download="buktiItem._fileName || ('Bukti_Kas_' + (buktiItem.id || 'nota') + (buktiItem._isPdf ? '.pdf' : '.jpg'))"
/><q-btn
v-if="buktiItem.bukti_id || buktiItem.bukti_url"
outline dense no-caps size="sm"
color="indigo-8"
icon="open_in_new"
label="Buka Tab Baru"
@click="openBuktiInNewTab(buktiItem)"
/></div></div><q-card-section
class="q-pa-md text-center"
style="background: #1e293b; min-height: 360px; max-height: 72vh; overflow: auto;"
><div v-if="buktiItem._loading" class="column items-center justify-center text-white q-py-xl" style="min-height: 300px;"><q-spinner-dots color="teal-3" size="46px" /><div class="text-body2 q-mt-md text-teal-1">Memuat bukti transaksi secara aman...</div><div class="text-caption text-grey-4 q-mt-xs">Mengambil file dari Google Drive Private melalui server</div></div><div v-else-if="buktiItem._error" class="column items-center justify-center text-white q-py-xl" style="min-height: 300px;"><q-icon name="error_outline" color="amber-4" size="48px" /><div class="text-subtitle2 q-mt-sm text-amber-2">Gagal Memuat Pratinjau Dokumen</div><div class="text-caption text-grey-3 q-mt-xs q-mb-md" style="max-width: 440px;">{{ buktiItem._error }}</div><q-btn unelevated dense no-caps color="teal-7" icon="refresh" label="Coba Muat Ulang" @click="viewBukti(buktiItem)" /></div><iframe
v-else-if="buktiItem._resolvedUrl && buktiItem._isPdf"
:src="buktiItem._resolvedUrl"
style="width: 100%; height: 66vh; border: none; border-radius: 8px; background: #fff;"
/><img
v-else-if="buktiItem._resolvedUrl"
:src="buktiItem._resolvedUrl"
alt="Nota kas"
@click="toggleBuktiZoom"
:style="buktiZoom > 1
? { height: Math.round(68 * buktiZoom) + 'vh', width: 'auto', maxWidth: 'none', borderRadius: '8px', background: '#fff', cursor: 'zoom-out', transform: buktiRotate ? ('rotate(' + buktiRotate + 'deg)') : 'none', transition: 'all 0.2s ease' }
: { maxWidth: '100%', maxHeight: '66vh', objectFit: 'contain', borderRadius: '8px', background: '#fff', cursor: 'zoom-in', transform: 'scale(' + buktiZoom + ') rotate(' + buktiRotate + 'deg)', transition: 'all 0.2s ease' }"
/></q-card-section><q-card-actions class="bg-white q-px-md q-py-sm justify-between" style="border-top: 1px solid #e2e8f0;"><div class="text-caption text-grey-8 col q-pr-sm" style="word-break: break-word;">
{{ buktiItem.deskripsi }} (<strong>{{ formatRupiah(buktiItem.nominal) }}</strong>)
</div><q-btn flat dense color="grey-8" label="Tutup" v-close-popup /></q-card-actions></q-card></q-dialog><q-dialog v-model="payrollDialog" persistent :maximized="$q.screen.lt.md"><q-card style="width: 1080px; max-width: 98vw;"><q-card-section :class="kwForm.jenis === 'umum' && payrollTab === 'single' ? 'bg-deep-orange-8 text-white' : 'bg-indigo-8 text-white'" class="row items-center justify-between no-wrap q-py-sm"><div class="row items-center q-gutter-sm ellipsis"><q-icon name="receipt_long" size="26px" /><div class="ellipsis"><div class="text-subtitle1 text-weight-bold ellipsis">
{{ kwForm.jenis === 'umum' && payrollTab === 'single' ? 'Kwitansi Pengeluaran Kas RT (Tanpa Nota)' : 'Kwitansi Pengeluaran &amp; Pembayaran Gaji RT' }}
</div><div class="text-caption" style="opacity: 0.9;">
Cetak kwitansi resmi PDF (A5 / A4) lengkap dengan Terbilang, TTD Bendahara &amp; Stempel RT, TTD Penerima, serta simpan ke Google Drive
</div></div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-tabs v-model="payrollTab" dense active-color="teal-9" indicator-color="teal-9" align="left" class="bg-grey-1 text-grey-8" style="border-bottom: 1px solid #e2e8f0;"><q-tab name="single" icon="receipt" :label="kwForm.tx_id ? 'Kwitansi Transaksi Ini' : 'Buat Kwitansi Satuan'" no-caps /><q-tab name="batch" icon="layers" :label="'Gaji Massal (' + activePayrollStaff.length + ' Petugas)'" no-caps /><q-tab name="staff" icon="badge" :label="'Daftar Petugas Gaji (' + payrollStaff.length + ')'" no-caps /></q-tabs><q-card-section class="scroll q-pa-md" :style="$q.screen.lt.md ? 'max-height: calc(100dvh - 110px);' : 'max-height: 78vh;'"><q-tab-panels v-model="payrollTab" animated><q-tab-panel name="single" class="q-pa-none"><div class="row q-col-gutter-md"><div class="col-12 col-md-6"><div v-if="kwForm.tx_id" class="q-pa-sm rounded-borders bg-teal-1 text-teal-10 q-mb-sm row items-center justify-between no-wrap q-gutter-xs" style="border: 1.5px solid var(--siwarga-primary, #0f766e);"><div class="text-caption"><q-icon name="link" size="16px" class="q-mr-xs" /><strong>Melampirkan Bukti ke Transaksi Tersimpan ({{ kwForm.tx_id }})</strong> — Klik tombol hijau di kanan untuk mengunggah PDF kwitansi langsung sebagai bukti transaksi ini tanpa membuat data ganda.
</div><q-btn flat dense no-caps size="xs" color="grey-8" label="Lepas" @click="kwForm.tx_id = ''" /></div><div class="q-mb-sm"><div class="text-caption text-weight-bold text-grey-8 q-mb-xs">Jenis Kwitansi:</div><q-btn-toggle
v-model="kwForm.jenis"
spread no-caps unelevated dense
:toggle-color="kwForm.jenis === 'umum' ? 'deep-orange-7' : 'indigo-8'"
color="grey-2" text-color="grey-8"
:options="[
{ label: 'Pengeluaran Umum', value: 'umum', icon: 'receipt_long' },
{ label: 'Gaji Security', value: 'security', icon: 'security' },
{ label: 'Gaji Kebersihan', value: 'sampah', icon: 'delete_sweep' }
]"
@update:model-value="onKwJenisChange"
/></div><div v-if="kwForm.jenis !== 'umum'" class="q-pa-sm rounded-borders bg-indigo-1 q-mb-sm" style="border: 1px solid #c7d2fe;"><div class="row items-center justify-between q-mb-xs"><span class="text-caption text-weight-bold text-indigo-10"><q-icon name="person_search" size="15px" class="q-mr-xs" />Pilih Cepat dari Daftar Petugas
</span><q-btn flat dense no-caps size="xs" color="indigo-9" icon="add" label="Kelola Petugas" @click="payrollTab = 'staff'" /></div><div v-if="activePayrollStaff.length" class="row q-gutter-xs"><q-chip
v-for="st in activePayrollStaff"
:key="st.id"
clickable dense size="sm"
:outline="kwForm.staff_id !== st.id"
:color="st.jenis === 'sampah' ? 'green-8' : 'indigo-8'"
:text-color="kwForm.staff_id === st.id ? 'white' : (st.jenis === 'sampah' ? 'green-9' : 'indigo-9')"
:icon="st.jenis === 'sampah' ? 'delete_sweep' : 'security'"
@click="applyStaffToKwForm(st)"
>
{{ st.nama }} · {{ formatRupiah(st.gaji_pokok) }}
</q-chip></div><div v-else class="text-caption text-grey-7">
Belum ada daftar petugas tersimpan. Anda bisa isi manual di bawah atau tambahkan di tab <strong>Daftar Petugas Gaji</strong>.
</div></div><div class="row q-col-gutter-sm"><div v-if="kwForm.jenis !== 'umum'" class="col-6"><siwarga-month-picker
v-model="kwForm.periode"
label="Periode Gaji *"
:allow-all="false"
:show-nav="false"
@update:model-value="onKwAutoMetaChange"
/></div><div :class="kwForm.jenis === 'umum' ? 'col-6' : 'col-6'"><q-input v-model="kwForm.tanggal" type="date" outlined dense label="Tanggal Pembayaran *" @update:model-value="onKwTanggalChange" /></div><div :class="kwForm.jenis === 'umum' ? 'col-6' : 'col-12'"><q-input v-model="kwForm.no_kwitansi" outlined dense label="Nomor Kwitansi" placeholder="KW-OUT/2026-12/001" /></div><div class="col-12 col-sm-7"><q-input
v-model="kwForm.nama_penerima"
outlined dense
:label="kwForm.jenis === 'umum' ? 'Nama Penerima Uang / Toko / Tukang *' : 'Nama Penerima (Petugas) *'"
:placeholder="kwForm.jenis === 'umum' ? 'Contoh: Bapak Suherman / Warung Ibu Siti' : 'Contoh: Bapak Ahmad'"
@update:model-value="syncKwUraianIfAuto"
/></div><div class="col-12 col-sm-5"><q-input
v-model="kwForm.jabatan"
outlined dense
:label="kwForm.jenis === 'umum' ? 'Keterangan / Status Penerima' : 'Jabatan / Tugas'"
:placeholder="kwForm.jenis === 'umum' ? 'Tukang / Penerima / Toko' : 'Security / Petugas Sampah'"
/></div><template v-if="kwForm.jenis === 'umum'"><div class="col-12"><q-input
:model-value="formatRibuan(kwForm.gaji_pokok, true)"
@update:model-value="v => kwForm.gaji_pokok = parseRibuan(v)"
@input="e => syncRibuanDom(e, true)"
inputmode="numeric" prefix="Rp" placeholder="0" class="mono-num"
outlined dense label="Nominal Pengeluaran (Rp) *"
/></div></template><template v-else><div class="col-12 col-sm-4"><q-input
:model-value="formatRibuan(kwForm.gaji_pokok, true)"
@update:model-value="v => kwForm.gaji_pokok = parseRibuan(v)"
@input="e => syncRibuanDom(e, true)"
inputmode="numeric" prefix="Rp" placeholder="0" class="mono-num"
outlined dense label="Gaji Pokok *"
/></div><div class="col-6 col-sm-4"><q-input
:model-value="formatRibuan(kwForm.tunjangan, true)"
@update:model-value="v => kwForm.tunjangan = parseRibuan(v)"
@input="e => syncRibuanDom(e, true)"
inputmode="numeric" prefix="Rp" placeholder="0" class="mono-num"
outlined dense label="Tunjangan / Lembur"
/></div><div class="col-6 col-sm-4"><q-input
:model-value="formatRibuan(kwForm.potongan, true)"
@update:model-value="v => kwForm.potongan = parseRibuan(v)"
@input="e => syncRibuanDom(e, true)"
inputmode="numeric" prefix="Rp" placeholder="0" class="mono-num"
outlined dense label="Potongan (Opsional)"
/></div></template><div class="col-12 col-sm-6"><q-select
v-model="kwForm.kategori_kas"
:options="kategoriKeluar"
outlined dense label="Kategori Pos Kas Keluar"
/></div><div class="col-12 col-sm-6"><q-select
v-model="kwForm.metode"
:options="['Tunai', 'Transfer Bank', 'QRIS']"
outlined dense label="Metode Pembayaran"
/></div><div class="col-12"><q-input v-model="kwForm.no_hp_rekening" outlined dense label="No. HP / Rekening Penerima (Opsional)" placeholder="Contoh: 0812xxxx / BCA 1234-5678" /></div><div class="col-12"><q-input
v-model="kwForm.uraian"
type="textarea" rows="2"
outlined dense
label="Untuk Pembayaran (Uraian Pengeluaran) *"
placeholder="Contoh: Pembelian konsumsi kerja bakti Blok A-C / Upah pangkas rumput taman"
@update:model-value="kwUraianTouched = true"
/></div><div class="col-12"><div class="q-pa-xs q-px-sm rounded-borders bg-grey-1 row items-center q-gutter-md" style="border: 1px solid #e2e8f0;"><q-checkbox v-model="kwOpts.includeTtd" dense size="sm" color="teal-8" label="TTD Bendahara &amp; Stempel RT" /><q-checkbox v-model="kwOpts.includeKetua" dense size="sm" color="indigo-8" label="Mengetahui Ketua RT" /><q-checkbox v-model="kwOpts.showSignPad" dense size="sm" color="deep-orange-7" label="TTD Penerima di Layar" @update:model-value="onToggleSignPad" /></div></div><div v-if="kwOpts.showSignPad" class="col-12"><div class="q-pa-sm rounded-borders bg-grey-1" style="border: 1.5px dashed #0f766e;"><div class="row items-center justify-between q-mb-xs"><span class="text-caption text-weight-bold text-teal-10"><q-icon name="draw" size="15px" class="q-mr-xs" />Tanda Tangan Penerima (Goreskan di kotak putih)
</span><q-btn flat dense no-caps size="xs" color="negative" icon="backspace" label="Hapus TTD" @click="clearReceiverSig" /></div><canvas
ref="receiverSigCanvas"
width="420"
height="120"
class="full-width bg-white rounded-borders"
style="border: 1px solid #cbd5e1; height: 110px; touch-action: none; cursor: crosshair; display: block;"
@pointerdown="startSigDraw"
@pointermove="moveSigDraw"
@pointerup="endSigDraw"
@pointercancel="endSigDraw"
@pointerleave="endSigDraw"
></canvas><div class="text-caption text-grey-6 q-mt-xs" style="font-size: 11px;">
Bisa langsung ditandatangani penerima di layar HP/PC. Jika dikosongkan, area tanda tangan tetap kosong untuk tanda tangan basah setelah dicetak.
</div></div></div></div></div><div class="col-12 col-md-6"><div class="text-caption text-weight-bold text-grey-7 q-mb-xs row items-center justify-between"><span><q-icon name="preview" size="15px" color="teal-8" class="q-mr-xs" />Pratinjau Kwitansi Resmi (Ukuran A5 Landscape)</span><q-badge :color="kwForm.jenis === 'umum' ? 'deep-orange-7' : (kwForm.jenis === 'sampah' ? 'green-8' : 'indigo-8')">
{{ kwForm.jenis === 'umum' ? (kwForm.kategori_kas || 'PENGELUARAN UMUM').toUpperCase() : (kwForm.jenis === 'sampah' ? 'PETUGAS SAMPAH' : 'SECURITY / SATPAM') }}
</q-badge></div><div class="q-pa-md rounded-borders bg-white" style="border: 2px solid var(--siwarga-primary, #0f766e); box-shadow: 0 2px 10px rgba(15,118,110,0.08);"><div class="row items-center justify-between no-wrap q-pb-sm q-mb-sm" style="border-bottom: 2px solid var(--siwarga-primary, #0f766e);"><div class="row items-center no-wrap q-gutter-sm"><siwarga-logo :src="settings && settings.logo_url" :size="40" variant="color" /><div><div class="text-subtitle2 text-weight-bolder text-teal-10" style="line-height: 1.15; letter-spacing: 0.3px;">
{{ kwForm.jenis === 'umum' ? 'KWITANSI PENGELUARAN KAS RT' : 'KWITANSI PEMBAYARAN GAJI' }}
</div><div class="text-caption text-weight-bold text-grey-9" style="line-height: 1.2;">
{{ (settings && settings.nama_rt) || 'RT 009 / RW 004' }} · {{ (settings && settings.nama_lingkungan) || 'Perumahan Griya Kedaung Asri' }}
</div><div class="text-caption text-grey-6" style="font-size: 10px; line-height: 1.2;">
{{ [settings && settings.kelurahan, settings && settings.kota].filter(Boolean).join(', ') }}
</div></div></div><div class="text-right q-pl-xs" style="white-space: nowrap;"><div class="text-caption text-grey-6" style="font-size: 10px;">No. Kwitansi</div><div class="text-caption text-weight-bold text-teal-9 mono-num">{{ kwForm.no_kwitansi || '-' }}</div><q-badge color="teal-1" text-color="teal-10" class="q-mt-xs" style="font-size: 10px;">
{{ kwForm.jenis === 'umum' ? formatDateID(kwForm.tanggal) : formatPeriodeLong(kwForm.periode) }}
</q-badge></div></div><div class="q-gutter-xs text-caption text-grey-9" style="font-size: 12px;"><div class="row no-wrap"><div style="width: 118px; flex-shrink: 0;" class="text-grey-7">Telah terima dari</div><div class="col text-weight-bold">: Kas Pengurus {{ (settings && settings.nama_rt) || 'RT 009 / RW 004' }} {{ (settings && settings.nama_lingkungan) || 'GKA' }}</div></div><div class="row no-wrap items-start"><div style="width: 118px; flex-shrink: 0;" class="text-grey-7 q-pt-xs">Uang sejumlah</div><div class="col q-pa-xs q-px-sm rounded-borders text-weight-bold text-teal-10" style="background: var(--siwarga-primary-soft, #f0fdfa); border-left: 3px solid var(--siwarga-primary, #0f766e); font-style: italic;">
# {{ terbilangRupiah(kwNetTotal) }} #
</div></div><div class="row no-wrap"><div style="width: 118px; flex-shrink: 0;" class="text-grey-7">Untuk pembayaran</div><div class="col text-weight-medium">: {{ kwForm.uraian || '-' }}</div></div><div v-if="kwForm.jenis !== 'umum' && (Number(kwForm.tunjangan) > 0 || Number(kwForm.potongan) > 0)" class="q-pa-xs q-px-sm rounded-borders bg-grey-1 text-caption" style="border: 1px dashed #cbd5e1; font-size: 11px;">
Gaji Pokok: <strong class="mono-num">{{ formatRupiah(kwForm.gaji_pokok) }}</strong><span v-if="Number(kwForm.tunjangan) > 0" class="text-positive q-ml-sm">+ Tunjangan/Lembur: <strong class="mono-num">{{ formatRupiah(kwForm.tunjangan) }}</strong></span><span v-if="Number(kwForm.potongan) > 0" class="text-negative q-ml-sm">- Potongan: <strong class="mono-num">{{ formatRupiah(kwForm.potongan) }}</strong></span></div><div v-else-if="kwForm.jenis === 'umum'" class="q-pa-xs q-px-sm rounded-borders bg-grey-1 text-caption" style="border: 1px dashed #cbd5e1; font-size: 11px;">
Pos Anggaran: <strong>{{ kwForm.kategori_kas || '-' }}</strong><span v-if="kwForm.jabatan" class="q-ml-sm">· Ket: <strong>{{ kwForm.jabatan }}</strong></span></div><div v-if="kwForm.no_hp_rekening" class="row no-wrap"><div style="width: 118px; flex-shrink: 0;" class="text-grey-7">HP / Rekening</div><div class="col text-grey-8">: {{ kwForm.no_hp_rekening }}</div></div></div><div class="row items-end justify-between q-mt-md q-pt-sm" style="border-top: 1px dashed #cbd5e1;"><div class="col-12 col-sm-5 q-mb-sm"><div class="text-caption text-grey-6" style="font-size: 10px;">Jumlah Dibayarkan:</div><div class="q-px-sm q-py-xs rounded-borders text-subtitle1 text-weight-bolder text-teal-10 mono-num" style="background: var(--siwarga-primary-soft, #f0fdfa); border: 1.5px solid var(--siwarga-primary, #0f766e); display: inline-block;">
{{ formatRupiah(kwNetTotal) }},-
</div><div class="text-caption text-grey-6 q-mt-xs" style="font-size: 10px;">
Metode: <strong>{{ kwForm.metode || 'Tunai' }}</strong></div></div><div class="col-12 col-sm-7"><div class="text-right text-caption text-grey-7 q-mb-xs" style="font-size: 10.5px;">
{{ (settings && settings.kota ? String(settings.kota).split(',')[0] : 'Tangerang Selatan') }}, {{ formatDateLongID(kwForm.tanggal) }}
</div><div class="row text-center q-col-gutter-xs" style="font-size: 10px; line-height: 1.25;"><div :class="kwOpts.includeKetua ? 'col-4' : 'col-6'"><div class="text-grey-7">Bendahara RT</div><div class="row items-center justify-center relative-position no-wrap" style="height: 36px;"><img v-if="kwOpts.includeTtd && !kwOpts.includeKetua && settings && settings.stempel_rt_url" :src="settings.stempel_rt_url" style="max-height: 32px; opacity: 0.78; margin-right: -10px;" alt="Stempel" /><img v-if="kwOpts.includeTtd && settings && settings.ttd_bendahara_rt_url" :src="settings.ttd_bendahara_rt_url" style="max-height: 32px; max-width: 48%;" alt="TTD Bendahara 1" /><img v-if="kwOpts.includeTtd && settings && settings.ttd_bendahara2_rt_url" :src="settings.ttd_bendahara2_rt_url" style="max-height: 32px; max-width: 48%;" alt="TTD Bendahara 2" /></div><div class="text-weight-bold text-grey-9" style="border-top: 1px solid #64748b; padding-top: 2px; word-break: break-word;">
{{ bendaharaDisplayName }}
</div></div><div v-if="kwOpts.includeKetua" class="col-4"><div class="text-grey-7">Mengetahui</div><div class="row items-center justify-center relative-position no-wrap" style="height: 36px;"><img v-if="kwOpts.includeTtd && settings && settings.stempel_rt_url" :src="settings.stempel_rt_url" style="max-height: 32px; opacity: 0.78; margin-right: -12px;" alt="Stempel" /><img v-if="kwOpts.includeTtd && settings && settings.ttd_ketua_rt_url" :src="settings.ttd_ketua_rt_url" style="max-height: 32px;" alt="TTD Ketua" /></div><div class="text-weight-bold text-grey-9" style="border-top: 1px solid #64748b; padding-top: 2px; word-break: break-word;">
{{ (settings && settings.ketua_rt) || 'Ketua RT' }}
</div></div><div :class="kwOpts.includeKetua ? 'col-4' : 'col-6'"><div class="text-grey-7">Yang Menerima</div><div class="row items-center justify-center" style="height: 36px;"><img v-if="receiverSigDataUrl" :src="receiverSigDataUrl" style="max-height: 34px; max-width: 95%;" alt="TTD Penerima" /></div><div class="text-weight-bold text-grey-9" style="border-top: 1px solid #64748b; padding-top: 2px; word-break: break-word;">
{{ kwForm.nama_penerima || '___________________' }}
</div></div></div></div></div></div><div class="row q-col-gutter-sm q-mt-sm"><div class="col-12 col-sm-6"><q-btn
unelevated no-caps color="indigo-8" icon="picture_as_pdf"
label="Download PDF Saja"
class="full-width"
:loading="generatingPdf"
:disable="!kwForm.nama_penerima || kwNetTotal <= 0"
@click="downloadSingleKwitansiPdf"
/></div><div class="col-12 col-sm-6"><q-btn
unelevated no-caps color="teal-8" icon="cloud_upload"
:label="kwForm.tx_id ? 'Simpan &amp; Lampirkan Bukti (Drive)' : 'Catat Kas Keluar &amp; Simpan Drive'"
class="full-width text-weight-bold"
:loading="savingKwitansiKas"
:disable="!kwForm.nama_penerima || kwNetTotal <= 0"
@click="saveSingleKwitansiToKas"
/></div></div><div class="text-caption text-grey-6 q-mt-xs"><q-icon name="info" size="13px" class="q-mr-xs" /><span v-if="kwForm.tx_id"><strong>Simpan &amp; Lampirkan Bukti (Drive)</strong> otomatis membuat PDF kwitansi, menyimpannya ke Google Drive (<code>Bukti_Kas</code>), dan langsung menempelkannya sebagai bukti transaksi <strong>{{ kwForm.tx_id }}</strong>.
</span><span v-else><strong>Catat Kas Keluar &amp; Simpan Drive</strong> otomatis membuat PDF kwitansi, menyimpannya ke Google Drive (<code>Bukti_Kas</code>), dan mencatat pengeluaran ke Arus Kas &amp; Buku Kas RT.
</span></div></div></div></q-tab-panel><q-tab-panel name="batch" class="q-pa-none"><div class="row q-col-gutter-sm items-center q-mb-md"><div class="col-12 col-sm-4"><siwarga-month-picker
v-model="batchForm.periode"
label="Periode Gaji Bulanan"
:allow-all="false"
@update:model-value="initBatchItems"
/></div><div class="col-6 col-sm-3"><q-input v-model="batchForm.tanggal" type="date" outlined dense label="Tanggal Pembayaran" /></div><div class="col-6 col-sm-5"><div class="q-pa-xs q-px-sm rounded-borders bg-grey-1 row items-center q-gutter-sm" style="border: 1px solid #e2e8f0;"><q-checkbox v-model="kwOpts.includeTtd" dense size="sm" color="teal-8" label="TTD &amp; Stempel" /><q-checkbox v-model="kwOpts.includeKetua" dense size="sm" color="indigo-8" label="Ketua RT" /></div></div></div><div v-if="!batchItems.length" class="text-center q-pa-lg bg-grey-1 rounded-borders" style="border: 1px dashed #cbd5e1;"><q-icon name="badge" size="42px" color="grey-5" /><div class="text-subtitle2 text-grey-8 q-mt-sm">Belum Ada Petugas Aktif di Daftar Master</div><div class="text-caption text-grey-6 q-mb-md">Tambahkan nama Security dan Petugas Sampah di tab <strong>Daftar Petugas</strong> agar bisa generate semua kwitansi sekaligus setiap bulan.</div><q-btn unelevated no-caps color="indigo-8" icon="person_add" label="Tambah Petugas Sekarang" @click="payrollTab = 'staff'" /></div><template v-else><div class="row items-center justify-between q-mb-xs"><div class="row items-center q-gutter-xs"><q-btn flat dense no-caps size="sm" color="indigo-8" label="Pilih Semua" @click="setBatchSelectAll(true)" /><q-btn flat dense no-caps size="sm" color="grey-7" label="Kosongkan" @click="setBatchSelectAll(false)" /></div><div class="text-caption text-grey-8">
Terpilih: <strong>{{ selectedBatchItems.length }} petugas</strong> · Total: <strong class="text-teal-9 mono-num">{{ formatRupiah(selectedBatchTotal) }}</strong></div></div><q-list bordered separator class="rounded-borders q-mb-md" style="max-height: 330px; overflow-y: auto;"><q-item v-for="b in batchItems" :key="b.staff_id" class="q-py-sm"><q-item-section side top><q-checkbox v-model="b.selected" color="indigo-8" /></q-item-section><q-item-section><div class="row items-center q-col-gutter-sm"><div class="col-12 col-md-5"><div class="text-weight-bold text-grey-9 row items-center q-gutter-xs"><span>{{ b.nama_penerima }}</span><q-badge :color="b.jenis === 'sampah' ? 'green-8' : 'indigo-8'" style="font-size: 10px;">
{{ b.jenis === 'sampah' ? 'Petugas Sampah' : 'Security' }}
</q-badge><q-badge v-if="b.alreadyRecorded" color="teal-1" text-color="teal-9" style="font-size: 10px;"><q-icon name="check_circle" size="11px" class="q-mr-xs" />Sudah tercatat di Kas
</q-badge></div><div class="text-caption text-grey-6">
{{ b.jabatan }} · Pos: {{ b.kategori_kas }} · {{ b.metode }}
</div></div><div class="col-12 col-md-7"><div class="row q-col-gutter-xs items-center"><div class="col-4 col-sm-3"><q-input
:model-value="formatRibuan(b.gaji_pokok, true)"
@update:model-value="v => b.gaji_pokok = parseRibuan(v)"
@input="e => syncRibuanDom(e, true)"
dense outlined inputmode="numeric" label="Gaji" class="mono-num"
/></div><div class="col-4 col-sm-3"><q-input
:model-value="formatRibuan(b.tunjangan, true)"
@update:model-value="v => b.tunjangan = parseRibuan(v)"
@input="e => syncRibuanDom(e, true)"
dense outlined inputmode="numeric" label="+Tunj." class="mono-num"
/></div><div class="col-4 col-sm-3"><q-input
:model-value="formatRibuan(b.potongan, true)"
@update:model-value="v => b.potongan = parseRibuan(v)"
@input="e => syncRibuanDom(e, true)"
dense outlined inputmode="numeric" label="-Pot." class="mono-num"
/></div><div class="col-12 col-sm-3 text-right"><div class="text-caption text-grey-6" style="font-size: 10px;">Total Dibayar</div><div class="text-body2 text-weight-bolder text-teal-9 mono-num">
{{ formatRupiah(Math.max(0, Number(b.gaji_pokok || 0) + Number(b.tunjangan || 0) - Number(b.potongan || 0))) }}
</div></div></div></div></div></q-item-section></q-item></q-list><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><q-btn
unelevated no-caps color="indigo-8" icon="picture_as_pdf"
:label="'Download ' + selectedBatchItems.length + ' Kwitansi (1 PDF A4 · 2/Hal)'"
class="full-width"
:loading="generatingPdf"
:disable="!selectedBatchItems.length"
@click="downloadBatchKwitansiPdf"
/></div><div class="col-12 col-sm-6"><q-btn
unelevated no-caps color="teal-8" icon="cloud_upload"
:label="'Catat ' + selectedBatchUnrecordedCount + ' Belum Tercatat ke Kas & Drive'"
class="full-width"
:loading="savingKwitansiKas"
:disable="!selectedBatchItems.length"
@click="saveBatchKwitansiToKas"
/></div></div><div class="text-caption text-grey-6 q-mt-xs"><q-icon name="content_cut" size="14px" class="q-mr-xs" />PDF Massal disusun rapi <strong>2 kwitansi per lembar A4</strong> lengkap dengan garis potong putus-putus di tengah untuk menghemat kertas.
</div></template></q-tab-panel><q-tab-panel name="staff" class="q-pa-none"><q-form @submit.prevent="saveStaffDraft" class="q-pa-md rounded-borders bg-grey-1 q-mb-md" style="border: 1px solid #cbd5e1;"><div class="row items-center justify-between q-mb-sm"><div class="text-subtitle2 text-weight-bold text-indigo-9">
{{ staffDraft.id ? 'Edit Data Petugas' : 'Tambah Petugas Security / Petugas Sampah' }}
</div><q-btn v-if="staffDraft.id" flat dense size="sm" color="grey-7" label="Batal Edit" @click="resetStaffDraft" /></div><div class="row q-col-gutter-sm"><div class="col-12 col-sm-4"><q-input v-model="staffDraft.nama" outlined dense bg-color="white" label="Nama Petugas *" placeholder="Contoh: Bapak Ahmad" :rules="[v=>!!v||'Wajib diisi']" /></div><div class="col-6 col-sm-4"><q-select
v-model="staffDraft.jenis"
:options="[{label:'Security / Satpam', value:'security'}, {label:'Petugas Sampah / Kebersihan', value:'sampah'}]"
option-value="value" option-label="label" emit-value map-options
outlined dense bg-color="white" label="Jenis Petugas *"
@update:model-value="onStaffDraftJenisChange"
/></div><div class="col-6 col-sm-4"><q-input v-model="staffDraft.jabatan" outlined dense bg-color="white" label="Jabatan / Keterangan Shift" placeholder="Misal: Danru Security / Shift Malam" /></div><div class="col-6 col-sm-3"><q-input
:model-value="formatRibuan(staffDraft.gaji_pokok, true)"
@update:model-value="v => staffDraft.gaji_pokok = parseRibuan(v)"
@input="e => syncRibuanDom(e, true)"
inputmode="numeric" prefix="Rp" placeholder="1.500.000" class="mono-num"
outlined dense bg-color="white" label="Gaji Pokok / Bln *"
/></div><div class="col-6 col-sm-3"><q-select v-model="staffDraft.kategori_kas" :options="kategoriKeluar" outlined dense bg-color="white" label="Kategori Pos Kas" /></div><div class="col-6 col-sm-3"><q-select v-model="staffDraft.metode" :options="['Tunai', 'Transfer Bank', 'QRIS']" outlined dense bg-color="white" label="Metode Default" /></div><div class="col-6 col-sm-3"><q-select v-model="staffDraft.status" :options="['Aktif', 'Nonaktif']" outlined dense bg-color="white" label="Status" /></div><div class="col-12 col-sm-9"><q-input v-model="staffDraft.no_hp_rekening" outlined dense bg-color="white" label="No. HP / Rekening Bank Petugas (Opsional)" placeholder="Contoh: 0812xxx / BRI 1234-5678-90" /></div><div class="col-12 col-sm-3 row items-center justify-end"><q-btn type="submit" unelevated color="indigo-8" :icon="staffDraft.id ? 'save' : 'add'" :label="staffDraft.id ? 'Simpan Perubahan' : 'Tambah Petugas'" class="full-width" :loading="savingStaff" /></div></div></q-form><q-list bordered separator class="rounded-borders" style="max-height: 300px; overflow-y: auto;"><q-item v-for="st in payrollStaff" :key="st.id" class="q-py-sm"><q-item-section avatar><q-avatar :color="st.jenis === 'sampah' ? 'green-1' : 'indigo-1'" :text-color="st.jenis === 'sampah' ? 'green-9' : 'indigo-9'" :icon="st.jenis === 'sampah' ? 'delete_sweep' : 'security'" size="36px" /></q-item-section><q-item-section><q-item-label class="text-weight-bold" :class="st.status === 'Nonaktif' ? 'text-grey-5 text-strike' : 'text-grey-9'">
{{ st.nama }}
<q-badge class="q-ml-xs" :color="st.jenis === 'sampah' ? 'green-8' : 'indigo-8'" style="font-size: 10px;">
{{ st.jenis === 'sampah' ? 'Petugas Sampah' : 'Security' }}
</q-badge><q-badge v-if="st.status === 'Nonaktif'" class="q-ml-xs" color="grey-5" style="font-size: 10px;">Nonaktif</q-badge></q-item-label><q-item-label caption>
{{ st.jabatan }} · Gaji: <strong class="text-teal-9 mono-num">{{ formatRupiah(st.gaji_pokok) }}</strong> · {{ st.kategori_kas }} · {{ st.metode }}
<span v-if="st.no_hp_rekening"> · {{ st.no_hp_rekening }}</span></q-item-label></q-item-section><q-item-section side><div class="row items-center q-gutter-xs"><q-btn flat dense round size="sm" icon="receipt" color="teal-8" @click="applyStaffToKwForm(st); payrollTab = 'single';"><q-tooltip>Buat Kwitansi</q-tooltip></q-btn><q-btn flat dense round size="sm" icon="edit" color="indigo-7" @click="editStaffItem(st)"><q-tooltip>Edit Petugas</q-tooltip></q-btn><q-btn flat dense round size="sm" icon="delete" color="negative" @click="removeStaffItem(st)"><q-tooltip>Hapus Petugas</q-tooltip></q-btn></div></q-item-section></q-item><q-item v-if="!payrollStaff.length"><q-item-section class="text-center text-grey-6 q-py-md">
Belum ada daftar petugas Security / Petugas Sampah tersimpan. Tambahkan lewat form di atas!
</q-item-section></q-item></q-list></q-tab-panel></q-tab-panels></q-card-section><q-separator /><q-card-actions align="right" class="q-px-md q-py-sm bg-grey-1"><q-btn flat color="grey-8" label="Tutup" v-close-popup /></q-card-actions></q-card></q-dialog></div>
`,
setup(props, { emit }) {
const { ref, reactive, computed, onMounted, nextTick } = Vue;
const $q = Quasar.useQuasar();
const canManage = computed(() => SiwargaAPI.canManageFinance(props.user, props.settings));
const loading = ref(false);
const saving = ref(false);
const list = ref([]);
const filterTipe = ref('Semua');
const filterBulan = ref('');
const filterTanpaBukti = ref(false);
const periodeFilterOptions = SiwargaAPI.buildPeriodeOptions(true);
const search = ref('');
const mobileLimit = ref(20);
const dialog = ref(false);
const uploadFile = ref(null);
const uploadPreviewUrl = ref('');
const uploadPreparedPayload = ref(null);
const uploadSizeInfo = ref('');
const compressingKasUpload = ref(false);
const kasCameraInput = ref(null);
const kasFilePicker = ref(null);
const buktiDialog = ref(false);
const buktiItem = ref({});
const buktiZoom = ref(1);
const buktiRotate = ref(0);
const kategoriList = ref([]);
const katDialog = ref(false);
const katFilterTipe = ref('Semua');
const savingKat = ref(false);
const katForm = reactive({ id: '', tipe: 'Keluar', nama: '', keterangan: '', status: 'Aktif' });
const kategoriMasuk = computed(() =>
kategoriList.value.filter(k => k.tipe === 'Masuk' && k.status === 'Aktif').map(k => k.nama)
);
const kategoriKeluar = computed(() =>
kategoriList.value.filter(k => k.tipe === 'Keluar' && k.status === 'Aktif').map(k => k.nama)
);
const activeKategoriOptions = computed(() => {
const opts = (form.tipe === 'Masuk' ? kategoriMasuk.value : kategoriKeluar.value).slice();
if (form.id && form.kategori && opts.indexOf(form.kategori) === -1) {
opts.unshift(form.kategori);
}
return opts;
});
const filteredKategoriList = computed(() => {
if (katFilterTipe.value === 'Semua') return kategoriList.value;
return kategoriList.value.filter(k => k.tipe === katFilterTipe.value);
});
const form = reactive({ id: '', tanggal: '', tipe: 'Keluar', kategori: '', deskripsi: '', nominal: 0, metode: 'Tunai', bukti_url: '', bukti_id: '' });
const columns = [
{ name: 'tanggal', label: 'Tanggal', field: 'tanggal', align: 'left', sortable: true, format: val => SiwargaAPI.formatDateID(val) },
{ name: 'tipe', label: 'Tipe', field: 'tipe', align: 'center' },
{ name: 'kategori', label: 'Kategori', field: 'kategori', align: 'left', sortable: true },
{ name: 'deskripsi', label: 'Deskripsi', field: 'deskripsi', align: 'left' },
{ name: 'metode', label: 'Metode', field: 'metode', align: 'center' },
{ name: 'nominal', label: 'Nominal', field: 'nominal', align: 'right', sortable: true },
{ name: 'dicatat_oleh', label: 'Pencatat', field: 'dicatat_oleh', align: 'left' },
{ name: 'actions', label: 'Aksi', field: 'id', align: 'right' }
];
const missingBuktiCount = computed(() =>
list.value.filter(r => {
if (r.tipe !== 'Keluar') return false;
if (filterBulan.value && !String(r.tanggal || '').startsWith(filterBulan.value)) return false;
return !String(r.bukti_url || '').trim();
}).length
);
function toggleFilterTanpaBukti() {
filterTanpaBukti.value = !filterTanpaBukti.value;
if (filterTanpaBukti.value) filterTipe.value = 'Keluar';
}
const filteredRows = computed(() => {
const q = (search.value || '').toLowerCase();
return list.value.filter(r => {
if (filterTipe.value !== 'Semua' && r.tipe !== filterTipe.value) return false;
if (filterBulan.value && !String(r.tanggal || '').startsWith(filterBulan.value)) return false;
if (filterTanpaBukti.value && (r.tipe !== 'Keluar' || String(r.bukti_url || '').trim())) return false;
if (!q) return true;
return [r.kategori, r.deskripsi, r.dicatat_oleh, r.metode].some(v => String(v || '').toLowerCase().includes(q));
});
});
const totals = computed(() => {
let masuk = 0, keluar = 0;
filteredRows.value.forEach(r => {
if (r.tipe === 'Masuk') masuk += Number(r.nominal || 0);
else keluar += Number(r.nominal || 0);
});
return { masuk, keluar, net: masuk - keluar };
});
async function loadData() {
loading.value = true;
try {
const [kasRes, katRes] = await Promise.all([
SiwargaAPI.call('getKasList'),
SiwargaAPI.call('getKategoriKas')
]);
list.value = kasRes || [];
kategoriList.value = katRes || [];
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
loading.value = false;
}
}
const activeBankAccounts = computed(() =>
SiwargaAPI.parseBankAccounts(props.settings || {}).filter(a => a.aktif !== false && (a.bank || a.norek))
);
const bankSelectOptions = computed(() =>
activeBankAccounts.value.map(a => {
const val = a.bank + ' · ' + a.norek + (a.atas_nama ? (' (a.n. ' + a.atas_nama + ')') : '');
return {
value: val,
label: a.bank + ' — ' + a.norek + (a.atas_nama ? (' (a.n. ' + a.atas_nama + ')') : ''),
raw: a
};
})
);
const selectedBankAccount = computed(() => {
const found = bankSelectOptions.value.find(o => o.value === form.rekening_tujuan);
return found ? found.raw : null;
});
function onMetodeChange(newMetode) {
if (newMetode === 'Transfer Bank' && !form.rekening_tujuan && bankSelectOptions.value.length) {
form.rekening_tujuan = bankSelectOptions.value[0].value;
}
}
function copyBankNorek(acc) {
if (!acc || !acc.norek) return;
if (navigator.clipboard) {
navigator.clipboard.writeText(acc.norek);
$q.notify({ type: 'positive', message: 'Nomor rekening ' + acc.bank + ' disalin: ' + acc.norek });
}
}
function onTipeChange(newTipe) {
const opts = newTipe === 'Masuk' ? kategoriMasuk.value : kategoriKeluar.value;
if (opts.indexOf(form.kategori) === -1) {
form.kategori = opts[0] || '';
}
}
function triggerKasCamera() {
if (kasCameraInput.value) {
kasCameraInput.value.value = '';
kasCameraInput.value.click();
}
}
function triggerKasGallery() {
if (kasFilePicker.value && typeof kasFilePicker.value.pickFiles === 'function') {
kasFilePicker.value.pickFiles();
}
}
function onKasCameraPicked(ev) {
const f = ev && ev.target && ev.target.files && ev.target.files[0];
if (f) {
uploadFile.value = f;
onPickUploadFile(f);
}
}
async function onPickUploadFile(file) {
uploadPreviewUrl.value = '';
uploadPreparedPayload.value = null;
uploadSizeInfo.value = '';
if (!file) return;
compressingKasUpload.value = true;
try {
const p = await SiwargaAPI.readFileAsPayload(file, { maxBytes: 950 * 1024, maxDim: 1600 });
uploadPreparedPayload.value = p;
const orig = SiwargaAPI.formatFileSize(p.originalSize);
const comp = SiwargaAPI.formatFileSize(p.compressedSize);
if (p.wasCompressed && p.originalSize > p.compressedSize) {
const pct = Math.max(1, Math.round((1 - p.compressedSize / p.originalSize) * 100));
uploadSizeInfo.value = 'Dikompres otomatis: ' + orig + ' → ' + comp + ' (Hemat ' + pct + '% ruang Drive · < 1 MB)';
} else {
uploadSizeInfo.value = 'Ukuran file: ' + comp + ' (Siap simpan ke Google Drive)';
}
if (p && p.mimeType && p.mimeType.startsWith('image/')) {
uploadPreviewUrl.value = p.base64Data;
}
} catch (err) {
uploadFile.value = null;
$q.notify({ type: 'negative', message: err.message });
} finally {
compressingKasUpload.value = false;
}
}
function previewCurrentUpload() {
const url = uploadPreviewUrl.value || form.bukti_url || '';
if (!url) return;
viewBukti({
bukti_url: url,
deskripsi: form.deskripsi || (uploadFile.value ? uploadFile.value.name : 'Pratinjau Bukti Transfer'),
nominal: form.nominal || 0
});
}
function openForm(tipe, row) {
uploadFile.value = null;
uploadPreviewUrl.value = '';
uploadPreparedPayload.value = null;
uploadSizeInfo.value = '';
const defaultRek = bankSelectOptions.value.length ? bankSelectOptions.value[0].value : '';
if (row) {
const cloned = Object.assign({}, row);
let parsedRek = '';
const descStr = String(cloned.deskripsi || '');
const matchRek = descStr.match(/\s*\[([^\]]+)\]\s*$/);
if (matchRek) {
const candidate = matchRek[1].trim();
const existsInOpts = bankSelectOptions.value.some(o => o.value === candidate);
if (existsInOpts) {
parsedRek = candidate;
cloned.deskripsi = descStr.replace(/\s*\[[^\]]+\]\s*$/, '').trim();
}
}
cloned.rekening_tujuan = parsedRek || (cloned.metode === 'Transfer Bank' ? defaultRek : '');
Object.assign(form, cloned);
} else {
const now = new Date();
const localToday = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
const opts = tipe === 'Masuk' ? kategoriMasuk.value : kategoriKeluar.value;
const defaultKat = tipe === 'Masuk'
? (opts.find(n => n !== 'IPL Bulanan') || opts[0] || '')
: (opts[0] || '');
Object.assign(form, {
id: '', tanggal: localToday, tipe: tipe,
kategori: defaultKat,
deskripsi: '', nominal: 0, metode: 'Tunai', rekening_tujuan: defaultRek, bukti_url: '', bukti_id: ''
});
}
dialog.value = true;
}
function resetKatForm() {
Object.assign(katForm, { id: '', tipe: 'Keluar', nama: '', keterangan: '', status: 'Aktif' });
}
function openKatDialog() {
resetKatForm();
katDialog.value = true;
}
function editKategori(k) {
Object.assign(katForm, { id: k.id, tipe: k.tipe, nama: k.nama, keterangan: k.keterangan || '', status: k.status || 'Aktif' });
}
async function submitKategori() {
savingKat.value = true;
try {
await SiwargaAPI.call('saveKategoriKas', Object.assign({}, katForm));
$q.notify({ type: 'positive', message: katForm.id ? 'Kategori pos anggaran diperbarui.' : 'Kategori pos anggaran baru ditambahkan.' });
resetKatForm();
kategoriList.value = await SiwargaAPI.call('getKategoriKas') || [];
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
savingKat.value = false;
}
}
async function toggleKategori(k, isActive) {
const nextStatus = isActive ? 'Aktif' : 'Nonaktif';
try {
const updated = await SiwargaAPI.call('toggleKategoriKas', { id: k.id, status: nextStatus });
k.status = updated.status;
$q.notify({ type: 'info', message: 'Kategori "' + k.nama + '" kini ' + updated.status + '.' });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
}
}
async function submitForm() {
saving.value = true;
try {
const payload = Object.assign({}, form);
let desc = String(payload.deskripsi || '').trim();
if (payload.metode === 'Transfer Bank' && payload.rekening_tujuan) {
const rekTag = '[' + payload.rekening_tujuan + ']';
if (desc.indexOf(rekTag) === -1) {
desc = desc + ' ' + rekTag;
}
}
payload.deskripsi = desc;
delete payload.rekening_tujuan;
if (uploadPreparedPayload.value) {
payload.filePayload = uploadPreparedPayload.value;
} else if (uploadFile.value) {
payload.filePayload = await SiwargaAPI.readFileAsPayload(uploadFile.value, { maxBytes: 950 * 1024, maxDim: 1600 });
}
await SiwargaAPI.call('saveKasTransaction', payload);
$q.notify({ type: 'positive', message: 'Transaksi kas berhasil disimpan.' });
dialog.value = false;
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
saving.value = false;
}
}
function deleteTx(row) {
$q.dialog({ title: 'Hapus Transaksi Kas?', message: row.deskripsi + ' (' + SiwargaAPI.formatRupiah(row.nominal) + ')', cancel: true }).onOk(async () => {
try {
await SiwargaAPI.call('deleteKasTransaction', { id: row.id });
$q.notify({ type: 'positive', message: 'Transaksi kas dihapus.' });
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
}
});
}
async function viewBukti(row) {
const rawUrl = String((row && (row._origBuktiUrl || row.bukti_url)) || '').trim();
const isDirectData = rawUrl.startsWith('data:');
const isDirectPdf = rawUrl.startsWith('data:application/pdf');
buktiItem.value = Object.assign({}, row || {}, {
_origBuktiUrl: rawUrl,
_loading: !isDirectData,
_error: '',
_resolvedUrl: isDirectData ? rawUrl : '',
_isPdf: isDirectPdf,
_fileName: ''
});
buktiZoom.value = 1;
buktiRotate.value = 0;
buktiDialog.value = true;
if (!isDirectData && row && (row.bukti_id || rawUrl)) {
try {
const res = await SiwargaAPI.fetchPrivateDriveFile(row.bukti_id, rawUrl);
if (res && (res.dataUrl || res.objectUrl)) {
const mime = String(res.mimeType || '').toLowerCase();
const isPdf = mime === 'application/pdf' || /\.pdf$/i.test(String(res.fileName || ''));
const resolvedUrl = isPdf ? (res.objectUrl || res.dataUrl) : (res.dataUrl || res.objectUrl);
buktiItem.value = Object.assign({}, buktiItem.value, {
_loading: false,
_error: '',
_resolvedUrl: resolvedUrl,
_isPdf: isPdf,
_fileName: res.fileName || ''
});
} else {
buktiItem.value = Object.assign({}, buktiItem.value, {
_loading: false,
_error: 'File bukti transaksi tidak ditemukan atau kosong.'
});
}
} catch (err) {
buktiItem.value = Object.assign({}, buktiItem.value, {
_loading: false,
_error: (err && err.message) ? err.message : 'Gagal mengambil file bukti dari Google Drive.'
});
}
}
}
async function openBuktiInNewTab(row) {
if (!row) return;
try {
const rawUrl = String(row._origBuktiUrl || row.bukti_url || '').trim();
await SiwargaAPI.openPrivateDriveFile(row.bukti_id, rawUrl, 'Bukti Kas — ' + (row.kategori || 'Transaksi'));
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal membuka dokumen bukti kas.' });
}
}
function zoomBukti(delta) {
const next = Math.round((buktiZoom.value + delta) * 100) / 100;
buktiZoom.value = Math.max(0.5, Math.min(3, next));
}
function toggleBuktiZoom() {
buktiZoom.value = buktiZoom.value > 1 ? 1 : 2;
}
function rotateBukti() {
buktiRotate.value = (buktiRotate.value + 90) % 360;
}
function resetBuktiView() {
buktiZoom.value = 1;
buktiRotate.value = 0;
}
const MONTH_NAMES_FULL = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
const payrollDialog = ref(false);
const payrollTab = ref('single');
const payrollPeriodeOptions = SiwargaAPI.buildPeriodeOptions(false, 12, 3);
const payrollStaff = ref(SiwargaAPI.parsePayrollStaff(props.settings || {}));
const savingStaff = ref(false);
const generatingPdf = ref(false);
const savingKwitansiKas = ref(false);
const kwUraianTouched = ref(false);
const cachedSigUrls = ref(null);
const kwOpts = reactive({
includeTtd: true,
includeKetua: false,
showSignPad: false
});
const receiverSigCanvas = ref(null);
const receiverSigDataUrl = ref('');
let sigDrawing = false;
function getCanvasPoint(evt) {
const c = receiverSigCanvas.value;
if (!c) return { x: 0, y: 0 };
const rect = c.getBoundingClientRect();
return {
x: ((evt.clientX - rect.left) / (rect.width || 1)) * c.width,
y: ((evt.clientY - rect.top) / (rect.height || 1)) * c.height
};
}
function startSigDraw(evt) {
const c = receiverSigCanvas.value;
if (!c) return;
try { c.setPointerCapture(evt.pointerId); } catch (e) {}
sigDrawing = true;
const ctx = c.getContext('2d');
const pt = getCanvasPoint(evt);
ctx.strokeStyle = '#0f172a';
ctx.lineWidth = 2.6;
ctx.lineCap = 'round';
ctx.lineJoin = 'round';
ctx.beginPath();
ctx.moveTo(pt.x, pt.y);
}
function moveSigDraw(evt) {
if (!sigDrawing) return;
const c = receiverSigCanvas.value;
if (!c) return;
const ctx = c.getContext('2d');
const pt = getCanvasPoint(evt);
ctx.lineTo(pt.x, pt.y);
ctx.stroke();
}
function endSigDraw() {
if (!sigDrawing) return;
sigDrawing = false;
const c = receiverSigCanvas.value;
if (!c) return;
receiverSigDataUrl.value = c.toDataURL('image/png');
}
function clearReceiverSig() {
receiverSigDataUrl.value = '';
const c = receiverSigCanvas.value;
if (c) {
const ctx = c.getContext('2d');
ctx.clearRect(0, 0, c.width, c.height);
}
}
function onToggleSignPad(val) {
if (!val) {
receiverSigDataUrl.value = '';
} else {
nextTick(() => {
const c = receiverSigCanvas.value;
if (c && !receiverSigDataUrl.value) {
c.getContext('2d').clearRect(0, 0, c.width, c.height);
}
});
}
}
const kwForm = reactive({
tx_id: '',
staff_id: '',
periode: SiwargaAPI.currentPeriode(),
tanggal: '',
no_kwitansi: '',
jenis: 'umum',
nama_penerima: '',
jabatan: 'Penerima',
gaji_pokok: 0,
tunjangan: 0,
potongan: 0,
kategori_kas: 'Keamanan & PJU',
metode: 'Tunai',
no_hp_rekening: '',
uraian: ''
});
const batchForm = reactive({
periode: SiwargaAPI.currentPeriode(),
tanggal: ''
});
const batchItems = ref([]);
const staffDraft = reactive({
id: '',
nama: '',
jenis: 'security',
jabatan: 'Security / Satpam',
gaji_pokok: 0,
kategori_kas: 'Keamanan & PJU',
metode: 'Tunai',
no_hp_rekening: '',
catatan: '',
status: 'Aktif'
});
const activePayrollStaff = computed(() =>
payrollStaff.value.filter(s => s.status !== 'Nonaktif')
);
const kwNetTotal = computed(() =>
Math.max(0, Number(kwForm.gaji_pokok || 0) + Number(kwForm.tunjangan || 0) - Number(kwForm.potongan || 0))
);
function formatCombinedName(n1, n2) {
const a = String(n1 || '').trim().replace(/\s*&\s*$/, '').trim();
const b = String(n2 || '').trim().replace(/^\s*&\s*/, '').trim();
if (a && b) return a + ' & ' + b;
return a || b || '';
}
const bendaharaDisplayName = computed(() =>
formatCombinedName(props.settings && props.settings.bendahara_rt, props.settings && props.settings.bendahara2_rt) || 'Bendahara RT'
);
const selectedBatchItems = computed(() =>
batchItems.value.filter(b => b.selected && (Number(b.gaji_pokok || 0) + Number(b.tunjangan || 0) - Number(b.potongan || 0)) > 0)
);
const selectedBatchUnrecordedCount = computed(() =>
selectedBatchItems.value.filter(b => !b.alreadyRecorded).length
);
const selectedBatchTotal = computed(() =>
selectedBatchItems.value.reduce((s, b) => s + Math.max(0, Number(b.gaji_pokok || 0) + Number(b.tunjangan || 0) - Number(b.potongan || 0)), 0)
);
function getLocalToday() {
const d = new Date();
return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function formatPeriodeLong(ym) {
const s = String(ym || '').trim();
const p = s.split('-');
if (p.length !== 2) return s || '-';
const mIdx = parseInt(p[1], 10) - 1;
return (MONTH_NAMES_FULL[mIdx] || p[1]) + ' ' + p[0];
}
function formatDateLongID(dateStr) {
const s = String(dateStr || '').trim().substring(0, 10);
const p = s.split('-');
if (p.length !== 3) return s || '-';
const mIdx = parseInt(p[1], 10) - 1;
return parseInt(p[2], 10) + ' ' + (MONTH_NAMES_FULL[mIdx] || p[1]) + ' ' + p[0];
}
function resolveDefaultKategoriForJenis(jenis) {
const opts = kategoriKeluar.value;
if (jenis === 'umum') {
const found = opts.find(n => /operasional|fasilitas|konsumsi|lain/i.test(n));
return found || opts[0] || 'Lain-lain';
}
if (jenis === 'sampah') {
const found = opts.find(n => /sampah|kebersihan/i.test(n));
return found || opts[0] || 'Kebersihan & Sampah';
}
const found = opts.find(n => /keamanan|satpam|security|gaji/i.test(n));
return found || opts[0] || 'Keamanan & PJU';
}
function buildKwitansiNumber(ym, seqNum, jenis) {
const per = String(ym || SiwargaAPI.currentPeriode()).replace(/[^0-9-]/g, '');
const seq = String(seqNum || 1).padStart(3, '0');
return (jenis === 'umum' ? 'KW-OUT/' : 'KW-GAJI/') + per + '/' + seq;
}
function buildDefaultUraian(jenis, periode, nama, jabatan) {
if (jenis === 'umum') {
const namePart = nama ? (' kepada ' + nama) : '';
return 'Pembayaran pengeluaran operasional RT' + namePart;
}
const labelJenis = jenis === 'sampah' ? 'Petugas Sampah' : 'Security';
const perText = formatPeriodeLong(periode);
const namePart = nama ? (' a.n. ' + nama + (jabatan && jabatan.toLowerCase() !== labelJenis.toLowerCase() ? (' (' + jabatan + ')') : '')) : '';
return 'Pembayaran Gaji ' + labelJenis + ' Bulan ' + perText + namePart;
}
function syncKwUraianIfAuto() {
if (!kwUraianTouched.value) {
kwForm.uraian = buildDefaultUraian(kwForm.jenis, kwForm.periode, kwForm.nama_penerima, kwForm.jabatan);
}
}
function onKwAutoMetaChange() {
kwForm.no_kwitansi = buildKwitansiNumber(kwForm.periode, 1, kwForm.jenis);
syncKwUraianIfAuto();
}
function onKwTanggalChange(val) {
if (kwForm.jenis === 'umum' && /^\d{4}-\d{2}/.test(String(val || ''))) {
kwForm.periode = String(val).substring(0, 7);
if (!kwForm.tx_id) {
kwForm.no_kwitansi = buildKwitansiNumber(kwForm.periode, 1, 'umum');
}
}
}
function onKwJenisChange(val) {
if (val === 'umum') {
kwForm.staff_id = '';
kwForm.tunjangan = 0;
kwForm.potongan = 0;
if (!kwForm.jabatan || /security|satpam|sampah/i.test(kwForm.jabatan)) {
kwForm.jabatan = 'Penerima';
}
if (!kwForm.tx_id) {
kwForm.kategori_kas = resolveDefaultKategoriForJenis('umum');
}
} else {
kwForm.jabatan = val === 'sampah' ? 'Petugas Sampah / Kebersihan' : 'Security / Satpam';
if (!kwForm.tx_id) {
kwForm.kategori_kas = resolveDefaultKategoriForJenis(val);
}
}
kwForm.no_kwitansi = buildKwitansiNumber(kwForm.periode, 1, val);
syncKwUraianIfAuto();
}
function applyStaffToKwForm(st) {
if (!st) return;
kwUraianTouched.value = false;
kwForm.staff_id = st.id;
kwForm.jenis = st.jenis === 'sampah' ? 'sampah' : 'security';
kwForm.nama_penerima = st.nama;
kwForm.jabatan = st.jabatan || (kwForm.jenis === 'sampah' ? 'Petugas Sampah' : 'Security / Satpam');
kwForm.gaji_pokok = Number(st.gaji_pokok || 0);
kwForm.tunjangan = 0;
kwForm.potongan = 0;
kwForm.kategori_kas = st.kategori_kas || resolveDefaultKategoriForJenis(kwForm.jenis);
kwForm.metode = st.metode || 'Tunai';
kwForm.no_hp_rekening = st.no_hp_rekening || '';
const staffIdx = Math.max(1, activePayrollStaff.value.findIndex(x => x.id === st.id) + 1);
kwForm.no_kwitansi = buildKwitansiNumber(kwForm.periode, staffIdx);
kwForm.uraian = buildDefaultUraian(kwForm.jenis, kwForm.periode, kwForm.nama_penerima, kwForm.jabatan);
}
function isStaffRecordedInKas(nama, periode) {
const nm = String(nama || '').trim().toLowerCase();
const perLong = formatPeriodeLong(periode).toLowerCase();
if (!nm) return false;
return list.value.some(tx => {
if (tx.tipe !== 'Keluar') return false;
const d = String(tx.deskripsi || '').toLowerCase();
const sameMonth = String(tx.tanggal || '').startsWith(String(periode || ''));
return d.indexOf(nm) !== -1 && (d.indexOf(perLong) !== -1 || sameMonth);
});
}
function initBatchItems() {
const per = batchForm.periode || SiwargaAPI.currentPeriode();
batchItems.value = activePayrollStaff.value.map((st, idx) => ({
selected: true,
staff_id: st.id,
no_kwitansi: buildKwitansiNumber(per, idx + 1),
jenis: st.jenis,
nama_penerima: st.nama,
jabatan: st.jabatan,
gaji_pokok: Number(st.gaji_pokok || 0),
tunjangan: 0,
potongan: 0,
kategori_kas: st.kategori_kas || resolveDefaultKategoriForJenis(st.jenis),
metode: st.metode || 'Tunai',
no_hp_rekening: st.no_hp_rekening || '',
alreadyRecorded: isStaffRecordedInKas(st.nama, per)
}));
}
function setBatchSelectAll(val) {
batchItems.value.forEach(b => { b.selected = Boolean(val); });
}
function openPayrollDialog(initialJenis) {
const mode = initialJenis === 'umum' ? 'umum' : (initialJenis === 'sampah' ? 'sampah' : 'security');
payrollStaff.value = SiwargaAPI.parsePayrollStaff(props.settings || {});
const today = getLocalToday();
const curPer = SiwargaAPI.currentPeriode();
kwUraianTouched.value = mode === 'umum';
kwOpts.showSignPad = false;
clearReceiverSig();
batchForm.periode = curPer;
batchForm.tanggal = today;
Object.assign(kwForm, {
tx_id: '',
staff_id: '',
periode: curPer,
tanggal: today,
no_kwitansi: buildKwitansiNumber(curPer, 1, mode),
jenis: mode,
nama_penerima: '',
jabatan: mode === 'umum' ? 'Penerima' : (mode === 'sampah' ? 'Petugas Sampah / Kebersihan' : 'Security / Satpam'),
gaji_pokok: 0,
tunjangan: 0,
potongan: 0,
kategori_kas: resolveDefaultKategoriForJenis(mode),
metode: 'Tunai',
no_hp_rekening: '',
uraian: mode === 'umum' ? '' : buildDefaultUraian(mode, curPer, '', '')
});
if (mode !== 'umum' && activePayrollStaff.value.length) {
applyStaffToKwForm(activePayrollStaff.value[0]);
}
initBatchItems();
payrollTab.value = 'single';
payrollDialog.value = true;
}
function openPayrollFromTx(row) {
if (!row) return;
payrollStaff.value = SiwargaAPI.parsePayrollStaff(props.settings || {});
const txDate = String(row.tanggal || getLocalToday()).substring(0, 10);
const txPer = /^\d{4}-\d{2}/.test(txDate) ? txDate.substring(0, 7) : SiwargaAPI.currentPeriode();
const textAll = String(row.kategori || '') + ' ' + String(row.deskripsi || '');
const isGaji = /\bgaji\b|\bhonor\b|\bsatpam\b|\bsecurity\b/i.test(textAll);
const isSampah = /sampah|kebersihan/i.test(textAll);
const matchedStaff = payrollStaff.value.find(s => String(row.deskripsi || '').toLowerCase().indexOf(s.nama.toLowerCase()) !== -1);
const detectedJenis = matchedStaff
? matchedStaff.jenis
: (isGaji ? (isSampah ? 'sampah' : 'security') : 'umum');
const txSeq = String(row.id || '').replace(/[^0-9]/g, '').slice(-3) || '001';
kwUraianTouched.value = true;
kwOpts.showSignPad = false;
clearReceiverSig();
batchForm.periode = txPer;
batchForm.tanggal = txDate;
Object.assign(kwForm, {
tx_id: row.id || '',
staff_id: matchedStaff ? matchedStaff.id : '',
periode: txPer,
tanggal: txDate,
no_kwitansi: buildKwitansiNumber(txPer, Number(txSeq) || 1, detectedJenis),
jenis: detectedJenis,
nama_penerima: matchedStaff ? matchedStaff.nama : '',
jabatan: matchedStaff ? matchedStaff.jabatan : (detectedJenis === 'umum' ? 'Penerima' : (isSampah ? 'Petugas Sampah / Kebersihan' : 'Security / Satpam')),
gaji_pokok: Number(row.nominal || 0),
tunjangan: 0,
potongan: 0,
kategori_kas: row.kategori || resolveDefaultKategoriForJenis(detectedJenis),
metode: row.metode || 'Tunai',
no_hp_rekening: matchedStaff ? (matchedStaff.no_hp_rekening || '') : '',
uraian: String(row.deskripsi || '').trim()
});
initBatchItems();
payrollTab.value = 'single';
payrollDialog.value = true;
}
function resetStaffDraft() {
Object.assign(staffDraft, {
id: '',
nama: '',
jenis: 'security',
jabatan: 'Security / Satpam',
gaji_pokok: 0,
kategori_kas: resolveDefaultKategoriForJenis('security'),
metode: 'Tunai',
no_hp_rekening: '',
catatan: '',
status: 'Aktif'
});
}
function onStaffDraftJenisChange(val) {
if (!staffDraft.id) {
staffDraft.jabatan = val === 'sampah' ? 'Petugas Sampah / Kebersihan' : 'Security / Satpam';
staffDraft.kategori_kas = resolveDefaultKategoriForJenis(val);
}
}
function editStaffItem(st) {
Object.assign(staffDraft, Object.assign({}, st));
}
async function persistPayrollStaff(nextArr, okMsg) {
savingStaff.value = true;
try {
const updatedSettings = await SiwargaAPI.call('savePayrollStaff', { staff: nextArr });
payrollStaff.value = SiwargaAPI.parsePayrollStaff(updatedSettings || { payroll_staff_json: JSON.stringify(nextArr) });
emit('settings-updated', updatedSettings);
initBatchItems();
$q.notify({ type: 'positive', message: okMsg });
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
savingStaff.value = false;
}
}
async function saveStaffDraft() {
const nama = String(staffDraft.nama || '').trim();
if (!nama) {
$q.notify({ type: 'warning', message: 'Nama petugas wajib diisi.' });
return;
}
const next = payrollStaff.value.map(s => Object.assign({}, s));
const item = {
id: staffDraft.id || ('STF-' + Date.now()),
nama: nama,
jenis: staffDraft.jenis === 'sampah' ? 'sampah' : 'security',
jabatan: String(staffDraft.jabatan || '').trim() || (staffDraft.jenis === 'sampah' ? 'Petugas Sampah' : 'Security / Satpam'),
gaji_pokok: Math.max(0, Number(staffDraft.gaji_pokok || 0)),
kategori_kas: staffDraft.kategori_kas || resolveDefaultKategoriForJenis(staffDraft.jenis),
metode: staffDraft.metode || 'Tunai',
no_hp_rekening: String(staffDraft.no_hp_rekening || '').trim(),
catatan: String(staffDraft.catatan || '').trim(),
status: staffDraft.status === 'Nonaktif' ? 'Nonaktif' : 'Aktif'
};
const idx = next.findIndex(x => x.id === item.id);
if (idx >= 0) next[idx] = item;
else next.push(item);
await persistPayrollStaff(next, idx >= 0 ? ('Data petugas ' + nama + ' diperbarui.') : ('Petugas ' + nama + ' ditambahkan.'));
resetStaffDraft();
}
function removeStaffItem(st) {
$q.dialog({
title: 'Hapus Petugas?',
message: 'Hapus "' + st.nama + '" dari daftar master petugas? (Riwayat kas sebelumnya tidak terpengaruh)',
cancel: { label: 'Batal', flat: true },
ok: { label: 'Hapus', color: 'negative', unelevated: true }
}).onOk(async () => {
const next = payrollStaff.value.filter(x => x.id !== st.id);
await persistPayrollStaff(next, 'Petugas ' + st.nama + ' dihapus dari daftar.');
});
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
if (!(window.jspdf && window.jspdf.jsPDF)) {
throw new Error('Library jsPDF tidak tersedia.');
}
return window.jspdf.jsPDF;
}
async function fetchSignatureAndLogoDataUrls() {
if (cachedSigUrls.value) return cachedSigUrls.value;
let res = {};
try {
res = await SiwargaAPI.call('getReportSignatureDataUrls') || {};
} catch (e) {
res = {};
}
cachedSigUrls.value = res;
return res;
}
function parseTtdStyles() {
const def = {
ketua: { scale: 100, bold: 0 },
stempel: { scale: 100, bold: 0 },
bendahara: { scale: 100, bold: 0 },
bendahara2: { scale: 100, bold: 0 }
};
try {
const raw = props.settings && props.settings.ttd_styles_json ? JSON.parse(props.settings.ttd_styles_json) : {};
Object.keys(def).forEach(k => {
if (raw && raw[k]) {
def[k] = {
scale: Math.max(50, Math.min(180, Number(raw[k].scale) || 100)),
bold: Math.max(0, Math.min(5, Number(raw[k].bold) || 0))
};
}
});
} catch (e) {}
return def;
}
function applyBoldnessToDataUrl(dataUrl, boldLevel, isStempel) {
return new Promise(resolve => {
if (!dataUrl || typeof dataUrl !== 'string' || dataUrl.indexOf('data:image/') !== 0 || !boldLevel || boldLevel <= 0) {
return resolve(dataUrl);
}
const img = new Image();
img.onload = () => {
try {
const w = img.naturalWidth || img.width || 200;
const h = img.naturalHeight || img.height || 100;
const pad = Math.ceil(Math.max(w, h) * 0.04) + 6;
const canvas = document.createElement('canvas');
canvas.width = w + pad * 2;
canvas.height = h + pad * 2;
const ctx = canvas.getContext('2d');
const b = Math.min(5, Math.max(0, Number(boldLevel) || 0));
const baseR = Math.max(0.6, (Math.max(w, h) / 420) * (isStempel ? 0.55 : 0.72) * (0.5 + b * 0.35));
ctx.drawImage(img, pad, pad, w, h);
const passes = isStempel ? Math.min(3, b) : b;
for (let p = 0; p < passes; p++) {
ctx.drawImage(img, pad, pad, w, h);
}
if (!isStempel || b >= 2) {
const offsets = [
[baseR, 0], [-baseR, 0], [0, baseR], [0, -baseR],
[baseR * 0.7, baseR * 0.7], [-baseR * 0.7, baseR * 0.7],
[baseR * 0.7, -baseR * 0.7], [-baseR * 0.7, -baseR * 0.7]
];
offsets.forEach(o => { ctx.drawImage(img, pad + o[0], pad + o[1], w, h); });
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
function drawKwitansiOnDoc(doc, item, originY, boxH, assets, sigStyles) {
const cfg = props.settings || {};
const namaRt = cfg.nama_rt || 'RT 009 / RW 004';
const namaLingk = cfg.nama_lingkungan || 'Perumahan Griya Kedaung Asri';
const kelKota = [cfg.kelurahan, cfg.kota].filter(Boolean).join(', ');
const kotaShort = cfg.kota ? String(cfg.kota).split(',')[0].trim() : 'Tangerang Selatan';
const marginX = 10;
const boxW = doc.internal.pageSize.getWidth() - marginX * 2;
const gajiPokok = Math.max(0, Number(item.gaji_pokok || 0));
const tunjangan = item.jenis === 'umum' ? 0 : Math.max(0, Number(item.tunjangan || 0));
const potongan = item.jenis === 'umum' ? 0 : Math.max(0, Number(item.potongan || 0));
const netTotal = Math.max(0, gajiPokok + tunjangan - potongan);
const isUmum = item.jenis === 'umum';
const isSampah = item.jenis === 'sampah';
function fitImg(dataUrl, cx, cy, maxW, maxH, scalePct) {
if (!dataUrl || typeof dataUrl !== 'string' || dataUrl.indexOf('data:image/') !== 0) return;
try {
const mult = Math.max(0.5, Math.min(1.8, (Number(scalePct) || 100) / 100));
const effW = maxW * mult;
const effH = maxH * mult;
const pr = doc.getImageProperties(dataUrl);
const ratio = (pr.width || 1) / (pr.height || 1);
let dw = effW;
let dh = dw / ratio;
if (dh > effH) { dh = effH; dw = dh * ratio; }
const fmt = dataUrl.indexOf('image/jpeg') !== -1 || dataUrl.indexOf('image/jpg') !== -1 ? 'JPEG' : 'PNG';
doc.addImage(dataUrl, fmt, cx - dw / 2, cy - dh / 2, dw, dh);
} catch (e) {}
}
doc.setFillColor(255, 255, 255);
doc.setDrawColor(15, 118, 110);
doc.setLineWidth(0.7);
doc.roundedRect(marginX, originY, boxW, boxH, 2.5, 2.5, 'FD');
doc.setDrawColor(153, 246, 228);
doc.setLineWidth(0.25);
doc.roundedRect(marginX + 1.4, originY + 1.4, boxW - 2.8, boxH - 2.8, 1.8, 1.8, 'S');
doc.setFillColor(240, 253, 250);
doc.rect(marginX + 1.6, originY + 1.6, boxW - 3.2, 21.5, 'F');
doc.setDrawColor(15, 118, 110);
doc.setLineWidth(0.55);
doc.line(marginX + 1.6, originY + 23.1, marginX + boxW - 1.6, originY + 23.1);
let textStartX = marginX + 5;
if (assets && assets.logo_rt && assets.logo_rt.indexOf('data:image/') === 0) {
fitImg(assets.logo_rt, marginX + 12.5, originY + 12.3, 14, 14, 100);
textStartX = marginX + 22;
}
doc.setTextColor(15, 118, 110);
doc.setFont('helvetica', 'bold');
doc.setFontSize(12);
doc.text(isUmum ? 'KWITANSI PENGELUARAN KAS RT' : 'KWITANSI PEMBAYARAN GAJI', textStartX, originY + 8.5);
doc.setTextColor(30, 41, 59);
doc.setFontSize(8.8);
doc.text(String(namaRt).toUpperCase() + ' · ' + String(namaLingk).toUpperCase(), textStartX, originY + 13.8);
if (kelKota) {
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(100, 116, 139);
doc.text(kelKota, textStartX, originY + 18.5);
}
const rightEdge = marginX + boxW - 5;
const badgeLabel = isUmum
? String(item.kategori_kas || 'PENGELUARAN UMUM').toUpperCase().slice(0, 22)
: (isSampah ? 'PETUGAS SAMPAH' : 'SECURITY / SATPAM');
if (isUmum) doc.setFillColor(194, 65, 12);
else if (isSampah) doc.setFillColor(22, 101, 52);
else doc.setFillColor(55, 48, 163);
doc.roundedRect(rightEdge - 46, originY + 4.2, 46, 5.5, 1.2, 1.2, 'F');
doc.setTextColor(255, 255, 255);
doc.setFont('helvetica', 'bold');
doc.setFontSize(7.0);
doc.text(badgeLabel, rightEdge - 23, originY + 7.9, { align: 'center' });
doc.setTextColor(15, 118, 110);
doc.setFont('helvetica', 'bold');
doc.setFontSize(8);
doc.text('No: ' + (item.no_kwitansi || '-'), rightEdge, originY + 14.3, { align: 'right' });
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.6);
doc.setTextColor(71, 85, 105);
doc.text(isUmum ? ('Tanggal: ' + SiwargaAPI.formatDateID(item.tanggal)) : ('Periode: ' + formatPeriodeLong(item.periode)), rightEdge, originY + 18.8, { align: 'right' });
const labelX = marginX + 6;
const valX = marginX + 41;
const valW = boxW - 47;
let curY = originY + 29.5;
doc.setFont('helvetica', 'normal');
doc.setFontSize(8.5);
doc.setTextColor(71, 85, 105);
doc.text('Telah terima dari', labelX, curY);
doc.setFont('helvetica', 'bold');
doc.setTextColor(15, 23, 42);
doc.text(':  Kas Pengurus ' + namaRt + ' ' + namaLingk, valX, curY);
curY += 6.2;
doc.setFont('helvetica', 'normal');
doc.setTextColor(71, 85, 105);
doc.text('Uang sejumlah', labelX, curY + 1.2);
const terbilangStr = '# ' + SiwargaAPI.terbilangRupiah(netTotal) + ' #';
doc.setFont('helvetica', 'bolditalic');
doc.setFontSize(8.8);
const terbLines = doc.splitTextToSize(terbilangStr, valW - 8);
const terbBoxH = Math.max(8, terbLines.length * 4.4 + 3.4);
doc.setFillColor(240, 253, 250);
doc.setDrawColor(153, 246, 228);
doc.setLineWidth(0.25);
doc.roundedRect(valX, curY - 3.6, valW, terbBoxH, 1.2, 1.2, 'FD');
doc.setFillColor(15, 118, 110);
doc.rect(valX, curY - 3.6, 1.8, terbBoxH, 'F');
doc.setTextColor(17, 94, 89);
doc.text(terbLines, valX + 4.5, curY + 0.8);
curY += terbBoxH + 3.2;
doc.setFont('helvetica', 'normal');
doc.setFontSize(8.5);
doc.setTextColor(71, 85, 105);
doc.text('Untuk pembayaran', labelX, curY);
doc.setTextColor(15, 23, 42);
const uraianText = ':  ' + String(item.uraian || buildDefaultUraian(item.jenis, item.periode, item.nama_penerima, item.jabatan));
const uraianLines = doc.splitTextToSize(uraianText, valW);
doc.text(uraianLines.slice(0, 2), valX, curY);
curY += Math.max(6, uraianLines.slice(0, 2).length * 4.5 + 1.8);
const detailParts = [];
if (!isUmum && (tunjangan > 0 || potongan > 0)) {
detailParts.push('Gaji Pokok: ' + SiwargaAPI.formatRupiah(gajiPokok));
if (tunjangan > 0) detailParts.push('+ Tunjangan/Lembur: ' + SiwargaAPI.formatRupiah(tunjangan));
if (potongan > 0) detailParts.push('- Potongan: ' + SiwargaAPI.formatRupiah(potongan));
} else if (isUmum) {
detailParts.push('Pos Anggaran: ' + (item.kategori_kas || '-'));
if (item.jabatan) detailParts.push('Penerima: ' + item.jabatan);
} else {
detailParts.push('Jabatan: ' + (item.jabatan || (isSampah ? 'Petugas Sampah' : 'Security / Satpam')));
detailParts.push('Pos Anggaran: ' + (item.kategori_kas || '-'));
}
if (item.no_hp_rekening) {
detailParts.push('HP/Rek: ' + item.no_hp_rekening);
}
doc.setFillColor(248, 250, 252);
doc.setDrawColor(226, 232, 240);
doc.roundedRect(labelX, curY - 2.8, boxW - 12, 6.8, 1, 1, 'FD');
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.6);
doc.setTextColor(71, 85, 105);
const detailLine = doc.splitTextToSize(detailParts.join('   |   '), boxW - 18)[0] || '';
doc.text(detailLine, labelX + 3, curY + 1.6);
const botY = originY + boxH - 48;
doc.setDrawColor(203, 213, 225);
doc.setLineDashPattern([1.5, 1.5], 0);
doc.line(labelX, botY, marginX + boxW - 6, botY);
doc.setLineDashPattern([], 0);
const nomY = botY + 6;
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.8);
doc.setTextColor(100, 116, 139);
doc.text('Jumlah Dibayarkan:', labelX, nomY);
doc.setFillColor(240, 253, 250);
doc.setDrawColor(15, 118, 110);
doc.setLineWidth(0.55);
doc.roundedRect(labelX, nomY + 2.2, 55, 12, 1.5, 1.5, 'FD');
doc.setFont('helvetica', 'bold');
doc.setFontSize(12);
doc.setTextColor(15, 118, 110);
doc.text(SiwargaAPI.formatRupiah(netTotal) + ',-', labelX + 27.5, nomY + 9.8, { align: 'center' });
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.5);
doc.setTextColor(71, 85, 105);
doc.text('Metode: ' + (item.metode || 'Tunai'), labelX, nomY + 19.2);
doc.setFontSize(6.8);
doc.setTextColor(148, 163, 184);
doc.text('SIWARGA GKA · ' + namaRt, labelX, originY + boxH - 4.2);
const sigAreaX = marginX + 66;
const sigAreaW = boxW - 71;
const dateStr = kotaShort + ', ' + formatDateLongID(item.tanggal);
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.8);
doc.setTextColor(71, 85, 105);
doc.text(dateStr, marginX + boxW - 6, botY + 5.2, { align: 'right' });
const showKetua = Boolean(kwOpts.includeKetua);
const colCount = showKetua ? 3 : 2;
const colW = sigAreaW / colCount;
const colCenter = (idx) => sigAreaX + colW * (idx + 0.5);
const titleY = botY + 10.5;
const imgCenterY = botY + 22;
const lineY = originY + boxH - 8.2;
const maxNameW = colW - 4;
const lineHalfW = Math.min(18, (colW - 5) / 2);
function drawCenteredSigName(rawName, cx) {
const txt = String(rawName || '').trim() || '________________';
doc.setFont('helvetica', 'bold');
doc.setTextColor(15, 23, 42);
doc.setFontSize(7.8);
let lines = doc.splitTextToSize(txt, maxNameW);
let fSize = 7.8;
if (lines.length > 1) {
fSize = 6.9;
doc.setFontSize(fSize);
lines = doc.splitTextToSize(txt, maxNameW);
}
lines = lines.slice(0, 2);
const lineH = fSize * 0.44;
const firstY = lines.length === 1 ? (lineY - 1.4) : (lineY - 1.4 - lineH);
lines.forEach((ln, i) => {
doc.text(ln, cx, firstY + i * lineH, { align: 'center' });
});
doc.setDrawColor(100, 116, 139);
doc.setLineWidth(0.25);
doc.line(cx - lineHalfW, lineY, cx + lineHalfW, lineY);
}
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.8);
doc.setTextColor(71, 85, 105);
const benX = colCenter(0);
doc.text('Bendahara RT', benX, titleY, { align: 'center' });
if (kwOpts.includeTtd && assets) {
if (!showKetua && assets.stempel_rt) {
fitImg(assets.stempel_rt, benX - 11, imgCenterY, 17, 15, sigStyles.stempel.scale);
}
if (assets.ttd_bendahara_rt && assets.ttd_bendahara2_rt) {
fitImg(assets.ttd_bendahara_rt, benX - 8, imgCenterY, 18, 14, sigStyles.bendahara.scale);
fitImg(assets.ttd_bendahara2_rt, benX + 8, imgCenterY, 18, 14, sigStyles.bendahara2.scale);
} else if (assets.ttd_bendahara_rt) {
fitImg(assets.ttd_bendahara_rt, (!showKetua && assets.stempel_rt) ? (benX + 3) : benX, imgCenterY, 25, 14, sigStyles.bendahara.scale);
} else if (assets.ttd_bendahara2_rt) {
fitImg(assets.ttd_bendahara2_rt, (!showKetua && assets.stempel_rt) ? (benX + 3) : benX, imgCenterY, 25, 14, sigStyles.bendahara2.scale);
}
}
const benName = formatCombinedName(cfg.bendahara_rt, cfg.bendahara2_rt) || 'Bendahara RT';
drawCenteredSigName(benName, benX);
if (showKetua) {
const ketX = colCenter(1);
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.8);
doc.setTextColor(71, 85, 105);
doc.text('Mengetahui, Ketua RT', ketX, titleY, { align: 'center' });
if (kwOpts.includeTtd && assets) {
if (assets.stempel_rt) {
fitImg(assets.stempel_rt, ketX - 10, imgCenterY, 16, 14, sigStyles.stempel.scale);
}
if (assets.ttd_ketua_rt) {
fitImg(assets.ttd_ketua_rt, ketX + 3, imgCenterY, 24, 14, sigStyles.ketua.scale);
}
}
drawCenteredSigName(cfg.ketua_rt || 'Ketua RT', ketX);
}
const recX = colCenter(showKetua ? 2 : 1);
doc.setFont('helvetica', 'normal');
doc.setFontSize(7.8);
doc.setTextColor(71, 85, 105);
doc.text('Yang Menerima,', recX, titleY, { align: 'center' });
if (item.receiver_sig_data_url && item.receiver_sig_data_url.indexOf('data:image/') === 0) {
fitImg(item.receiver_sig_data_url, recX, imgCenterY, 26, 14, 100);
}
drawCenteredSigName(item.nama_penerima || '________________', recX);
doc.setFont('helvetica', 'normal');
doc.setFontSize(6.8);
doc.setTextColor(100, 116, 139);
doc.text(item.jabatan || (isUmum ? 'Penerima' : (isSampah ? 'Petugas Sampah' : 'Security')), recX, lineY + 3.6, { align: 'center' });
}
async function preparePdfAssets() {
const jsPDF = await ensureJsPdf();
const rawAssets = await fetchSignatureAndLogoDataUrls();
const assets = Object.assign({}, rawAssets);
const sigStyles = parseTtdStyles();
if (kwOpts.includeTtd) {
if (assets.ttd_bendahara_rt && sigStyles.bendahara.bold > 0) {
assets.ttd_bendahara_rt = await applyBoldnessToDataUrl(assets.ttd_bendahara_rt, sigStyles.bendahara.bold, false);
}
if (assets.ttd_bendahara2_rt && sigStyles.bendahara2.bold > 0) {
assets.ttd_bendahara2_rt = await applyBoldnessToDataUrl(assets.ttd_bendahara2_rt, sigStyles.bendahara2.bold, false);
}
if (assets.ttd_ketua_rt && sigStyles.ketua.bold > 0) {
assets.ttd_ketua_rt = await applyBoldnessToDataUrl(assets.ttd_ketua_rt, sigStyles.ketua.bold, false);
}
if (assets.stempel_rt && sigStyles.stempel.bold > 0) {
assets.stempel_rt = await applyBoldnessToDataUrl(assets.stempel_rt, sigStyles.stempel.bold, true);
}
}
return { jsPDF, assets, sigStyles };
}
async function buildSingleKwitansiPdfDoc(item) {
const { jsPDF, assets, sigStyles } = await preparePdfAssets();
const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a5' });
drawKwitansiOnDoc(doc, item, 9, 130, assets, sigStyles);
return doc;
}
function safeSlug(s) {
return String(s || 'petugas').replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_+|_+$/g, '') || 'petugas';
}
async function downloadSingleKwitansiPdf() {
if (!kwForm.nama_penerima || kwNetTotal.value <= 0) {
$q.notify({ type: 'warning', message: 'Isi Nama Penerima dan Nominal terlebih dahulu.' });
return;
}
generatingPdf.value = true;
try {
const item = Object.assign({}, kwForm, { receiver_sig_data_url: receiverSigDataUrl.value });
const doc = await buildSingleKwitansiPdfDoc(item);
const prefix = item.jenis === 'umum' ? 'Kwitansi_Pengeluaran_' : 'Kwitansi_Gaji_';
const fname = prefix + safeSlug(item.nama_penerima) + '_' + (item.jenis === 'umum' ? String(item.tanggal || getLocalToday()) : SiwargaAPI.formatPeriodeID(item.periode)) + '.pdf';
doc.save(fname);
$q.notify({ type: 'positive', message: 'Kwitansi PDF berhasil diunduh: ' + fname });
} catch (err) {
$q.notify({ type: 'negative', message: 'Gagal membuat PDF kwitansi: ' + err.message });
} finally {
generatingPdf.value = false;
}
}
async function saveSingleKwitansiToKas() {
if (!kwForm.nama_penerima || kwNetTotal.value <= 0) {
$q.notify({ type: 'warning', message: 'Isi Nama Penerima dan Nominal terlebih dahulu.' });
return;
}
savingKwitansiKas.value = true;
try {
const item = Object.assign({}, kwForm, { receiver_sig_data_url: receiverSigDataUrl.value });
const doc = await buildSingleKwitansiPdfDoc(item);
const dataUri = doc.output('datauristring');
const b64 = String(dataUri).split(',')[1] || '';
const prefix = item.jenis === 'umum' ? 'Kwitansi_Pengeluaran_' : 'Kwitansi_Gaji_';
const fname = prefix + safeSlug(item.nama_penerima) + '_' + (item.jenis === 'umum' ? String(item.tanggal || getLocalToday()) : SiwargaAPI.formatPeriodeID(item.periode)) + '.pdf';
const rawUraian = String(item.uraian || buildDefaultUraian(item.jenis, item.periode, item.nama_penerima, item.jabatan)).trim();
const desc = item.tx_id
? rawUraian
: (rawUraian + (item.no_kwitansi && rawUraian.indexOf(item.no_kwitansi) === -1 ? (' [' + item.no_kwitansi + ']') : ''));
const txPayload = {
tanggal: item.tanggal || getLocalToday(),
tipe: 'Keluar',
kategori: item.kategori_kas || resolveDefaultKategoriForJenis(item.jenis),
deskripsi: desc,
nominal: kwNetTotal.value,
metode: item.metode || 'Tunai',
filePayload: {
fileName: fname,
mimeType: 'application/pdf',
base64Data: 'data:application/pdf;base64,' + b64
}
};
if (item.tx_id) {
txPayload.id = item.tx_id;
}
await SiwargaAPI.call('saveKasTransaction', txPayload);
doc.save(fname);
$q.notify({
type: 'positive',
timeout: 5000,
message: item.tx_id
? 'Kwitansi PDF tersimpan di Google Drive, otomatis dilampirkan sebagai Bukti transaksi ' + item.tx_id + ', dan terunduh!'
: 'Kwitansi tersimpan ke Google Drive, tercatat di Arus Kas, dan PDF terunduh!'
});
payrollDialog.value = false;
await loadData();
initBatchItems();
} catch (err) {
$q.notify({ type: 'negative', message: 'Gagal menyimpan kwitansi ke Kas Keluar: ' + err.message });
} finally {
savingKwitansiKas.value = false;
}
}
async function downloadBatchKwitansiPdf() {
const targets = selectedBatchItems.value;
if (!targets.length) {
$q.notify({ type: 'warning', message: 'Pilih minimal 1 petugas terlebih dahulu.' });
return;
}
generatingPdf.value = true;
try {
const { jsPDF, assets, sigStyles } = await preparePdfAssets();
const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
const pageW = doc.internal.pageSize.getWidth();
targets.forEach((b, idx) => {
if (idx > 0 && idx % 2 === 0) {
doc.addPage();
}
const isTop = idx % 2 === 0;
const originY = isTop ? 10 : 157;
const item = Object.assign({}, b, {
periode: batchForm.periode,
tanggal: batchForm.tanggal || getLocalToday(),
uraian: buildDefaultUraian(b.jenis, batchForm.periode, b.nama_penerima, b.jabatan)
});
drawKwitansiOnDoc(doc, item, originY, 130, assets, sigStyles);
if (isTop && idx + 1 < targets.length) {
doc.setDrawColor(148, 163, 184);
doc.setLineWidth(0.3);
doc.setLineDashPattern([2, 2], 0);
doc.line(10, 148.5, pageW - 10, 148.5);
doc.setLineDashPattern([], 0);
doc.setFont('helvetica', 'normal');
doc.setFontSize(7);
doc.setTextColor(148, 163, 184);
doc.text('- - - Potong di sini - - -', pageW / 2, 147.5, { align: 'center' });
}
});
const fname = 'Kwitansi_Gaji_Massal_' + SiwargaAPI.formatPeriodeID(batchForm.periode) + '.pdf';
doc.save(fname);
$q.notify({ type: 'positive', message: targets.length + ' kwitansi gaji berhasil diunduh dalam 1 file PDF (' + fname + ')!' });
} catch (err) {
$q.notify({ type: 'negative', message: 'Gagal membuat PDF massal: ' + err.message });
} finally {
generatingPdf.value = false;
}
}
async function saveBatchKwitansiToKas() {
const targets = selectedBatchItems.value.filter(b => !b.alreadyRecorded);
if (!targets.length) {
$q.notify({ type: 'info', message: 'Semua petugas terpilih sudah tercatat di Arus Kas untuk periode ini.' });
return;
}
savingKwitansiKas.value = true;
let savedCount = 0;
try {
const { jsPDF, assets, sigStyles } = await preparePdfAssets();
for (let i = 0; i < targets.length; i++) {
const b = targets[i];
const net = Math.max(0, Number(b.gaji_pokok || 0) + Number(b.tunjangan || 0) - Number(b.potongan || 0));
if (net <= 0) continue;
const item = Object.assign({}, b, {
periode: batchForm.periode,
tanggal: batchForm.tanggal || getLocalToday(),
uraian: buildDefaultUraian(b.jenis, batchForm.periode, b.nama_penerima, b.jabatan)
});
const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a5' });
drawKwitansiOnDoc(doc, item, 9, 130, assets, sigStyles);
const b64 = String(doc.output('datauristring')).split(',')[1] || '';
const fname = 'Kwitansi_Gaji_' + safeSlug(item.nama_penerima) + '_' + SiwargaAPI.formatPeriodeID(item.periode) + '.pdf';
const desc = item.uraian + (item.no_kwitansi ? (' [' + item.no_kwitansi + ']') : '');
await SiwargaAPI.call('saveKasTransaction', {
tanggal: item.tanggal,
tipe: 'Keluar',
kategori: item.kategori_kas || resolveDefaultKategoriForJenis(item.jenis),
deskripsi: desc,
nominal: net,
metode: item.metode || 'Tunai',
filePayload: {
fileName: fname,
mimeType: 'application/pdf',
base64Data: 'data:application/pdf;base64,' + b64
}
});
savedCount++;
}
$q.notify({ type: 'positive', timeout: 6000, message: savedCount + ' transaksi gaji & PDF kwitansi berhasil disimpan ke Google Drive dan Arus Kas!' });
await loadData();
initBatchItems();
} catch (err) {
$q.notify({ type: 'negative', message: 'Berhenti setelah ' + savedCount + ' tersimpan: ' + err.message });
} finally {
savingKwitansiKas.value = false;
}
}
onMounted(loadData);
return {
canManage, loading, saving, filterTipe, filterBulan, filterTanpaBukti, missingBuktiCount, toggleFilterTanpaBukti, periodeFilterOptions, search, mobileLimit,
columns, filteredRows, totals, dialog, form, uploadFile, uploadPreviewUrl, uploadSizeInfo, compressingKasUpload, kasCameraInput, kasFilePicker, triggerKasCamera, triggerKasGallery, onKasCameraPicked, onPickUploadFile, previewCurrentUpload,
kategoriMasuk, kategoriKeluar, activeKategoriOptions,
kategoriList, filteredKategoriList, katDialog, katFilterTipe, savingKat, katForm,
buktiDialog, buktiItem, buktiZoom, buktiRotate,
bankSelectOptions, selectedBankAccount, onMetodeChange, copyBankNorek,
onTipeChange, openForm, submitForm, deleteTx, viewBukti, openBuktiInNewTab, zoomBukti, toggleBuktiZoom, rotateBukti, resetBuktiView,
openKatDialog, resetKatForm, editKategori, submitKategori, toggleKategori,
payrollDialog, payrollTab, payrollPeriodeOptions, payrollStaff, activePayrollStaff, savingStaff,
generatingPdf, savingKwitansiKas, kwUraianTouched, kwOpts, kwForm, kwNetTotal, bendaharaDisplayName,
receiverSigCanvas, receiverSigDataUrl, startSigDraw, moveSigDraw, endSigDraw, clearReceiverSig, onToggleSignPad,
batchForm, batchItems, selectedBatchItems, selectedBatchUnrecordedCount, selectedBatchTotal,
staffDraft, openPayrollDialog, openPayrollFromTx, applyStaffToKwForm, onKwAutoMetaChange, onKwTanggalChange, onKwJenisChange, syncKwUraianIfAuto,
initBatchItems, setBatchSelectAll, resetStaffDraft, onStaffDraftJenisChange, editStaffItem, saveStaffDraft, removeStaffItem,
downloadSingleKwitansiPdf, saveSingleKwitansiToKas, downloadBatchKwitansiPdf, saveBatchKwitansiToKas,
formatPeriodeLong, formatDateLongID, terbilangRupiah: SiwargaAPI.terbilangRupiah,
formatRupiah: SiwargaAPI.formatRupiah, formatRibuan: SiwargaAPI.formatRibuan, parseRibuan: SiwargaAPI.parseRibuan, syncRibuanDom: SiwargaAPI.syncRibuanDom, formatDateID: SiwargaAPI.formatDateID
};
}
};