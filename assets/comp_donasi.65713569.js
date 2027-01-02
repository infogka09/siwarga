window.CompDonasi = {
props: ['user', 'settings'],
emits: ['settings-updated', 'refresh-badges'],
template: `
<div><div class="row items-center justify-between q-mb-md q-col-gutter-sm no-print"><div class="col-12 col-md"><div class="text-subtitle1 text-sm-h6 text-weight-bold text-grey-9 row items-center q-gutter-xs"><q-icon name="volunteer_activism" color="teal-8" size="26px" /><span>Donasi &amp; Sumbangan Warga</span><q-badge v-if="canManageProgram || canVerify" :color="rtEnabled ? 'positive' : 'grey-6'" class="q-px-sm">
{{ rtEnabled ? 'AKTIF (ON)' : 'NONAKTIF (OFF)' }}
</q-badge></div><div class="text-caption text-grey-6">
Penggalangan donasi &amp; sumbangan sukarela warga secara transparan · donasi disetujui otomatis tercatat di Buku Kas RT (Kategori: Donasi / Sumbangan)
</div></div><div class="col-12 col-md-auto row q-col-gutter-xs items-center"><div v-if="canManageProgram" class="col-6 col-sm-auto"><q-btn
unelevated no-caps color="teal-8" icon="add_circle" label="Buat Program Donasi"
padding="7px 14px" class="full-width"
@click="openProgramDialog()"
/></div><div v-if="canVerify && approvedDonations.length" class="col-6 col-sm-auto"><q-btn
outline no-caps color="green-9" icon="table_view" label="Export Excel"
padding="7px 12px" class="full-width bg-white"
:loading="exportingExcel"
@click="exportDonasiExcel"
/></div><div v-if="canVerify && approvedDonations.length" class="col-6 col-sm-auto"><q-btn
outline no-caps color="red-8" icon="picture_as_pdf" label="Export PDF"
padding="7px 12px" class="full-width bg-white"
:loading="exportingPdf"
@click="exportDonasiPdf"
/></div><div class="col-auto"><q-btn flat round dense icon="refresh" color="teal-8" :loading="loading" @click="loadData"><q-tooltip>Muat Ulang Data Donasi</q-tooltip></q-btn></div></div></div><q-card
v-if="canManageProgram"
flat class="q-mb-md rounded-borders"
:style="rtEnabled
? 'background: #f0fdf4; border: 1.5px solid #22c55e;'
: 'background: #f8fafc; border: 1.5px solid #cbd5e1;'"
><q-card-section class="q-py-sm q-px-md row items-center justify-between q-col-gutter-sm"><div class="col-12 col-sm"><div class="row items-center q-gutter-xs"><q-icon :name="rtEnabled ? 'toggle_on' : 'toggle_off'" :color="rtEnabled ? 'positive' : 'grey-6'" size="24px" /><span class="text-subtitle2 text-weight-bold text-grey-9">Pengaktifan Fitur Donasi Warga (Kontrol Ketua RT)</span></div><div class="text-caption text-grey-7 q-mt-xs">
{{ rtEnabled
? 'Saat ON, menu Donasi & Sumbangan tampil di akun seluruh warga dan warga dapat mengirim donasi pada program berstatus Aktif.'
: 'Saat OFF, menu Donasi disembunyikan dari warga biasa. Aktifkan kembali saat RT sedang membuka penggalangan dana.' }}
</div></div><div class="col-12 col-sm-auto"><q-toggle
:model-value="rtEnabled"
:disable="togglingRt"
color="positive"
keep-color
:label="rtEnabled ? 'Donasi AKTIF (ON)' : 'Donasi NONAKTIF (OFF)'"
class="text-weight-bold"
@update:model-value="onToggleRtEnabled"
/></div></q-card-section></q-card><q-banner v-if="!rtEnabled && !canManageProgram" rounded class="bg-amber-1 text-amber-10 q-mb-md" style="border: 1px solid #fcd34d;"><template #avatar><q-icon name="info" color="amber-9" /></template><div class="text-weight-bold">Penggalangan Donasi Sedang Ditutup Sementara</div><div class="text-caption">Ketua RT sedang menonaktifkan fitur Donasi Warga. Riwayat donasi sebelumnya tetap tersimpan rapi.</div></q-banner><div class="row q-col-gutter-sm q-mb-md"><div :class="canVerify ? 'col-6 col-sm-3' : 'col-4'"><q-card flat class="stat-card q-pa-sm q-pa-sm-md full-height"><div class="text-caption text-grey-6">Program Aktif</div><div class="text-h6 text-weight-bolder text-teal-9 mono-num q-mt-xs">{{ summary.total_program_aktif }}</div><div class="text-caption text-grey-6" style="font-size: 11px;">Sedang menerima donasi</div></q-card></div><div :class="canVerify ? 'col-6 col-sm-3' : 'col-4'"><q-card flat class="stat-card q-pa-sm q-pa-sm-md full-height"><div class="text-caption text-grey-6">Total Terkumpul</div><div class="text-subtitle1 text-sm-h6 text-weight-bolder text-positive mono-num q-mt-xs">{{ formatRupiah(summary.total_terkumpul) }}</div><div class="text-caption text-grey-6" style="font-size: 11px;">Tercatat di Buku Kas RT</div></q-card></div><div :class="canVerify ? 'col-6 col-sm-3' : 'col-4'"><q-card flat class="stat-card q-pa-sm q-pa-sm-md full-height"><div class="text-caption text-grey-6">Total Donasi Masuk</div><div class="text-h6 text-weight-bolder text-indigo-9 mono-num q-mt-xs">{{ summary.total_donatur }}</div><div class="text-caption text-grey-6" style="font-size: 11px;">Transaksi terverifikasi</div></q-card></div><div v-if="canVerify" class="col-6 col-sm-3"><q-card
flat class="stat-card q-pa-sm q-pa-sm-md full-height cursor-pointer"
:style="pendingDonations.length ? 'border: 1.5px solid #f97316; background: #fff7ed;' : ''"
@click="activeTab = 'verif'"
><div class="text-caption text-grey-7">Menunggu Verifikasi</div><div class="text-h6 text-weight-bolder mono-num q-mt-xs" :class="pendingDonations.length ? 'text-deep-orange-8' : 'text-grey-5'">
{{ pendingDonations.length }}
</div><div class="text-caption text-grey-6" style="font-size: 11px;">Klik untuk proses</div></q-card></div></div><q-card flat class="surface-card q-mb-md"><q-card-section :class="$q.screen.lt.sm ? 'q-pa-sm' : 'q-pa-md'"><div class="row items-center justify-between q-mb-sm"><div class="text-subtitle2 text-weight-bold text-teal-10 row items-center q-gutter-xs"><q-icon name="campaign" size="20px" /><span>Program Donasi &amp; Sumbangan</span></div><q-btn-toggle
v-if="canManageProgram || canVerify"
v-model="programFilterStatus"
dense unelevated no-caps size="sm"
toggle-color="teal-8" color="grey-2" text-color="grey-8"
:options="[{ label: 'Semua', value: 'Semua' }, { label: 'Aktif', value: 'Aktif' }, { label: 'Selesai', value: 'Selesai' }]"
/></div><div v-if="loading" class="text-center q-pa-lg"><q-spinner color="teal-8" size="32px" /><div class="text-caption text-grey-6 q-mt-sm">Memuat program donasi...</div></div><div v-else-if="!filteredPrograms.length" class="text-center q-pa-xl bg-grey-1 rounded-borders text-grey-6" style="border: 1px dashed #cbd5e1;"><q-icon name="volunteer_activism" size="46px" color="grey-4" /><div class="text-subtitle2 text-grey-8 q-mt-sm">Belum Ada Program Donasi Aktif</div><div class="text-caption q-mt-xs">
{{ canManageProgram ? 'Klik tombol "Buat Program Donasi" di atas untuk memulai penggalangan sumbangan warga.' : 'Saat ini belum ada program penggalangan dana yang sedang dibuka oleh Pengurus RT.' }}
</div></div><div v-else class="row q-col-gutter-md"><div v-for="prog in filteredPrograms" :key="prog.id" class="col-12 col-md-6"><div
class="q-pa-md rounded-borders full-height column justify-between"
:style="prog.status === 'Aktif'
? 'background: #ffffff; border: 1.5px solid #99f6e4; box-shadow: 0 2px 8px rgba(15,118,110,0.06);'
: 'background: #f8fafc; border: 1px solid #e2e8f0;'"
><div><div class="row items-start justify-between no-wrap q-gutter-xs q-mb-xs"><div class="row items-center q-gutter-xs"><q-badge :color="prog.status === 'Aktif' ? 'positive' : (prog.status === 'Selesai' ? 'teal-8' : 'grey-6')" class="q-px-sm">
{{ prog.status }}
</q-badge><q-badge color="teal-1" text-color="teal-10">{{ prog.kategori_program }}</q-badge></div><div v-if="canManageProgram" class="row items-center no-wrap"><q-btn flat round dense size="sm" icon="edit" color="indigo-7" @click="openProgramDialog(prog)"><q-tooltip>Edit Program</q-tooltip></q-btn><q-btn flat round dense size="sm" icon="delete" color="negative" @click="deleteProgram(prog)"><q-tooltip>Hapus Program</q-tooltip></q-btn></div></div><div class="text-subtitle1 text-weight-bold text-grey-9" style="line-height: 1.3;">
{{ prog.judul }}
</div><div v-if="prog.deskripsi" class="text-body2 text-grey-7 q-mt-xs" style="white-space: pre-line; line-height: 1.45;">
{{ prog.deskripsi }}
</div><div class="q-mt-md q-pa-sm rounded-borders" style="background: #f0fdfa; border: 1px solid #ccfbf1;"><div class="row items-baseline justify-between q-mb-xs"><div><span class="text-caption text-grey-7">Terkumpul: </span><strong class="text-subtitle1 text-teal-10 mono-num">{{ formatRupiah(prog.terkumpul) }}</strong></div><div class="text-caption text-weight-bold text-teal-9"><template v-if="prog.target_nominal > 0">
{{ prog.persen_target }}% · Target {{ formatRupiah(prog.target_nominal) }}
</template><template v-else>
{{ prog.donatur_count }} donasi masuk
</template></div></div><q-linear-progress
v-if="prog.target_nominal > 0"
rounded size="10px"
:value="Math.min(1, prog.terkumpul / prog.target_nominal)"
color="teal-7" track-color="teal-2"
/><div class="row items-center justify-between text-caption text-grey-7 q-mt-xs" style="font-size: 11px;"><span><q-icon name="people" size="14px" class="q-mr-xs" />{{ prog.donatur_count }} donasi terverifikasi</span><span v-if="prog.tanggal_selesai">Batas: <strong>{{ formatDateID(prog.tanggal_selesai) }}</strong></span><span v-else>Dibuka sejak {{ formatDateID(prog.tanggal_mulai) }}</span></div></div><div v-if="prog.rekening_info" class="text-caption text-grey-8 q-mt-xs q-px-xs"><q-icon name="account_balance" size="14px" color="teal-8" class="q-mr-xs" /><span>Tujuan: <strong>{{ prog.rekening_info }}</strong></span></div></div><div class="row q-col-gutter-xs q-mt-md"><div class="col" v-if="prog.status === 'Aktif' && rtEnabled"><q-btn
unelevated no-caps color="teal-8" icon="volunteer_activism"
label="Kirim Donasi Sekarang"
class="full-width text-weight-bold"
style="min-height: 42px; border-radius: 10px;"
@click="openDonateDialog(prog)"
/></div><div class="col-auto"><q-btn
outline no-caps color="indigo-8" icon="list_alt"
label="Lihat Donatur"
style="min-height: 42px; border-radius: 10px;"
@click="filterByProgram(prog.id)"
/></div></div></div></div></div></q-card-section></q-card><q-card flat class="surface-card"><q-tabs v-model="activeTab" dense active-color="teal-9" indicator-color="teal-9" align="left" class="bg-grey-1 text-grey-8" style="border-bottom: 1px solid #e2e8f0;"><q-tab name="donatur" icon="groups" :label="'Daftar Donatur (' + approvedDonations.length + ')'" no-caps /><q-tab v-if="canVerify" name="verif" icon="verified" no-caps><span>Verifikasi Donasi</span><q-badge v-if="pendingDonations.length" color="deep-orange-7" class="q-ml-xs" rounded>{{ pendingDonations.length }}</q-badge></q-tab><q-tab name="saya" icon="history" :label="'Donasi Saya (' + myDonations.length + ')'" no-caps /></q-tabs><q-card-section :class="$q.screen.lt.sm ? 'q-pa-sm' : 'q-pa-md'"><div class="row q-col-gutter-sm q-mb-md"><div class="col-12 col-sm-5"><q-select
v-model="filterProgramId"
:options="programFilterOptions"
option-value="value" option-label="label"
emit-value map-options outlined dense
label="Filter Program Donasi"
/></div><div class="col-12 col-sm-7"><q-input v-model="searchText" outlined dense clearable placeholder="Cari nama donatur, program, atau pesan..."><template #prepend><q-icon name="search" /></template></q-input></div></div><q-tab-panels v-model="activeTab" animated><q-tab-panel name="donatur" class="q-pa-none"><div v-if="!filteredApproved.length" class="text-center q-pa-lg text-grey-6"><q-icon name="favorite_border" size="38px" color="grey-4" /><div class="text-body2 q-mt-xs">Belum ada donasi terverifikasi pada filter ini.</div></div><div v-else class="q-gutter-sm"><div
v-for="d in filteredApproved"
:key="d.id"
class="q-pa-sm q-px-md rounded-borders row items-center justify-between q-col-gutter-xs"
style="background: #ffffff; border: 1px solid #e2e8f0; border-left: 4px solid #16a34a;"
><div class="col-12 col-sm"><div class="row items-center q-gutter-xs"><span class="text-subtitle2 text-weight-bold text-grey-9">
{{ canVerify && d.anonim ? (d.nama_donatur + ' (' + (d.no_rumah || '-') + ') · Publik: Hamba Allah') : d.nama_tampil }}
</span><q-badge v-if="d.anonim" color="blue-grey-6" style="font-size: 10px;">Anonim</q-badge><q-badge color="teal-1" text-color="teal-10" style="font-size: 10px;">{{ d.program_judul }}</q-badge></div><div class="text-caption text-grey-7 q-mt-xs">
{{ formatDateID(d.tanggal) }} · {{ d.metode_bayar }}
<span v-if="d.kas_id" class="text-positive text-weight-medium"> · Tercatat di Buku Kas</span></div><div v-if="d.catatan" class="text-caption text-grey-8 q-mt-xs" style="font-style: italic;">
"{{ d.catatan }}"
</div></div><div class="col-12 col-sm-auto row items-center justify-between q-gutter-xs"><div class="text-subtitle1 text-weight-bolder text-positive mono-num">
+ {{ formatRupiah(d.nominal) }}
</div><div v-if="canVerify" class="row items-center q-gutter-xs"><q-btn v-if="d.bukti_id || d.bukti_url" outline dense no-caps size="xs" color="teal-8" icon="receipt" label="Bukti" @click="viewBukti(d)" /><q-btn v-if="canManageProgram" flat round dense size="sm" icon="delete" color="negative" @click="deleteDonation(d)"><q-tooltip>Hapus Donasi &amp; Sinkronkan Buku Kas</q-tooltip></q-btn></div></div></div></div></q-tab-panel><q-tab-panel v-if="canVerify" name="verif" class="q-pa-none"><div v-if="!filteredPending.length" class="text-center q-pa-lg text-grey-6"><q-icon name="check_circle" size="42px" color="positive" /><div class="text-subtitle2 text-grey-8 q-mt-xs">Semua bukti donasi sudah diverifikasi!</div></div><div v-else class="q-gutter-sm"><div
v-for="d in filteredPending"
:key="d.id"
class="q-pa-md rounded-borders"
style="background: #fffbeb; border: 1.5px solid #f59e0b;"
><div class="row items-start justify-between q-col-gutter-sm"><div class="col-12 col-sm"><div class="row items-center q-gutter-xs q-mb-xs"><q-badge color="amber-9">Menunggu Verifikasi</q-badge><q-badge color="indigo-8">{{ d.program_judul }}</q-badge><q-badge v-if="d.anonim" color="blue-grey-7">Publik: Hamba Allah</q-badge></div><div class="text-subtitle1 text-weight-bold text-grey-9">
{{ d.nama_donatur }} <span v-if="d.no_rumah" class="text-teal-9">({{ d.no_rumah }})</span></div><div class="text-h6 text-weight-bolder text-teal-9 mono-num q-my-xs">
{{ formatRupiah(d.nominal) }}
</div><div class="text-caption text-grey-7">
Tanggal: {{ formatDateID(d.tanggal) }} · Metode: <strong>{{ d.metode_bayar }}</strong></div><div v-if="d.catatan" class="q-pa-xs q-px-sm rounded-borders bg-white text-caption text-grey-8 q-mt-xs" style="border: 1px solid #e2e8f0;"><strong>Catatan Donatur:</strong> {{ d.catatan }}
</div></div><div class="col-12 col-sm-auto column q-gutter-xs"><q-btn
v-if="d.bukti_id || d.bukti_url"
outline no-caps color="indigo-8" icon="visibility" label="Lihat Bukti Transfer"
class="bg-white"
@click="viewBukti(d)"
/><q-btn
unelevated no-caps color="positive" icon="check_circle" label="Setujui &amp; Masuk Buku Kas"
class="text-weight-bold"
:loading="verifyingId === d.id"
@click="confirmApprove(d)"
/><q-btn
outline no-caps color="negative" icon="cancel" label="Tolak"
class="bg-white"
:loading="verifyingId === d.id"
@click="openRejectDialog(d)"
/></div></div></div></div></q-tab-panel><q-tab-panel name="saya" class="q-pa-none"><div v-if="!filteredMine.length" class="text-center q-pa-lg text-grey-6"><q-icon name="volunteer_activism" size="38px" color="grey-4" /><div class="text-body2 q-mt-xs">Anda belum memiliki riwayat donasi pada filter ini.</div></div><div v-else class="q-gutter-sm"><div
v-for="d in filteredMine"
:key="d.id"
class="q-pa-sm q-px-md rounded-borders row items-center justify-between q-col-gutter-xs"
style="background: #ffffff; border: 1px solid #e2e8f0;"
><div class="col-12 col-sm"><div class="row items-center q-gutter-xs"><q-badge :color="statusColor(d.status)">{{ d.status }}</q-badge><span class="text-subtitle2 text-weight-bold text-grey-9">{{ d.program_judul }}</span><q-badge v-if="d.anonim" color="blue-grey-6" style="font-size: 10px;">Hamba Allah</q-badge></div><div class="text-caption text-grey-7 q-mt-xs">
{{ formatDateID(d.tanggal) }} · {{ d.metode_bayar }}
<span v-if="d.diverifikasi_oleh"> · Diproses oleh {{ d.diverifikasi_oleh }}</span></div><div v-if="d.catatan_admin" class="text-caption q-mt-xs" :class="d.status === 'Ditolak' ? 'text-negative text-weight-medium' : 'text-teal-9'">
Catatan Pengurus: {{ d.catatan_admin }}
</div></div><div class="col-12 col-sm-auto row items-center q-gutter-xs"><div class="text-subtitle1 text-weight-bolder text-teal-9 mono-num">{{ formatRupiah(d.nominal) }}</div><q-btn v-if="d.bukti_id || d.bukti_url" outline dense no-caps size="xs" color="teal-8" icon="receipt" label="Bukti" @click="viewBukti(d)" /><q-btn v-if="d.status === 'Ditolak'" flat round dense size="sm" icon="delete" color="negative" @click="deleteDonation(d)"><q-tooltip>Hapus Riwayat Ditolak</q-tooltip></q-btn></div></div></div></q-tab-panel></q-tab-panels></q-card-section></q-card><q-dialog v-model="donateDialog" persistent :maximized="$q.screen.lt.sm"><q-card
class="column no-wrap bg-white"
:style="$q.screen.lt.sm ? 'width:100vw; max-width:100vw; height:100dvh; max-height:100dvh;' : 'width: 540px; max-width: 95vw; max-height: 92dvh; border-radius: 14px;'"
><q-card-section class="col-auto bg-teal-8 text-white row no-wrap items-center justify-between q-py-sm q-px-md"><div class="col q-pr-sm ellipsis"><div class="text-subtitle1 text-weight-bold ellipsis">Kirim Donasi / Sumbangan</div><div class="text-caption text-teal-1 ellipsis">{{ donateTargetProgram.judul }}</div></div><q-btn flat round dense icon="close" color="white" v-close-popup /></q-card-section><q-card-section class="col scroll q-pa-md q-gutter-sm"><div class="q-pa-sm rounded-borders" style="background: #f0fdfa; border: 1px solid #99f6e4;"><div class="text-caption text-weight-bold text-teal-10 q-mb-xs"><q-icon name="account_balance" size="15px" class="q-mr-xs" />Rekening Tujuan Transfer Donasi:
</div><div v-if="donateTargetProgram.rekening_info" class="text-body2 text-weight-bold text-grey-9">
{{ donateTargetProgram.rekening_info }}
</div><div v-else-if="bankAccounts.length" class="q-gutter-xs"><div v-for="(bk, idx) in bankAccounts" :key="idx" class="row items-center justify-between no-wrap bg-white q-pa-xs q-px-sm rounded-borders" style="border: 1px solid #ccfbf1;"><div class="text-caption text-grey-9 ellipsis"><strong>{{ bk.bank }}</strong> · <span class="mono-num text-weight-bold text-teal-10">{{ bk.norek }}</span><div v-if="bk.atas_nama" class="text-grey-7" style="font-size: 11px;">a.n. {{ bk.atas_nama }}</div></div><q-btn flat round dense size="sm" color="teal-8" icon="content_copy" @click="copyText(bk.norek, 'Nomor rekening disalin!')" /></div></div><div v-if="qrisInfo" class="text-caption text-teal-9 q-mt-xs">QRIS: {{ qrisInfo }}</div></div><div><div class="text-caption text-weight-bold text-grey-8 q-mb-xs">Pilih Nominal Cepat atau Ketik Bebas:</div><div class="row q-gutter-xs q-mb-sm"><q-chip
v-for="preset in [25000, 50000, 100000, 250000, 500000]"
:key="preset"
clickable dense
:color="Number(donateForm.nominal) === preset ? 'teal-8' : 'grey-2'"
:text-color="Number(donateForm.nominal) === preset ? 'white' : 'grey-9'"
class="text-weight-bold"
@click="donateForm.nominal = preset"
>
{{ formatRupiah(preset) }}
</q-chip></div><q-input
:model-value="formatRibuan(donateForm.nominal, true)"
@update:model-value="v => donateForm.nominal = parseRibuan(v)"
@input="e => syncRibuanDom(e, true)"
inputmode="numeric" prefix="Rp" placeholder="0" class="mono-num"
outlined dense label="Nominal Donasi (Rp) *"
/></div><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><q-select
v-model="donateForm.metode_bayar"
:options="['Transfer Bank', 'QRIS', 'Tunai']"
outlined dense label="Metode Pembayaran"
/></div><div class="col-12 col-sm-6 row items-center"><q-checkbox
v-model="donateForm.anonim"
color="teal-8" dense
label="Tampil sebagai Hamba Allah"
/></div></div><q-input
v-model.trim="donateForm.catatan"
outlined dense type="textarea" rows="2"
label="Pesan / Doa / Catatan (Opsional)"
placeholder="Contoh: Semoga bermanfaat untuk warga"
/><div class="q-gutter-xs"><div class="text-caption text-weight-bold text-grey-8">
Bukti Transfer Donasi {{ donateForm.metode_bayar === 'Tunai' ? '(Opsional untuk Tunai)' : '*' }}:
</div><div class="row q-col-gutter-xs"><div class="col-6"><q-btn unelevated no-caps color="teal-8" icon="photo_camera" label="Foto Bukti" class="full-width" :loading="compressingFile" @click="triggerDonCamera" /><input ref="donCameraInput" type="file" accept="image/*" capture="environment" style="display:none;" @change="onDonFileInput" /></div><div class="col-6"><q-btn outline no-caps color="indigo-8" icon="photo_library" label="Galeri / PDF" class="full-width" :loading="compressingFile" @click="triggerDonGallery" /><input ref="donGalleryInput" type="file" accept=".jpg,.jpeg,.png,.webp,.pdf" style="display:none;" @change="onDonFileInput" /></div></div><div v-if="uploadSizeInfo" class="q-pa-xs q-px-sm rounded-borders bg-teal-1 text-teal-10 text-caption"><q-icon name="check_circle" size="15px" class="q-mr-xs" />{{ uploadSizeInfo }}
</div><div v-if="uploadPreviewUrl" class="q-pa-sm rounded-borders bg-grey-1 text-center" style="border: 1px dashed #94a3b8;"><img :src="uploadPreviewUrl" alt="Pratinjau Bukti Donasi" style="max-width: 100%; max-height: 200px; object-fit: contain; border-radius: 6px;" /><div class="q-mt-xs"><q-btn outline dense no-caps size="sm" color="negative" icon="delete" label="Hapus Gambar" @click="clearDonUpload" /></div></div></div></q-card-section><q-separator /><q-card-actions class="col-auto bg-grey-1 q-px-md q-py-sm" style="padding-bottom: max(10px, env(safe-area-inset-bottom));"><div class="row full-width q-col-gutter-sm items-center justify-end"><div class="col-4 col-sm-auto"><q-btn outline no-caps color="grey-7" label="Batal" class="full-width bg-white" style="min-height: 44px;" v-close-popup /></div><div class="col-8 col-sm-auto"><q-btn
unelevated no-caps color="teal-8" icon="send" label="Kirim Donasi"
class="full-width text-weight-bold"
style="min-height: 44px;"
:loading="submittingDonate"
@click="confirmSubmitDonate"
/></div></div></q-card-actions></q-card></q-dialog><q-dialog v-model="programDialog" persistent :maximized="$q.screen.lt.sm"><q-card
class="column no-wrap bg-white"
:style="$q.screen.lt.sm ? 'width:100vw; max-width:100vw; height:100dvh;' : 'width: 560px; max-width: 95vw; max-height: 90dvh; border-radius: 14px;'"
><q-card-section class="col-auto bg-teal-9 text-white row items-center justify-between q-py-sm q-px-md"><div class="text-subtitle1 text-weight-bold">
{{ programForm.id ? 'Edit Program Donasi' : 'Buat Program Donasi Baru' }}
</div><q-btn flat round dense icon="close" color="white" v-close-popup /></q-card-section><q-card-section class="col scroll q-pa-md q-gutter-sm"><q-input v-model.trim="programForm.judul" outlined dense label="Judul Program Donasi *" placeholder="Contoh: Donasi Santunan Ramadhan / Perbaikan Taman Blok B" /><div class="row q-col-gutter-sm"><div class="col-12 col-sm-6"><q-select
v-model="programForm.kategori_program"
:options="['Sosial & Kemanusiaan', 'Santunan Duka / Sakit', 'Kegiatan 17 Agustus / PHBN', 'Keagamaan / Ramadhan', 'Perbaikan Fasum / Lingkungan', 'Bantuan Bencana', 'Lainnya']"
outlined dense label="Kategori Program"
/></div><div class="col-12 col-sm-6"><q-select
v-model="programForm.status"
:options="['Aktif', 'Selesai', 'Ditutup']"
outlined dense label="Status Program"
/></div></div><q-input
:model-value="formatRibuan(programForm.target_nominal, true)"
@update:model-value="v => programForm.target_nominal = parseRibuan(v)"
@input="e => syncRibuanDom(e, true)"
inputmode="numeric" prefix="Rp" placeholder="0" class="mono-num"
outlined dense label="Target Dana (Rp — isi 0 jika tanpa target)"
/><div class="row q-col-gutter-sm"><div class="col-6"><q-input v-model="programForm.tanggal_mulai" type="date" outlined dense label="Tanggal Mulai" /></div><div class="col-6"><q-input v-model="programForm.tanggal_selesai" type="date" outlined dense label="Batas Akhir (Opsional)" /></div></div><q-input
v-model.trim="programForm.rekening_info"
outlined dense
label="Info Rekening Khusus (Opsional)"
placeholder="Kosongkan agar otomatis menampilkan Rekening Kas RT resmi"
/><q-input
v-model.trim="programForm.deskripsi"
type="textarea" rows="3" outlined dense
label="Deskripsi / Tujuan Penggalangan Dana"
placeholder="Jelaskan rincian penggunaan dana donasi agar warga yakin & transparan..."
/></q-card-section><q-separator /><q-card-actions class="col-auto bg-grey-1 q-px-md q-py-sm justify-end q-gutter-sm"><q-btn outline no-caps color="grey-7" label="Batal" class="bg-white" v-close-popup /><q-btn unelevated no-caps color="teal-8" icon="save" label="Simpan Program" :loading="savingProgram" @click="saveProgram" /></q-card-actions></q-card></q-dialog><q-dialog v-model="buktiDialog" :maximized="$q.screen.lt.sm"><q-card style="width: 720px; max-width: 96vw;"><q-card-section class="bg-teal-9 text-white row no-wrap items-center justify-between q-py-sm q-px-md"><div class="col ellipsis q-pr-sm"><div class="text-subtitle2 text-weight-bold ellipsis">Bukti Donasi · {{ buktiItem.nama_donatur }}</div><div class="text-caption text-teal-2 ellipsis">{{ buktiItem.program_judul }} · {{ formatRupiah(buktiItem.nominal) }}</div></div><q-btn flat round dense icon="close" color="white" v-close-popup /></q-card-section><q-card-section class="bg-grey-10 text-center q-pa-sm" style="min-height: 280px; max-height: 70vh; overflow: auto;"><div v-if="buktiLoading" class="q-pa-xl text-white"><q-spinner color="teal-3" size="38px" /><div class="text-caption q-mt-sm">Memuat bukti transfer dari Google Drive...</div></div><iframe v-else-if="buktiDataUrl && buktiIsPdf" :src="buktiDataUrl" style="width: 100%; height: 62vh; border: none; background: #fff; border-radius: 6px;" /><img v-else-if="buktiDataUrl" :src="buktiDataUrl" alt="Bukti Donasi" style="max-width: 100%; max-height: 64vh; object-fit: contain; border-radius: 6px; background: #fff;" /><div v-else class="q-pa-xl text-grey-4"><q-icon name="broken_image" size="42px" /><div class="text-caption q-mt-xs">{{ buktiError || 'Bukti transfer tidak tersedia.' }}</div></div></q-card-section><q-card-actions align="right" class="bg-grey-1 q-px-md q-py-sm"><q-btn flat color="grey-8" label="Tutup" v-close-popup /></q-card-actions></q-card></q-dialog><q-dialog v-model="rejectDialog" persistent><q-card style="width: 440px; max-width: 94vw;"><q-card-section class="bg-negative text-white text-subtitle1 text-weight-bold q-py-sm">
Tolak Bukti Donasi
</q-card-section><q-card-section class="q-gutter-sm"><div class="text-body2 text-grey-8">
Tolak donasi dari <strong>{{ rejectTarget.nama_donatur }}</strong> sebesar <strong>{{ formatRupiah(rejectTarget.nominal) }}</strong>?
</div><q-input
v-model.trim="rejectReason"
outlined dense type="textarea" rows="2"
label="Alasan Penolakan *"
placeholder="Contoh: Mutasi belum masuk / gambar bukti buram"
/></q-card-section><q-card-actions align="right" class="bg-grey-1 q-px-md q-py-sm"><q-btn flat no-caps color="grey-7" label="Batal" v-close-popup /><q-btn unelevated no-caps color="negative" label="Konfirmasi Tolak" :loading="verifyingId === rejectTarget.id" @click="submitReject" /></q-card-actions></q-card></q-dialog></div>
`,
setup(props, { emit }) {
const { ref, reactive, computed, onMounted } = Vue;
const $q = Quasar.useQuasar();
const loading = ref(false);
const togglingRt = ref(false);
const savingProgram = ref(false);
const submittingDonate = ref(false);
const compressingFile = ref(false);
const verifyingId = ref('');
const exportingExcel = ref(false);
const exportingPdf = ref(false);
const rtEnabled = ref(true);
const canManageProgram = ref(false);
const canVerify = ref(false);
const programs = ref([]);
const donations = ref([]);
const bankAccounts = ref([]);
const qrisInfo = ref('');
const summary = reactive({ total_program_aktif: 0, total_terkumpul: 0, total_donatur: 0, total_pending: 0 });
const programFilterStatus = ref('Semua');
const activeTab = ref('donatur');
const filterProgramId = ref('');
const searchText = ref('');
function getTodayStr() {
const d = new Date();
return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
const filteredPrograms = computed(() => {
if (programFilterStatus.value === 'Semua') return programs.value;
return programs.value.filter(p => p.status === programFilterStatus.value);
});
const programFilterOptions = computed(() => {
const opts = [{ label: 'Semua Program Donasi', value: '' }];
programs.value.forEach(p => opts.push({ label: p.judul + ' (' + p.status + ')', value: p.id }));
return opts;
});
const approvedDonations = computed(() => donations.value.filter(d => d.status === 'Disetujui'));
const pendingDonations = computed(() => donations.value.filter(d => d.status === 'Menunggu Verifikasi'));
const myDonations = computed(() => donations.value.filter(d => d.is_mine));
function applyFilter(arr) {
const q = String(searchText.value || '').trim().toLowerCase();
return arr.filter(d => {
if (filterProgramId.value && d.program_id !== filterProgramId.value) return false;
if (!q) return true;
return [d.nama_tampil, d.nama_donatur, d.no_rumah, d.program_judul, d.catatan, d.metode_bayar]
.some(v => String(v || '').toLowerCase().includes(q));
});
}
const filteredApproved = computed(() => applyFilter(approvedDonations.value));
const filteredPending = computed(() => applyFilter(pendingDonations.value));
const filteredMine = computed(() => applyFilter(myDonations.value));
function filterByProgram(pid) {
filterProgramId.value = pid;
activeTab.value = 'donatur';
}
function statusColor(st) {
if (st === 'Disetujui') return 'positive';
if (st === 'Ditolak') return 'negative';
return 'amber-9';
}
function copyText(val, msg) {
if (!val) return;
if (navigator.clipboard) {
navigator.clipboard.writeText(String(val));
$q.notify({ type: 'positive', message: msg || 'Disalin!' });
}
}
async function loadData() {
loading.value = true;
try {
const res = await SiwargaAPI.call('getDonasiData', {});
rtEnabled.value = Boolean(res && res.rt_enabled);
canManageProgram.value = Boolean(res && res.can_manage_program);
canVerify.value = Boolean(res && res.can_verify);
programs.value = (res && res.programs) || [];
donations.value = (res && res.donations) || [];
bankAccounts.value = (res && res.bank_accounts) || [];
qrisInfo.value = (res && res.qris_info) || '';
Object.assign(summary, (res && res.summary) || { total_program_aktif: 0, total_terkumpul: 0, total_donatur: 0, total_pending: 0 });
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal memuat data donasi.' });
} finally {
loading.value = false;
}
}
async function onToggleRtEnabled(nextVal) {
togglingRt.value = true;
try {
const res = await SiwargaAPI.call('toggleDonasiRtEnabled', { enabled: Boolean(nextVal) });
rtEnabled.value = Boolean(res && res.rt_enabled);
emit('settings-updated', Object.assign({}, props.settings, { donasi_rt_enabled: rtEnabled.value ? 'true' : 'false' }));
$q.notify({ type: 'positive', message: (res && res.message) || 'Status fitur donasi RT diperbarui.' });
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal mengubah status fitur donasi.' });
} finally {
togglingRt.value = false;
}
}
const programDialog = ref(false);
const programForm = reactive({
id: '', judul: '', kategori_program: 'Sosial & Kemanusiaan', deskripsi: '',
target_nominal: 0, tanggal_mulai: getTodayStr(), tanggal_selesai: '', rekening_info: '', status: 'Aktif'
});
function openProgramDialog(prog) {
if (prog) {
Object.assign(programForm, {
id: prog.id || '',
judul: prog.judul || '',
kategori_program: prog.kategori_program || 'Sosial & Kemanusiaan',
deskripsi: prog.deskripsi || '',
target_nominal: Number(prog.target_nominal || 0),
tanggal_mulai: prog.tanggal_mulai || getTodayStr(),
tanggal_selesai: prog.tanggal_selesai || '',
rekening_info: prog.rekening_info || '',
status: prog.status || 'Aktif'
});
} else {
Object.assign(programForm, {
id: '', judul: '', kategori_program: 'Sosial & Kemanusiaan', deskripsi: '',
target_nominal: 0, tanggal_mulai: getTodayStr(), tanggal_selesai: '', rekening_info: '', status: 'Aktif'
});
}
programDialog.value = true;
}
async function saveProgram() {
if (!String(programForm.judul || '').trim()) {
$q.notify({ type: 'warning', message: 'Judul program donasi wajib diisi.' });
return;
}
savingProgram.value = true;
try {
const res = await SiwargaAPI.call('saveDonasiProgram', Object.assign({}, programForm));
$q.notify({ type: 'positive', message: (res && res.message) || 'Program donasi disimpan.' });
programDialog.value = false;
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal menyimpan program donasi.' });
} finally {
savingProgram.value = false;
}
}
function deleteProgram(prog) {
$q.dialog({
title: 'Hapus Program Donasi?',
message: 'Hapus program "' + prog.judul + '"?',
cancel: { label: 'Batal', flat: true },
ok: { label: 'Hapus', color: 'negative', unelevated: true }
}).onOk(async () => {
try {
const res = await SiwargaAPI.call('deleteDonasiProgram', { id: prog.id });
$q.notify({ type: 'positive', message: (res && res.message) || 'Program dihapus.' });
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal menghapus program.' });
}
});
}
const donateDialog = ref(false);
const donateTargetProgram = ref({});
const donateForm = reactive({ nominal: 50000, metode_bayar: 'Transfer Bank', anonim: false, catatan: '' });
const donCameraInput = ref(null);
const donGalleryInput = ref(null);
const uploadPreparedPayload = ref(null);
const uploadPreviewUrl = ref('');
const uploadSizeInfo = ref('');
function clearDonUpload() {
uploadPreparedPayload.value = null;
uploadPreviewUrl.value = '';
uploadSizeInfo.value = '';
}
function openDonateDialog(prog) {
donateTargetProgram.value = Object.assign({}, prog || {});
Object.assign(donateForm, { nominal: 50000, metode_bayar: 'Transfer Bank', anonim: false, catatan: '' });
clearDonUpload();
donateDialog.value = true;
}
function triggerDonCamera() {
if (donCameraInput.value) { donCameraInput.value.value = ''; donCameraInput.value.click(); }
}
function triggerDonGallery() {
if (donGalleryInput.value) { donGalleryInput.value.value = ''; donGalleryInput.value.click(); }
}
async function onDonFileInput(ev) {
const f = ev && ev.target && ev.target.files && ev.target.files[0];
if (!f) return;
clearDonUpload();
compressingFile.value = true;
try {
const p = await SiwargaAPI.readFileAsPayload(f, { maxBytes: 950 * 1024, maxDim: 1400 });
uploadPreparedPayload.value = p;
uploadSizeInfo.value = 'Siap kirim: ' + SiwargaAPI.formatFileSize(p.compressedSize) + ' (< 1 MB)';
if (p.mimeType && p.mimeType.startsWith('image/')) {
uploadPreviewUrl.value = p.base64Data;
}
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal memproses file bukti.' });
} finally {
compressingFile.value = false;
}
}
function confirmSubmitDonate() {
const nom = Number(donateForm.nominal || 0);
if (nom < 1000) {
$q.notify({ type: 'warning', message: 'Nominal donasi minimal Rp 1.000.' });
return;
}
if (donateForm.metode_bayar !== 'Tunai' && !uploadPreparedPayload.value) {
$q.notify({ type: 'warning', message: 'Silakan unggah bukti transfer donasi terlebih dahulu.' });
return;
}
$q.dialog({
title: 'Konfirmasi Kirim Donasi',
message: 'Kirim donasi sebesar ' + SiwargaAPI.formatRupiah(nom) + ' untuk program "' + donateTargetProgram.value.judul + '"' + (donateForm.anonim ? ' sebagai Hamba Allah (Anonim)?' : '?'),
cancel: { label: 'Cek Lagi', flat: true },
ok: { label: 'Ya, Kirim Sekarang', color: 'teal-8', unelevated: true }
}).onOk(submitDonate);
}
async function submitDonate() {
submittingDonate.value = true;
try {
const res = await SiwargaAPI.call('submitDonasiWarga', {
program_id: donateTargetProgram.value.id,
nominal: Number(donateForm.nominal || 0),
metode_bayar: donateForm.metode_bayar,
anonim: donateForm.anonim,
catatan: donateForm.catatan,
filePayload: uploadPreparedPayload.value
});
$q.notify({ type: 'positive', timeout: 5000, message: (res && res.message) || 'Donasi berhasil dikirim!' });
donateDialog.value = false;
activeTab.value = 'saya';
emit('refresh-badges');
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal mengirim donasi.' });
} finally {
submittingDonate.value = false;
}
}
const rejectDialog = ref(false);
const rejectTarget = ref({});
const rejectReason = ref('');
function confirmApprove(d) {
$q.dialog({
title: 'Setujui Donasi & Catat ke Buku Kas?',
message: 'Setujui donasi dari ' + d.nama_donatur + ' (' + SiwargaAPI.formatRupiah(d.nominal) + ') untuk "' + d.program_judul + '"? Dana akan otomatis masuk ke Buku Kas RT (Kategori: Donasi / Sumbangan).',
cancel: { label: 'Batal', flat: true },
ok: { label: 'Setujui & Catat Kas', color: 'positive', unelevated: true }
}).onOk(async () => {
verifyingId.value = d.id;
try {
const res = await SiwargaAPI.call('verifyDonasi', { id: d.id, status: 'Disetujui', catatan_admin: 'Terverifikasi & tercatat di Buku Kas' });
$q.notify({ type: 'positive', timeout: 5000, message: (res && res.message) || 'Donasi disetujui!' });
emit('refresh-badges');
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal menyetujui donasi.' });
} finally {
verifyingId.value = '';
}
});
}
function openRejectDialog(d) {
rejectTarget.value = Object.assign({}, d || {});
rejectReason.value = '';
rejectDialog.value = true;
}
async function submitReject() {
if (!rejectReason.value) {
$q.notify({ type: 'warning', message: 'Isi alasan penolakan terlebih dahulu.' });
return;
}
verifyingId.value = rejectTarget.value.id;
try {
const res = await SiwargaAPI.call('verifyDonasi', { id: rejectTarget.value.id, status: 'Ditolak', catatan_admin: rejectReason.value });
$q.notify({ type: 'info', message: (res && res.message) || 'Donasi ditolak.' });
rejectDialog.value = false;
emit('refresh-badges');
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal menolak donasi.' });
} finally {
verifyingId.value = '';
}
}
function deleteDonation(d) {
$q.dialog({
title: 'Hapus Transaksi Donasi?',
message: 'Hapus data donasi dari ' + d.nama_donatur + ' (' + SiwargaAPI.formatRupiah(d.nominal) + ')?' + (d.kas_id ? ' Transaksi terkait di Buku Kas RT juga akan otomatis dihapus.' : ''),
cancel: { label: 'Batal', flat: true },
ok: { label: 'Hapus', color: 'negative', unelevated: true }
}).onOk(async () => {
try {
const res = await SiwargaAPI.call('deleteDonasiTransaksi', { id: d.id });
$q.notify({ type: 'positive', message: (res && res.message) || 'Donasi dihapus.' });
emit('refresh-badges');
loadData();
} catch (err) {
$q.notify({ type: 'negative', message: (err && err.message) || 'Gagal menghapus donasi.' });
}
});
}
const buktiDialog = ref(false);
const buktiItem = ref({});
const buktiLoading = ref(false);
const buktiDataUrl = ref('');
const buktiIsPdf = ref(false);
const buktiError = ref('');
async function viewBukti(row) {
buktiItem.value = Object.assign({}, row || {});
buktiDataUrl.value = '';
buktiIsPdf.value = false;
buktiError.value = '';
buktiDialog.value = true;
const fid = row.bukti_id || row.bukti_url;
if (!fid) { buktiError.value = 'Bukti transfer tidak tersedia.'; return; }
if (String(fid).startsWith('data:')) {
buktiDataUrl.value = fid;
buktiIsPdf.value = String(fid).startsWith('data:application/pdf');
return;
}
buktiLoading.value = true;
try {
const res = await SiwargaAPI.call('getPrivateDriveFile', { file_id: fid });
buktiDataUrl.value = (res && res.dataUrl) || '';
buktiIsPdf.value = Boolean(res && res.mimeType === 'application/pdf') || buktiDataUrl.value.startsWith('data:application/pdf');
} catch (err) {
buktiError.value = (err && err.message) || 'Gagal memuat bukti transfer.';
} finally {
buktiLoading.value = false;
}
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
async function exportDonasiExcel() {
if (!filteredApproved.value.length) return;
exportingExcel.value = true;
try {
if (!(window.XLSX && window.XLSX.utils && window.XLSX.writeFile)) {
await loadExtScript('https://cdn.jsdelivr.net/npm/xlsx@0.18.5/dist/xlsx.full.min.js');
}
const cfg = props.settings || {};
const aoa = [
['REKAP DONASI & SUMBANGAN WARGA'],
[(cfg.nama_rt || 'RT') + ' · ' + (cfg.nama_lingkungan || 'SIWARGA') + ' | Dicetak: ' + SiwargaAPI.formatDateID(getTodayStr())],
[],
['No', 'Tanggal', 'Program Donasi', 'Nama Donatur (Audit)', 'Tampil Publik', 'No. Rumah', 'Metode', 'Nominal (Rp)', 'Kode Buku Kas', 'Catatan']
];
filteredApproved.value.forEach((d, idx) => {
aoa.push([
idx + 1, SiwargaAPI.formatDateID(d.tanggal), d.program_judul,
d.nama_donatur, d.nama_tampil, d.no_rumah || '-', d.metode_bayar,
Number(d.nominal || 0), d.kas_id || '-', d.catatan || ''
]);
});
const totalNom = filteredApproved.value.reduce((s, d) => s + Number(d.nominal || 0), 0);
aoa.push(['', '', '', '', '', '', 'TOTAL', totalNom, '', '']);
const wb = window.XLSX.utils.book_new();
const ws = window.XLSX.utils.aoa_to_sheet(aoa);
ws['!cols'] = [{ wch: 5 }, { wch: 14 }, { wch: 28 }, { wch: 22 }, { wch: 22 }, { wch: 10 }, { wch: 14 }, { wch: 15 }, { wch: 16 }, { wch: 26 }];
window.XLSX.utils.book_append_sheet(wb, ws, 'Rekap Donasi');
const fname = 'Rekap_Donasi_SIWARGA_' + getTodayStr() + '.xlsx';
window.XLSX.writeFile(wb, fname);
$q.notify({ type: 'positive', message: 'File Excel "' + fname + '" berhasil diunduh!' });
} catch (err) {
$q.notify({ type: 'negative', message: 'Gagal export Excel: ' + ((err && err.message) || err) });
} finally {
exportingExcel.value = false;
}
}
async function exportDonasiPdf() {
if (!filteredApproved.value.length) return;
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
const cfg = props.settings || {};
doc.setFillColor(15, 118, 110);
doc.rect(0, 0, pageW, 22, 'F');
doc.setTextColor(255, 255, 255);
doc.setFont('helvetica', 'bold');
doc.setFontSize(13);
doc.text('REKAP DONASI & SUMBANGAN WARGA', 12, 10);
doc.setFont('helvetica', 'normal');
doc.setFontSize(8.5);
doc.text((cfg.nama_rt || 'RT') + ' · ' + (cfg.nama_lingkungan || 'SIWARGA') + ' | Dicetak: ' + SiwargaAPI.formatDateID(getTodayStr()), 12, 16.5);
const totalNom = filteredApproved.value.reduce((s, d) => s + Number(d.nominal || 0), 0);
doc.autoTable({
startY: 27,
margin: { left: 12, right: 12 },
head: [['No', 'Tanggal', 'Program Donasi', 'Donatur (Publik)', 'Metode', 'Nominal']],
body: filteredApproved.value.map((d, i) => [
i + 1, SiwargaAPI.formatDateID(d.tanggal), d.program_judul, d.nama_tampil, d.metode_bayar, SiwargaAPI.formatRupiah(d.nominal)
]).concat([['', '', '', '', 'TOTAL', SiwargaAPI.formatRupiah(totalNom)]]),
theme: 'grid',
styles: { fontSize: 8.5, cellPadding: 2.2 },
headStyles: { fillColor: [15, 118, 110], textColor: [255, 255, 255], fontStyle: 'bold' }
});
const fname = 'Rekap_Donasi_SIWARGA_' + getTodayStr() + '.pdf';
doc.save(fname);
$q.notify({ type: 'positive', message: 'File PDF "' + fname + '" berhasil diunduh!' });
} catch (err) {
$q.notify({ type: 'negative', message: 'Gagal export PDF: ' + ((err && err.message) || err) });
} finally {
exportingPdf.value = false;
}
}
onMounted(loadData);
return {
loading, togglingRt, savingProgram, submittingDonate, compressingFile, verifyingId, exportingExcel, exportingPdf,
rtEnabled, canManageProgram, canVerify, programs, donations, bankAccounts, qrisInfo, summary,
programFilterStatus, activeTab, filterProgramId, searchText,
filteredPrograms, programFilterOptions, approvedDonations, pendingDonations, myDonations,
filteredApproved, filteredPending, filteredMine,
filterByProgram, statusColor, copyText, loadData, onToggleRtEnabled,
programDialog, programForm, openProgramDialog, saveProgram, deleteProgram,
donateDialog, donateTargetProgram, donateForm, donCameraInput, donGalleryInput,
uploadPreviewUrl, uploadSizeInfo, clearDonUpload, openDonateDialog, triggerDonCamera, triggerDonGallery, onDonFileInput, confirmSubmitDonate,
rejectDialog, rejectTarget, rejectReason, confirmApprove, openRejectDialog, submitReject, deleteDonation,
buktiDialog, buktiItem, buktiLoading, buktiDataUrl, buktiIsPdf, buktiError, viewBukti,
exportDonasiExcel, exportDonasiPdf,
formatRupiah: SiwargaAPI.formatRupiah, formatRibuan: SiwargaAPI.formatRibuan, parseRibuan: SiwargaAPI.parseRibuan, syncRibuanDom: SiwargaAPI.syncRibuanDom, formatDateID: SiwargaAPI.formatDateID
};
}
};