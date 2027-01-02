window.CompDashboard = {
props: ['user', 'settings'],
emits: ['navigate', 'update-badges', 'pay-bill'],
template: `
<div><q-card flat class="surface-card q-mb-md overflow-hidden"><div class="row items-center justify-between q-pa-lg" style="background: linear-gradient(135deg, var(--siwarga-primary, #0f766e) 0%, var(--siwarga-primary-darker, #134e4a) 100%); color: #fff;"><div><div class="text-caption text-teal-2 text-uppercase text-weight-bold row items-center no-wrap q-gutter-xs"><q-icon :name="dashGreetingIcon" size="15px" /><span>{{ dashGreetingText }} · SIWARGA GKA</span></div><div class="text-h5 text-weight-bold q-mt-xs">{{ user.nama }}</div><div class="text-body2 text-teal-1 q-mt-xs">
{{ settings.nama_rt }} · {{ settings.nama_lingkungan }} · Periode {{ formatPeriodeID(dashboard.periode) }}
</div></div><div class="row q-gutter-sm q-mt-sm"><q-btn v-if="canSee('finance_ipl')" unelevated color="white" text-color="teal-9" icon="receipt_long" :label="menuLabel('finance_ipl')" @click="$emit('navigate', 'finance_ipl')" /><q-btn v-if="canSee('surat')" outline color="white" icon="description" label="Ajukan Surat" @click="$emit('navigate', 'surat')" /></div></div></q-card><q-banner
v-if="!isWargaUser && Number(stats.pendaftaranPending || 0) > 0 && canSee('warga')"
rounded
class="bg-deep-orange-1 text-deep-orange-10 q-mb-md"
style="border: 1px solid #fdba74;"
><template #avatar><q-icon name="how_to_reg" color="deep-orange-8" size="26px" /></template><div class="text-weight-bold">
Ada {{ stats.pendaftaranPending }} pengajuan pendaftaran warga baru menunggu persetujuan Ketua RT.
</div><div class="text-caption">
Periksa data identitas serta dokumen KK &amp; KTP pendaftar agar akun warga segera aktif.
</div><template #action><q-btn unelevated dense no-caps color="deep-orange-8" text-color="white" icon="verified_user" label="Tinjau Pendaftaran" @click="$emit('navigate', 'warga', { tab: 'pendaftaran' })" /></template></q-banner><q-banner
v-if="dashboard.myUnpaidIpl && dashboard.myUnpaidIpl.length > 0"
rounded
class="bg-amber-1 text-amber-10 q-mb-md"
style="border: 1px solid #fcd34d;"
><template #avatar><q-icon name="notifications_active" color="amber-9" /></template><div class="text-weight-bold">
Anda memiliki {{ dashboard.myUnpaidIpl.length }} tagihan IPL yang belum lunas (Total {{ formatRupiah(myUnpaidTotal) }}).
</div><div class="text-caption">
Klik <strong>Bayar Sekarang</strong> untuk melihat rincian tagihan, rekening transfer RT, dan unggah bukti pembayaran.
</div><template #action><q-btn unelevated dense color="amber-9" text-color="white" icon="visibility" label="Bayar Sekarang" @click="unpaidDialog = true" /></template></q-banner><q-dialog v-model="unpaidDialog"><q-card style="width: 620px; max-width: 96vw; border-radius: 14px;"><q-card-section class="bg-teal-8 text-white row items-center justify-between"><div><div class="text-subtitle1 text-weight-bold">Rincian Tagihan IPL Belum Lunas</div><div class="text-caption text-teal-1">{{ user.nama }} · Rumah {{ user.no_rumah || '-' }}</div></div><q-btn flat round dense icon="close" v-close-popup /></q-card-section><q-card-section class="q-gutter-md"><div class="q-pa-sm rounded-borders" style="background: var(--siwarga-primary-soft, #f0fdfa); border: 1px solid var(--siwarga-primary-border, #99f6e4);"><div class="text-caption text-teal-9 text-weight-bold q-mb-xs">Rekening Resmi Kas {{ settings.nama_rt }}</div><div class="q-gutter-xs"><div
v-for="(acc, idx) in activeBankAccounts"
:key="idx"
class="row items-center justify-between q-pa-xs rounded-borders bg-white"
style="border: 1px solid var(--siwarga-primary-soft2, #ccfbf1);"
><div><div class="text-body2 text-weight-bolder text-grey-9 mono-num">
{{ acc.bank }} · {{ acc.norek }}
</div><div class="text-caption text-grey-7">a.n. {{ acc.atas_nama || '-' }}</div></div><q-btn outline dense size="sm" color="teal-9" icon="content_copy" label="Salin" @click="copyRekening(acc.norek, acc.bank)" /></div></div></div><q-list bordered separator class="rounded-borders"><q-item v-for="bill in dashboard.myUnpaidIpl" :key="bill.id" class="q-py-md"><q-item-section><div class="row items-center q-gutter-xs q-mb-xs"><q-badge color="teal-8" class="text-weight-bold">Periode {{ formatPeriodeID(bill.periode) }}</q-badge><q-badge color="blue-grey-7">Rumah {{ bill.no_rumah }}</q-badge><q-badge :color="bill.status === 'Menunggu Verifikasi' ? 'amber-9' : (bill.status === 'Ditolak' ? 'negative' : 'deep-orange-7')">
{{ bill.status }}
</q-badge></div><q-item-label class="text-weight-bold text-grey-9">{{ bill.kepala_keluarga }}</q-item-label><q-item-label caption>
Jatuh Tempo: <strong>{{ formatDateID(bill.tanggal_jatuh_tempo) }}</strong><span v-if="Number(bill.denda || 0) > 0"> · Denda: {{ formatRupiah(bill.denda) }}</span></q-item-label><div
v-if="bill.catatan_bendahara"
class="q-mt-xs q-pa-xs rounded-borders text-caption"
:class="bill.status === 'Ditolak' ? 'bg-red-1 text-negative' : 'bg-amber-1 text-amber-10'"
style="border-left: 3px solid #d97706;"
><strong>Catatan Bendahara:</strong> {{ bill.catatan_bendahara }}
</div><q-item-label v-if="bill.status === 'Menunggu Verifikasi'" caption class="text-amber-10 q-mt-xs">
Bukti sudah diunggah pada {{ formatDateID(bill.tanggal_upload) }} — sedang menunggu verifikasi Bendahara.
</q-item-label></q-item-section><q-item-section side class="text-right"><div class="text-subtitle1 text-weight-bolder text-teal-9 mono-num q-mb-xs">
{{ formatRupiah(bill.total || bill.nominal) }}
</div><q-btn
v-if="bill.status === 'Belum Bayar' || bill.status === 'Ditolak'"
unelevated dense size="sm" color="teal-8" icon="upload_file"
:label="bill.status === 'Ditolak' ? 'Upload Ulang' : 'Upload Bukti'"
@click="goPayBill(bill)"
/></q-item-section></q-item></q-list><div class="row items-center justify-between q-pa-sm rounded-borders bg-grey-1"><div class="text-body2 text-weight-bold text-grey-8">Total Belum Lunas ({{ dashboard.myUnpaidIpl.length }} tagihan)</div><div class="text-h6 text-weight-bolder text-teal-9 mono-num">{{ formatRupiah(myUnpaidTotal) }}</div></div></q-card-section><q-card-actions align="between" class="q-px-md q-pb-md"><q-btn flat color="grey-8" label="Tutup" v-close-popup /><q-btn outline color="teal-8" icon="receipt_long" label="Buka Halaman Tagihan IPL" @click="goAllIpl" /></q-card-actions></q-card></q-dialog><div class="row q-col-gutter-md q-mb-md"><div class="col-12 col-sm-6 col-md-3"><q-card flat class="stat-card q-pa-md cursor-pointer" @click="$emit('navigate', 'warga')"><div class="row items-center justify-between"><div><div class="text-caption text-grey-6 text-weight-medium">Keluarga &amp; Warga</div><div class="text-h5 text-weight-bolder text-grey-9 q-mt-xs mono-num">{{ stats.totalKK }} KK</div><div class="text-caption text-teal-8">{{ stats.totalWarga }} jiwa aktif</div></div><q-avatar color="teal-1" text-color="teal-8" icon="groups" size="46px" /></div></q-card></div><div class="col-12 col-sm-6 col-md-3"><q-card flat class="stat-card q-pa-md cursor-pointer" @click="$emit('navigate', 'finance_report')"><div class="row items-center justify-between"><div><div class="text-caption text-grey-6 text-weight-medium">Saldo Kas RT</div><div class="text-h6 text-weight-bolder text-teal-9 q-mt-xs mono-num">{{ formatRupiah(stats.saldoKas) }}</div><div class="text-caption text-grey-6">Kas terverifikasi</div></div><q-avatar color="emerald-1" style="background:#d1fae5;color:#047857" icon="account_balance_wallet" size="46px" /></div></q-card></div><div class="col-12 col-sm-6 col-md-3"><q-card flat class="stat-card q-pa-md cursor-pointer" @click="$emit('navigate', 'finance_ipl')"><div class="row items-center justify-between"><div><div class="text-caption text-grey-6 text-weight-medium">Kolektibilitas IPL</div><div class="text-h5 text-weight-bolder text-indigo-9 q-mt-xs mono-num">{{ stats.iplPersenLunas }}%</div><div class="text-caption text-grey-6">{{ stats.iplLunasBulanIni }}/{{ stats.iplTotalBulanIni }} rumah lunas</div></div><q-avatar color="indigo-1" text-color="indigo-8" icon="payments" size="46px" /></div><q-linear-progress :value="(stats.iplPersenLunas || 0) / 100" color="indigo-7" rounded size="6px" class="q-mt-sm" /></q-card></div><div class="col-12 col-sm-6 col-md-3"><q-card flat class="stat-card q-pa-md cursor-pointer" @click="goActionCard"><div class="row items-center justify-between"><div><div class="text-caption text-grey-6 text-weight-medium">Perlu Tindakan</div><div class="text-h5 text-weight-bolder text-deep-orange-8 q-mt-xs mono-num">
{{ stats.iplPendingVerif + stats.suratPending + stats.pengaduanAktif }}
</div><div class="text-caption text-grey-6">
{{ stats.iplPendingVerif }} IPL · {{ stats.suratPending }} Surat · {{ stats.pengaduanAktif }} Aduan
</div></div><q-avatar color="deep-orange-1" text-color="deep-orange-8" icon="pending_actions" size="46px" /></div></q-card></div></div><div class="row q-col-gutter-md"><div class="col-12 col-md-7"><q-card flat class="surface-card q-pa-md full-height"><div class="row items-center justify-between q-mb-md"><div><div class="text-subtitle1 text-weight-bold">Arus Kas RT (Masuk vs Keluar)</div><div class="text-caption text-grey-6">Ringkasan mutasi kas bulanan SIWARGA Finance</div></div><q-btn v-if="canSee('finance_report')" flat dense no-caps color="teal-8" :label="'Buka ' + menuLabel('finance_report')" icon-right="chevron_right" @click="$emit('navigate', 'finance_report')" /></div><div style="position: relative; height: 260px;"><canvas ref="kasChartCanvas"></canvas></div></q-card></div><div class="col-12 col-md-5"><q-card flat class="surface-card q-pa-md q-mb-md"><div class="row items-center justify-between q-mb-sm"><div class="text-subtitle1 text-weight-bold">Pengumuman Terbaru</div><q-btn v-if="canSee('info')" flat dense no-caps size="sm" color="teal-8" label="Lihat Semua" @click="$emit('navigate', 'info')" /></div><q-list separator v-if="dashboard.latestPengumuman && dashboard.latestPengumuman.length"><q-item
v-for="item in dashboard.latestPengumuman"
:key="item.id"
clickable
v-ripple
class="q-px-xs rounded-borders"
@click="canSee('info') && $emit('navigate', 'info')"
><q-item-section><q-item-label class="text-weight-bold text-grey-9 row items-center q-gutter-xs"><q-badge v-if="isRecentPengumuman(item)" color="deep-orange-7" style="font-size: 10px;">BARU</q-badge><q-badge v-if="item.prioritas !== 'Normal'" :color="item.prioritas === 'Mendesak' ? 'red' : 'amber-9'">{{ item.prioritas }}</q-badge><span class="ellipsis">{{ item.judul }}</span></q-item-label><q-item-label caption lines="2">{{ item.isi }}</q-item-label><q-item-label caption class="text-teal-8 q-mt-xs">{{ item.kategori }} · {{ formatDateID(item.tanggal_publish) }}</q-item-label></q-item-section><q-item-section side><q-icon name="chevron_right" color="grey-5" size="18px" /></q-item-section></q-item></q-list><div v-else class="text-caption text-grey-6 q-py-md text-center">Belum ada pengumuman aktif.</div></q-card><q-card flat class="surface-card q-pa-md"><div class="row items-center justify-between q-mb-sm"><div class="text-subtitle1 text-weight-bold">Agenda Kegiatan RT</div><q-btn v-if="canSee('kegiatan')" flat dense no-caps size="sm" color="teal-8" label="Lihat Agenda" @click="$emit('navigate', 'kegiatan')" /></div><q-list separator v-if="dashboard.upcomingKegiatan && dashboard.upcomingKegiatan.length"><q-item v-for="k in dashboard.upcomingKegiatan" :key="k.id" class="q-px-none"><q-item-section avatar><q-avatar color="teal-1" text-color="teal-9" icon="event" size="38px" /></q-item-section><q-item-section><q-item-label class="text-weight-bold">{{ k.judul }}</q-item-label><q-item-label caption>{{ formatDateID(k.tanggal) }} · {{ k.waktu_mulai }} WIB · {{ k.lokasi }}</q-item-label></q-item-section></q-item></q-list><div v-else class="text-caption text-grey-6 q-py-md text-center">Belum ada agenda kegiatan.</div></q-card></div></div></div>
`,
setup(props, { emit }) {
const { ref, reactive, computed, onMounted, onBeforeUnmount, nextTick } = Vue;
const $q = Quasar.useQuasar();
const loading = ref(false);
const unpaidDialog = ref(false);
const kasChartCanvas = ref(null);
let chartInstance = null;
const dashboard = reactive({
periode: '',
latestPengumuman: [],
upcomingKegiatan: [],
myUnpaidIpl: [],
monthlySeries: []
});
const stats = reactive({
totalKK: 0, totalWarga: 0, suratPending: 0, pengaduanAktif: 0, pendaftaranPending: 0,
iplPendingVerif: 0, iplTotalBulanIni: 0, iplLunasBulanIni: 0, iplPersenLunas: 0,
saldoKas: 0, totalMasuk: 0, totalKeluar: 0
});
const isWargaUser = computed(() => SiwargaAPI.isWargaRole(props.user, props.settings));
function renderChart(series) {
if (!kasChartCanvas.value) return;
if (typeof Chart === 'undefined') {
if (typeof SiwargaAPI.ensureChartJs === 'function') {
SiwargaAPI.ensureChartJs().then(() => renderChart(series)).catch(() => {});
}
return;
}
if (chartInstance) {
chartInstance.destroy();
chartInstance = null;
}
const labels = (series && series.length)
? series.map(s => SiwargaAPI.formatPeriodeID(s.periode))
: [SiwargaAPI.formatPeriodeID(SiwargaAPI.currentPeriode())];
const masuk = (series && series.length) ? series.map(s => s.masuk) : [0];
const keluar = (series && series.length) ? series.map(s => s.keluar) : [0];
const activeThemePrimary = (typeof SiwargaAPI.parseAppTheme === 'function' ? SiwargaAPI.parseAppTheme(props.settings).primary : '#0f766e') || '#0f766e';
chartInstance = new Chart(kasChartCanvas.value.getContext('2d'), {
type: 'bar',
data: {
labels: labels,
datasets: [
{ label: 'Kas Masuk', data: masuk, backgroundColor: activeThemePrimary, borderRadius: 6 },
{ label: 'Kas Keluar', data: keluar, backgroundColor: '#f97316', borderRadius: 6 }
]
},
options: {
responsive: true,
maintainAspectRatio: false,
plugins: { legend: { position: 'bottom' } },
scales: {
y: {
beginAtZero: true,
ticks: {
callback: function (v) { return 'Rp ' + (v / 1000) + 'rb'; }
}
}
}
}
});
}
async function loadDashboard() {
loading.value = true;
try {
const res = await SiwargaAPI.call('getDashboard');
Object.assign(stats, res.stats || {});
dashboard.periode = res.periode;
dashboard.latestPengumuman = res.latestPengumuman || [];
dashboard.upcomingKegiatan = res.upcomingKegiatan || [];
dashboard.myUnpaidIpl = res.myUnpaidIpl || [];
dashboard.monthlySeries = res.monthlySeries || [];
emit('update-badges', {
pendingVerif: stats.iplPendingVerif,
pendingReg: Number(stats.pendaftaranPending || 0)
});
await nextTick();
renderChart(dashboard.monthlySeries);
} catch (err) {
$q.notify({ type: 'negative', message: err.message });
} finally {
loading.value = false;
}
}
function canSee(menuKey) {
return SiwargaAPI.canAccessMenu(menuKey, props.user, props.settings);
}
const activeBankAccounts = computed(() =>
SiwargaAPI.parseBankAccounts(props.settings).filter(a => a.aktif !== false && (a.bank || a.norek))
);
const myUnpaidTotal = computed(() =>
(dashboard.myUnpaidIpl || []).reduce((sum, b) => sum + Number(b.total || b.nominal || 0), 0)
);
function copyRekening(norek, bankName) {
const txt = norek || (activeBankAccounts.value[0] && activeBankAccounts.value[0].norek) || (props.settings && props.settings.bank_norek) || '';
if (navigator.clipboard && txt) {
navigator.clipboard.writeText(txt);
$q.notify({ type: 'positive', message: 'Nomor rekening ' + (bankName ? bankName + ' ' : '') + 'disalin: ' + txt });
}
}
function goPayBill(bill) {
unpaidDialog.value = false;
emit('pay-bill', bill.id);
}
function goAllIpl() {
unpaidDialog.value = false;
emit('navigate', 'finance_ipl');
}
function menuLabel(menuKey) {
const cfg = SiwargaAPI.parseMenuConfig(props.settings);
return (cfg[menuKey] && cfg[menuKey].label) || menuKey;
}
function goActionCard() {
if (SiwargaAPI.isWargaRole(props.user, props.settings)) {
if (canSee('surat')) emit('navigate', 'surat');
else if (canSee('finance_ipl')) emit('navigate', 'finance_ipl');
} else {
if (canSee('finance_verif')) emit('navigate', 'finance_verif');
else if (canSee('finance_ipl')) emit('navigate', 'finance_ipl');
}
}
const nowHour = ref(new Date().getHours());
let greetTimer = null;
const dashGreetingText = computed(() => {
const h = nowHour.value;
if (h >= 4 && h < 11) return 'Selamat Pagi';
if (h >= 11 && h < 15) return 'Selamat Siang';
if (h >= 15 && h < 18) return 'Selamat Sore';
return 'Selamat Malam';
});
const dashGreetingIcon = computed(() => {
const h = nowHour.value;
if (h >= 4 && h < 11) return 'wb_twilight';
if (h >= 11 && h < 15) return 'wb_sunny';
if (h >= 15 && h < 18) return 'wb_twilight';
return 'nights_stay';
});
function isRecentPengumuman(item) {
if (!item || !item.tanggal_publish) return false;
const s = String(item.tanggal_publish).trim().substring(0, 10);
if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
const p = s.split('-');
const d = new Date(parseInt(p[0], 10), parseInt(p[1], 10) - 1, parseInt(p[2], 10));
const now = new Date();
const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
const days = Math.floor((todayStart.getTime() - d.getTime()) / (24 * 60 * 60 * 1000));
return days >= 0 && days <= 7;
}
onMounted(() => {
loadDashboard();
greetTimer = setInterval(() => { nowHour.value = new Date().getHours(); }, 30000);
});
onBeforeUnmount(() => {
if (greetTimer) clearInterval(greetTimer);
if (chartInstance) chartInstance.destroy();
});
return {
loading, unpaidDialog, dashboard, stats, isWargaUser, activeBankAccounts, myUnpaidTotal, kasChartCanvas, canSee, menuLabel, goActionCard,
dashGreetingText, dashGreetingIcon, isRecentPengumuman,
copyRekening, goPayBill, goAllIpl,
formatRupiah: SiwargaAPI.formatRupiah,
formatDateID: SiwargaAPI.formatDateID,
formatPeriodeID: SiwargaAPI.formatPeriodeID
};
}
};