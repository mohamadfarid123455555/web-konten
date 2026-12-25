"use strict";

const KUNCI_JADWAL = "jadwalFyp";
const KUNCI_HISTORY = "historyKonten";

const PESAN_GAGAL_SIMPAN = "Gagal menyimpan. Penyimpanan browser mungkin penuh atau diblokir.";
const PESAN_LINK = "Link TikTok tidak valid. Awali dengan http:// atau https://";

const el = (id) => document.getElementById(id);

const sidebar = el("sidebar");
const overlay = el("overlay");
const btnMenu = el("btnMenu");
const btnTutupSidebar = el("btnTutupSidebar");

const formJadwal = el("formJadwal");
const judulFormJadwal = el("judulFormJadwal");
const btnSimpanJadwal = el("btnSimpanJadwal");
const btnBatalEdit = el("btnBatalEdit");
const inputJudul = el("inputJudul");
const inputTanggal = el("inputTanggal");
const inputJam = el("inputJam");
const inputFormat = el("inputFormat");
const inputStatus = el("inputStatus");
const inputCatatan = el("inputCatatan");
const errorJadwal = el("errorJadwal");
const daftarJadwal = el("daftarJadwal");
const jumlahJadwal = el("jumlahJadwal");

const btnTambahManual = el("btnTambahManual");
const formHistory = el("formHistory");
const judulFormHistory = el("judulFormHistory");
const btnSimpanHistory = el("btnSimpanHistory");
const btnBatalHistory = el("btnBatalHistory");
const inputJudulHistory = el("inputJudulHistory");
const inputTglHistory = el("inputTglHistory");
const inputLinkHistory = el("inputLinkHistory");
const errorHistory = el("errorHistory");
const daftarHistory = el("daftarHistory");
const jumlahHistory = el("jumlahHistory");

const jumlahHariIni = el("jumlahHariIni");
const jumlahBesok = el("jumlahBesok");
const jumlahTerlambat = el("jumlahTerlambat");
const cariJadwal = el("cariJadwal");
const filterStatus = el("filterStatus");
const cariHistory = el("cariHistory");

const pesanBackup = el("pesanBackup");
const btnBackup = el("btnBackup");
const btnPilihRestore = el("btnPilihRestore");
const inputRestore = el("inputRestore");
const toast = el("toast");

const dialogUpload = el("dialogUpload");
const formUpload = el("formUpload");
const uploadJudul = el("uploadJudul");
const inputLinkUpload = el("inputLinkUpload");
const inputTglUpload = el("inputTglUpload");
const errorUpload = el("errorUpload");
const btnBatalUpload = el("btnBatalUpload");

let dataJadwal = bacaData(KUNCI_JADWAL);
let dataHistory = bacaData(KUNCI_HISTORY);

let idEditJadwal = null;
let idEditHistory = null;
let idUpload = null;

let cariKataJadwal = "";
let filterStatusAktif = "Semua";
let cariKataHistory = "";
let timerToast = null;

function bacaData(kunci) {
  try {
    const mentah = localStorage.getItem(kunci);
    const data = mentah ? JSON.parse(mentah) : [];
    return Array.isArray(data) ? data : [];
  } catch (galat) {
    return [];
  }
}

function simpanData(kunci, data) {
  try {
    localStorage.setItem(kunci, JSON.stringify(data));
    return true;
  } catch (galat) {
    return false;
  }
}

function cariItem(data, id) {
  return data.find(function (item) {
    return item.id === id;
  });
}

function buatId() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function tanggalHariIni() {
  const d = new Date();
  const bulan = String(d.getMonth() + 1).padStart(2, "0");
  const hari = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + bulan + "-" + hari;
}

function tambahHari(tanggalIso, jumlahHari) {
  const d = new Date(tanggalIso + "T00:00:00");
  d.setDate(d.getDate() + jumlahHari);
  const bulan = String(d.getMonth() + 1).padStart(2, "0");
  const hari = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + bulan + "-" + hari;
}

function statusTanggal(tanggal) {
  if (!tanggal) return "";
  const hariIni = tanggalHariIni();
  if (tanggal === hariIni) return "Hari Ini";
  if (tanggal === tambahHari(hariIni, 1)) return "Besok";
  if (tanggal < hariIni) return "Terlambat";
  return "";
}

function formatTanggal(tanggal) {
  if (!tanggal) return "-";
  const d = new Date(tanggal + "T00:00:00");
  if (Number.isNaN(d.getTime())) return tanggal;
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(d);
}

function linkAman(nilai) {
  if (!nilai) return null;
  try {
    const url = new URL(nilai.trim());
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.href;
  } catch (galat) {
    return null;
  }
}

function buatElemen(tag, kelas, teks) {
  const node = document.createElement(tag);
  if (kelas) node.className = kelas;
  if (teks !== undefined) node.textContent = teks;
  return node;
}

function tampilkanToast(pesan) {
  toast.textContent = pesan;
  toast.classList.add("tampil");
  clearTimeout(timerToast);
  timerToast = setTimeout(function () {
    toast.classList.remove("tampil");
  }, 2600);
}

function resetPencarianJadwal() {
  cariKataJadwal = "";
  filterStatusAktif = "Semua";
  cariJadwal.value = "";
  filterStatus.value = "Semua";
}

function resetPencarianHistory() {
  cariKataHistory = "";
  cariHistory.value = "";
}

function bukaHalaman(nama) {
  document.querySelectorAll(".halaman").forEach(function (halaman) {
    halaman.classList.toggle("aktif", halaman.id === "halaman-" + nama);
  });
  document.querySelectorAll(".menu-item").forEach(function (tombol) {
    tombol.classList.toggle("aktif", tombol.dataset.halaman === nama);
  });
  tutupDrawer();
  window.scrollTo(0, 0);
}

function bukaDrawer() {
  sidebar.classList.add("buka");
  overlay.classList.add("tampil");
  document.body.classList.add("menu-terbuka");
}

function tutupDrawer() {
  sidebar.classList.remove("buka");
  overlay.classList.remove("tampil");
  document.body.classList.remove("menu-terbuka");
}

function selesaiEditJadwal() {
  idEditJadwal = null;
  formJadwal.reset();
  inputTanggal.value = tanggalHariIni();
  judulFormJadwal.textContent = "Tambah Konten";
  btnSimpanJadwal.textContent = "Simpan Jadwal";
  btnBatalEdit.hidden = true;
  errorJadwal.textContent = "";
}

function mulaiEditJadwal(id) {
  const item = cariItem(dataJadwal, id);
  if (!item) return;

  idEditJadwal = id;
  inputJudul.value = item.judul || "";
  inputTanggal.value = item.tanggal || "";
  inputJam.value = item.jam || "";
  inputFormat.value = item.format || "Video";
  inputStatus.value = item.status === "Siap Upload" ? "Siap Upload" : "Ide";
  inputCatatan.value = item.catatan || "";

  judulFormJadwal.textContent = "Edit Konten";
  btnSimpanJadwal.textContent = "Simpan Perubahan";
  btnBatalEdit.hidden = false;
  errorJadwal.textContent = "";

  formJadwal.scrollIntoView({ behavior: "smooth", block: "center" });
  inputJudul.focus({ preventScroll: true });
}

function simpanFormJadwal(e) {
  e.preventDefault();

  const judul = inputJudul.value.trim();
  const tanggal = inputTanggal.value;

  if (!judul) {
    errorJadwal.textContent = "Judul atau ide konten wajib diisi.";
    inputJudul.focus();
    return;
  }

  if (!tanggal) {
    errorJadwal.textContent = "Tanggal tayang wajib diisi.";
    inputTanggal.focus();
    return;
  }

  const nilai = {
    judul: judul,
    tanggal: tanggal,
    jam: inputJam.value,
    format: inputFormat.value,
    status: inputStatus.value,
    catatan: inputCatatan.value.trim(),
  };

  if (idEditJadwal) {
    const item = cariItem(dataJadwal, idEditJadwal);
    if (!item) {
      selesaiEditJadwal();
      renderJadwal();
      return;
    }

    const cadangan = Object.assign({}, item);
    Object.assign(item, nilai);

    if (!simpanData(KUNCI_JADWAL, dataJadwal)) {
      Object.assign(item, cadangan);
      errorJadwal.textContent = PESAN_GAGAL_SIMPAN;
      return;
    }

    selesaiEditJadwal();
    renderJadwal();
    tampilkanToast("Perubahan jadwal disimpan.");
    return;
  }

  const itemBaru = Object.assign({ id: buatId() }, nilai);
  dataJadwal.push(itemBaru);

  if (!simpanData(KUNCI_JADWAL, dataJadwal)) {
    dataJadwal.pop();
    errorJadwal.textContent = PESAN_GAGAL_SIMPAN;
    return;
  }

  selesaiEditJadwal();
  resetPencarianJadwal();
  renderJadwal();
  inputJudul.focus();
  tampilkanToast("Jadwal baru ditambahkan.");
}

function hapusJadwal(id) {
  const item = cariItem(dataJadwal, id);
  if (!item) return;

  if (!window.confirm('Hapus jadwal "' + item.judul + '"? Tindakan ini tidak bisa dibatalkan.')) {
    return;
  }

  const cadangan = dataJadwal;
  dataJadwal = dataJadwal.filter(function (x) {
    return x.id !== id;
  });

  if (!simpanData(KUNCI_JADWAL, dataJadwal)) {
    dataJadwal = cadangan;
    window.alert(PESAN_GAGAL_SIMPAN);
    return;
  }

  if (idEditJadwal === id) {
    selesaiEditJadwal();
  }
  renderJadwal();
  tampilkanToast("Jadwal dihapus.");
}

function bukaDialogUpload(id) {
  const item = cariItem(dataJadwal, id);
  if (!item) return;

  idUpload = id;
  uploadJudul.textContent = item.judul;
  formUpload.reset();
  errorUpload.textContent = "";
  inputTglUpload.value = tanggalHariIni();
  dialogUpload.showModal();
  inputLinkUpload.focus();
}

function tutupDialogUpload() {
  if (dialogUpload.open) {
    dialogUpload.close();
  }
}

function simpanUpload(e) {
  e.preventDefault();

  const tanggalUpload = inputTglUpload.value;
  const linkMentah = inputLinkUpload.value.trim();
  const link = linkMentah ? linkAman(linkMentah) : "";

  if (!tanggalUpload) {
    errorUpload.textContent = "Tanggal upload wajib diisi.";
    inputTglUpload.focus();
    return;
  }

  if (linkMentah && !link) {
    errorUpload.textContent = PESAN_LINK;
    inputLinkUpload.focus();
    return;
  }

  const indeks = dataJadwal.findIndex(function (item) {
    return item.id === idUpload;
  });

  if (indeks === -1) {
    tutupDialogUpload();
    return;
  }

  const item = dataJadwal[indeks];
  const entriHistory = {
    id: buatId(),
    judul: item.judul,
    tanggalUpload: tanggalUpload,
    linkTiktok: link,
  };

  const cadanganJadwal = dataJadwal;
  const cadanganHistory = dataHistory;

  dataJadwal = dataJadwal.filter(function (x) {
    return x.id !== item.id;
  });
  dataHistory = [].concat(dataHistory, [entriHistory]);

  if (!simpanData(KUNCI_JADWAL, dataJadwal) || !simpanData(KUNCI_HISTORY, dataHistory)) {
    dataJadwal = cadanganJadwal;
    dataHistory = cadanganHistory;
    simpanData(KUNCI_JADWAL, dataJadwal);
    simpanData(KUNCI_HISTORY, dataHistory);
    errorUpload.textContent = PESAN_GAGAL_SIMPAN;
    return;
  }

  if (idEditJadwal === item.id) {
    selesaiEditJadwal();
  }

  tutupDialogUpload();
  renderJadwal();
  renderHistory();
  tampilkanToast("Konten dipindahkan ke History.");
}

function resetFormHistory() {
  idEditHistory = null;
  formHistory.reset();
  judulFormHistory.textContent = "Tambah Konten Lama";
  btnSimpanHistory.textContent = "Simpan";
  errorHistory.textContent = "";
}

function bukaFormHistory() {
  idEditHistory = null;
  formHistory.hidden = false;
  inputTglHistory.value = tanggalHariIni();
  judulFormHistory.textContent = "Tambah Konten Lama";
  btnSimpanHistory.textContent = "Simpan";
  errorHistory.textContent = "";
  btnTambahManual.textContent = "Tutup Form";
  formHistory.scrollIntoView({ behavior: "smooth", block: "center" });
  inputJudulHistory.focus({ preventScroll: true });
}

function tutupFormHistory() {
  resetFormHistory();
  formHistory.hidden = true;
  btnTambahManual.textContent = "+ Tambah Manual";
}

function toggleFormHistory() {
  if (formHistory.hidden) {
    bukaFormHistory();
  } else {
    tutupFormHistory();
  }
}

function mulaiEditHistory(id) {
  const item = cariItem(dataHistory, id);
  if (!item) return;

  idEditHistory = id;
  formHistory.hidden = false;
  btnTambahManual.textContent = "Tutup Form";
  inputJudulHistory.value = item.judul || "";
  inputTglHistory.value = item.tanggalUpload || tanggalHariIni();
  inputLinkHistory.value = item.linkTiktok || "";
  judulFormHistory.textContent = "Edit Konten";
  btnSimpanHistory.textContent = "Simpan Perubahan";
  errorHistory.textContent = "";
  formHistory.scrollIntoView({ behavior: "smooth", block: "center" });
  inputJudulHistory.focus({ preventScroll: true });
}

function simpanFormHistory(e) {
  e.preventDefault();

  const judul = inputJudulHistory.value.trim();
  const tanggalUpload = inputTglHistory.value;
  const linkMentah = inputLinkHistory.value.trim();
  const link = linkMentah ? linkAman(linkMentah) : "";

  if (!judul) {
    errorHistory.textContent = "Judul konten wajib diisi.";
    inputJudulHistory.focus();
    return;
  }

  if (!tanggalUpload) {
    errorHistory.textContent = "Tanggal upload wajib diisi.";
    inputTglHistory.focus();
    return;
  }

  if (linkMentah && !link) {
    errorHistory.textContent = PESAN_LINK;
    inputLinkHistory.focus();
    return;
  }

  if (idEditHistory) {
    const item = cariItem(dataHistory, idEditHistory);
    if (!item) {
      tutupFormHistory();
      renderHistory();
      return;
    }

    const cadangan = Object.assign({}, item);
    item.judul = judul;
    item.tanggalUpload = tanggalUpload;
    item.linkTiktok = link;

    if (!simpanData(KUNCI_HISTORY, dataHistory)) {
      Object.assign(item, cadangan);
      errorHistory.textContent = PESAN_GAGAL_SIMPAN;
      return;
    }

    tutupFormHistory();
    renderHistory();
    tampilkanToast("Perubahan history disimpan.");
    return;
  }

  const itemBaru = {
    id: buatId(),
    judul: judul,
    tanggalUpload: tanggalUpload,
    linkTiktok: link,
  };
  dataHistory.push(itemBaru);

  if (!simpanData(KUNCI_HISTORY, dataHistory)) {
    dataHistory.pop();
    errorHistory.textContent = PESAN_GAGAL_SIMPAN;
    return;
  }

  tutupFormHistory();
  resetPencarianHistory();
  renderHistory();
  tampilkanToast("Konten ditambahkan ke History.");
}

function hapusHistory(id) {
  const item = cariItem(dataHistory, id);
  if (!item) return;

  if (!window.confirm('Hapus "' + item.judul + '" dari history? Tindakan ini tidak bisa dibatalkan.')) {
    return;
  }

  const cadangan = dataHistory;
  dataHistory = dataHistory.filter(function (x) {
    return x.id !== id;
  });

  if (!simpanData(KUNCI_HISTORY, dataHistory)) {
    dataHistory = cadangan;
    window.alert(PESAN_GAGAL_SIMPAN);
    return;
  }

  if (idEditHistory === id) {
    tutupFormHistory();
  }
  renderHistory();
  tampilkanToast("History dihapus.");
}

function buatBackup() {
  const paket = {
    aplikasi: "web-konten-tiktok",
    versi: 1,
    dibuat: new Date().toISOString(),
    jadwalFyp: dataJadwal,
    historyKonten: dataHistory,
  };

  try {
    const blob = new Blob([JSON.stringify(paket, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const tautan = document.createElement("a");
    tautan.href = url;
    tautan.download = "backup-konten-tiktok-" + tanggalHariIni() + ".json";
    document.body.append(tautan);
    tautan.click();
    tautan.remove();
    setTimeout(function () {
      URL.revokeObjectURL(url);
    }, 1000);
    pesanBackup.textContent = "Backup berhasil diunduh: " + tautan.download;
    tampilkanToast("File backup berhasil diunduh.");
  } catch (galat) {
    pesanBackup.textContent = "Gagal membuat file backup.";
  }
}

function tanggalValid(nilai) {
  if (typeof nilai !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(nilai)) return false;
  const d = new Date(nilai + "T00:00:00");
  if (Number.isNaN(d.getTime())) return false;
  const balik =
    d.getFullYear() +
    "-" +
    String(d.getMonth() + 1).padStart(2, "0") +
    "-" +
    String(d.getDate()).padStart(2, "0");
  return balik === nilai;
}

function jamValid(nilai) {
  return typeof nilai === "string" && (nilai === "" || /^([01]\d|2[0-3]):[0-5]\d$/.test(nilai));
}

function teksBersih(nilai, maks) {
  return typeof nilai === "string" ? nilai.trim().slice(0, maks) : "";
}

function normalisasiJadwal(mentah) {
  if (!mentah || typeof mentah !== "object") return null;
  const judul = teksBersih(mentah.judul, 100);
  if (!judul || !tanggalValid(mentah.tanggal)) return null;

  return {
    id: teksBersih(mentah.id, 64) || buatId(),
    judul: judul,
    tanggal: mentah.tanggal,
    jam: jamValid(mentah.jam) ? mentah.jam : "",
    format: ["Video", "Foto", "Live"].includes(mentah.format) ? mentah.format : "Video",
    status: mentah.status === "Siap Upload" ? "Siap Upload" : "Ide",
    catatan: teksBersih(mentah.catatan, 300),
  };
}

function normalisasiHistory(mentah) {
  if (!mentah || typeof mentah !== "object") return null;
  const judul = teksBersih(mentah.judul, 100);
  if (!judul || !tanggalValid(mentah.tanggalUpload)) return null;

  return {
    id: teksBersih(mentah.id, 64) || buatId(),
    judul: judul,
    tanggalUpload: mentah.tanggalUpload,
    linkTiktok: linkAman(mentah.linkTiktok) || "",
  };
}

function pastikanIdUnik(daftar) {
  const terpakai = new Set();
  for (const item of daftar) {
    if (!item.id || terpakai.has(item.id)) item.id = buatId();
    terpakai.add(item.id);
  }
  return daftar;
}

function bacaDataBackup(teks) {
  let data;
  try {
    data = JSON.parse(teks);
  } catch (galat) {
    return { galat: "File bukan JSON yang valid." };
  }

  if (!data || typeof data !== "object") {
    return { galat: "Isi file backup tidak dikenali." };
  }

  if (!Array.isArray(data.jadwalFyp) || !Array.isArray(data.historyKonten)) {
    return { galat: "Struktur backup tidak sesuai (jadwalFyp / historyKonten tidak ditemukan)." };
  }

  if (data.jadwalFyp.length > 5000 || data.historyKonten.length > 5000) {
    return { galat: "Isi backup terlalu banyak (maksimal 5000 item per daftar)." };
  }

  const jadwal = pastikanIdUnik(data.jadwalFyp.map(normalisasiJadwal).filter(Boolean));
  const history = pastikanIdUnik(data.historyKonten.map(normalisasiHistory).filter(Boolean));
  const ditolak = data.jadwalFyp.length - jadwal.length + (data.historyKonten.length - history.length);

  return { jadwal: jadwal, history: history, ditolak: ditolak };
}

async function prosesFileRestore(file) {
  if (!file) return;

  if (file.size > 2 * 1024 * 1024) {
    pesanBackup.textContent = "Restore gagal: ukuran file melebihi 2 MB.";
    return;
  }

  let teks;
  try {
    teks = await file.text();
  } catch (galat) {
    pesanBackup.textContent = "Restore gagal: file tidak bisa dibaca.";
    return;
  }

  const hasil = bacaDataBackup(teks);
  if (hasil.galat) {
    pesanBackup.textContent = "Restore gagal: " + hasil.galat;
    return;
  }

  const infoDitolak = hasil.ditolak > 0 ? " (" + hasil.ditolak + " item tidak valid akan dilewati)" : "";
  const konfirmasi =
    "Restore akan mengganti data sekarang dengan " +
    hasil.jadwal.length +
    " jadwal dan " +
    hasil.history.length +
    ' history dari file "' +
    file.name +
    '"' +
    infoDitolak +
    ". Lanjutkan?";

  if (!window.confirm(konfirmasi)) {
    pesanBackup.textContent = "Restore dibatalkan.";
    return;
  }

  const cadanganJadwal = dataJadwal;
  const cadanganHistory = dataHistory;
  dataJadwal = hasil.jadwal;
  dataHistory = hasil.history;

  if (!simpanData(KUNCI_JADWAL, dataJadwal) || !simpanData(KUNCI_HISTORY, dataHistory)) {
    dataJadwal = cadanganJadwal;
    dataHistory = cadanganHistory;
    simpanData(KUNCI_JADWAL, dataJadwal);
    simpanData(KUNCI_HISTORY, dataHistory);
    pesanBackup.textContent = "Restore gagal: " + PESAN_GAGAL_SIMPAN;
    return;
  }

  selesaiEditJadwal();
  tutupFormHistory();
  resetPencarianJadwal();
  resetPencarianHistory();
  renderJadwal();
  renderHistory();

  const pesan =
    "Restore berhasil: " +
    dataJadwal.length +
    " jadwal, " +
    dataHistory.length +
    " history" +
    (hasil.ditolak > 0 ? ", " + hasil.ditolak + " item tidak valid dilewati" : "") +
    ".";
  pesanBackup.textContent = pesan;
  tampilkanToast(pesan);
}

function buatKartuJadwal(item) {
  const kartu = buatElemen("article", "kartu");
  const kiri = buatElemen("div", "kartu-kiri");

  const barisJudul = buatElemen("div", "kartu-judul-baris");
  barisJudul.append(buatElemen("h4", "kartu-judul", item.judul));

  const penanda = statusTanggal(item.tanggal);
  if (penanda === "Hari Ini") {
    barisJudul.append(buatElemen("span", "badge badge-hari", penanda));
  } else if (penanda === "Besok") {
    barisJudul.append(buatElemen("span", "badge badge-besok", penanda));
  } else if (penanda === "Terlambat") {
    barisJudul.append(buatElemen("span", "badge badge-lewat", penanda));
  }

  const siapUpload = item.status === "Siap Upload";
  barisJudul.append(
    buatElemen("span", siapUpload ? "badge badge-siap" : "badge badge-ide", siapUpload ? "Siap Upload" : "Ide")
  );

  if (item.format) {
    barisJudul.append(buatElemen("span", "badge badge-format", item.format));
  }

  const meta = buatElemen("p", "kartu-meta");
  meta.append(buatElemen("span", "", "Tanggal: " + formatTanggal(item.tanggal)));
  if (item.jam) {
    meta.append(buatElemen("span", "", "Jam: " + item.jam));
  }

  kiri.append(barisJudul, meta);

  if (item.catatan) {
    kiri.append(buatElemen("p", "kartu-catatan", item.catatan));
  }

  const aksi = buatElemen("div", "kartu-aksi");

  const tombolUpload = buatElemen("button", "btn btn-kecil btn-primary", "Sudah Upload");
  tombolUpload.type = "button";
  tombolUpload.addEventListener("click", function () {
    bukaDialogUpload(item.id);
  });

  const tombolEdit = buatElemen("button", "btn btn-kecil btn-ghost", "Edit");
  tombolEdit.type = "button";
  tombolEdit.addEventListener("click", function () {
    mulaiEditJadwal(item.id);
  });

  const tombolHapus = buatElemen("button", "btn btn-kecil btn-hapus", "Hapus");
  tombolHapus.type = "button";
  tombolHapus.addEventListener("click", function () {
    hapusJadwal(item.id);
  });

  aksi.append(tombolUpload, tombolEdit, tombolHapus);
  kartu.append(kiri, aksi);
  return kartu;
}

function renderJadwal() {
  daftarJadwal.replaceChildren();

  const hariIni = tanggalHariIni();
  const besok = tambahHari(hariIni, 1);
  let jmlHariIni = 0;
  let jmlBesok = 0;
  let jmlTerlambat = 0;

  for (const item of dataJadwal) {
    if (item.tanggal === hariIni) jmlHariIni++;
    else if (item.tanggal === besok) jmlBesok++;
    else if (item.tanggal && item.tanggal < hariIni) jmlTerlambat++;
  }

  jumlahHariIni.textContent = String(jmlHariIni);
  jumlahBesok.textContent = String(jmlBesok);
  jumlahTerlambat.textContent = String(jmlTerlambat);

  const kata = cariKataJadwal.trim().toLowerCase();
  const hasil = dataJadwal.filter(function (item) {
    const cocokStatus = filterStatusAktif === "Semua" || (item.status || "Ide") === filterStatusAktif;
    const cocokKata =
      !kata ||
      (item.judul || "").toLowerCase().includes(kata) ||
      (item.catatan || "").toLowerCase().includes(kata);
    return cocokStatus && cocokKata;
  });

  jumlahJadwal.textContent =
    hasil.length === dataJadwal.length
      ? dataJadwal.length + " konten"
      : hasil.length + " dari " + dataJadwal.length + " konten";

  if (dataJadwal.length === 0) {
    daftarJadwal.append(
      buatElemen("div", "kosong", "Belum ada jadwal. Tambahkan konten pertamamu lewat form di atas.")
    );
    return;
  }

  if (hasil.length === 0) {
    daftarJadwal.append(
      buatElemen("div", "kosong", "Tidak ada jadwal yang cocok dengan pencarian atau filter.")
    );
    return;
  }

  const urut = hasil.slice().sort(function (a, b) {
    const kunciA = (a.tanggal || "") + "T" + (a.jam || "99:99");
    const kunciB = (b.tanggal || "") + "T" + (b.jam || "99:99");
    return kunciA.localeCompare(kunciB);
  });

  for (const item of urut) {
    daftarJadwal.append(buatKartuJadwal(item));
  }
}

function buatKartuHistory(item) {
  const kartu = buatElemen("article", "kartu");
  const kiri = buatElemen("div", "kartu-kiri");

  kiri.append(buatElemen("h4", "kartu-judul", item.judul));

  const meta = buatElemen("p", "kartu-meta");
  meta.append(buatElemen("span", "", "Upload: " + formatTanggal(item.tanggalUpload)));
  kiri.append(meta);

  const url = linkAman(item.linkTiktok);
  if (url) {
    const barisLink = buatElemen("p", "kartu-link");
    const tautan = buatElemen("a", "", "Buka di TikTok");
    tautan.href = url;
    tautan.target = "_blank";
    tautan.rel = "noopener noreferrer";
    barisLink.append(tautan);
    kiri.append(barisLink);
  }

  const aksi = buatElemen("div", "kartu-aksi");

  const tombolEdit = buatElemen("button", "btn btn-kecil btn-ghost", "Edit");
  tombolEdit.type = "button";
  tombolEdit.addEventListener("click", function () {
    mulaiEditHistory(item.id);
  });

  const tombolHapus = buatElemen("button", "btn btn-kecil btn-hapus", "Hapus");
  tombolHapus.type = "button";
  tombolHapus.addEventListener("click", function () {
    hapusHistory(item.id);
  });

  aksi.append(tombolEdit, tombolHapus);
  kartu.append(kiri, aksi);
  return kartu;
}

function renderHistory() {
  daftarHistory.replaceChildren();

  const kata = cariKataHistory.trim().toLowerCase();
  const hasil = dataHistory.filter(function (item) {
    return !kata || (item.judul || "").toLowerCase().includes(kata);
  });

  jumlahHistory.textContent =
    hasil.length === dataHistory.length
      ? dataHistory.length + " konten"
      : hasil.length + " dari " + dataHistory.length + " konten";

  if (dataHistory.length === 0) {
    daftarHistory.append(
      buatElemen("div", "kosong", "Belum ada history. Konten yang sudah kamu upload akan tercatat di sini.")
    );
    return;
  }

  if (hasil.length === 0) {
    daftarHistory.append(buatElemen("div", "kosong", "Tidak ada history yang cocok dengan pencarian."));
    return;
  }

  const urut = hasil.slice().sort(function (a, b) {
    return (b.tanggalUpload || "").localeCompare(a.tanggalUpload || "");
  });

  for (const item of urut) {
    daftarHistory.append(buatKartuHistory(item));
  }
}

document.querySelectorAll(".menu-item").forEach(function (tombol) {
  tombol.addEventListener("click", function () {
    bukaHalaman(tombol.dataset.halaman);
  });
});

btnMenu.addEventListener("click", bukaDrawer);
btnTutupSidebar.addEventListener("click", tutupDrawer);
overlay.addEventListener("click", tutupDrawer);

document.addEventListener("keydown", function (e) {
  if (e.key === "Escape") tutupDrawer();
});

window.addEventListener("resize", function () {
  if (window.innerWidth > 768) tutupDrawer();
});

formJadwal.addEventListener("input", function () {
  errorJadwal.textContent = "";
});

formJadwal.addEventListener("submit", simpanFormJadwal);

btnBatalEdit.addEventListener("click", function () {
  selesaiEditJadwal();
});

btnTambahManual.addEventListener("click", toggleFormHistory);
btnBatalHistory.addEventListener("click", tutupFormHistory);

formHistory.addEventListener("input", function () {
  errorHistory.textContent = "";
});

formHistory.addEventListener("submit", simpanFormHistory);

dialogUpload.addEventListener("click", function (e) {
  if (e.target === dialogUpload) {
    tutupDialogUpload();
  }
});

btnBatalUpload.addEventListener("click", tutupDialogUpload);

formUpload.addEventListener("input", function () {
  errorUpload.textContent = "";
});

formUpload.addEventListener("submit", simpanUpload);

dialogUpload.addEventListener("close", function () {
  idUpload = null;
  errorUpload.textContent = "";
});

cariJadwal.addEventListener("input", function () {
  cariKataJadwal = cariJadwal.value;
  renderJadwal();
});

filterStatus.addEventListener("change", function () {
  filterStatusAktif = filterStatus.value;
  renderJadwal();
});

cariHistory.addEventListener("input", function () {
  cariKataHistory = cariHistory.value;
  renderHistory();
});

btnBackup.addEventListener("click", buatBackup);

btnPilihRestore.addEventListener("click", function () {
  inputRestore.click();
});

inputRestore.addEventListener("change", function () {
  const file = inputRestore.files && inputRestore.files[0];
  prosesFileRestore(file).finally(function () {
    inputRestore.value = "";
  });
});

inputTanggal.value = tanggalHariIni();
renderJadwal();
renderHistory();
