"use strict";

const KUNCI_JADWAL = "jadwalFyp";
const KUNCI_HISTORY = "historyKonten";
const KUNCI_CHECKLIST = "checklistFyp";
const KUNCI_SKILL_MD = "materiSkillMd";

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
const dashTotalJadwal = el("dashTotalJadwal");
const dashSiapUpload = el("dashSiapUpload");
const dashIde = el("dashIde");
const dashHariIni = el("dashHariIni");
const dashBesok = el("dashBesok");
const dashTerlambat = el("dashTerlambat");
const dashTotalHistory = el("dashTotalHistory");
const dashPersenSiap = el("dashPersenSiap");
const dashBarSiap = el("dashBarSiap");
const dashProgress = el("dashProgress");
const cariJadwal = el("cariJadwal");
const filterStatus = el("filterStatus");
const cariHistory = el("cariHistory");

const toast = el("toast");

const checklistFyp = el("checklistFyp");
const checklistTeks = el("checklistTeks");
const checklistBar = el("checklistBar");
const checklistProgress = el("checklistProgress");
const btnResetChecklist = el("btnResetChecklist");
const itemChecklist = checklistFyp ? Array.from(checklistFyp.querySelectorAll('input[type="checkbox"]')) : [];
const btnMateriSkill = el("btnMateriSkill");
const skillDokumen = el("skillDokumen");
const inputUploadSkill = el("inputUploadSkill");
const inputNamaFileSkill = el("inputNamaFileSkill");
const btnUnduhSkill = el("btnUnduhSkill");
const fileTerpilih = el("fileTerpilih");
const fileTerpilihNama = el("fileTerpilihNama");
const fileTerpilihMeta = el("fileTerpilihMeta");
const fileTerpilihStatus = el("fileTerpilihStatus");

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
let sudahRenderSkill = false;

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

function perbaruiDashboard() {
  const hariIni = tanggalHariIni();
  const besok = tambahHari(hariIni, 1);
  let siapUpload = 0;
  let ide = 0;
  let jmlHariIni = 0;
  let jmlBesok = 0;
  let jmlTerlambat = 0;

  for (const item of dataJadwal) {
    if ((item.status || "Ide") === "Siap Upload") siapUpload++;
    else ide++;

    if (item.tanggal === hariIni) jmlHariIni++;
    else if (item.tanggal === besok) jmlBesok++;
    else if (item.tanggal && item.tanggal < hariIni) jmlTerlambat++;
  }

  dashTotalJadwal.textContent = String(dataJadwal.length);
  dashSiapUpload.textContent = String(siapUpload);
  dashIde.textContent = String(ide);
  dashHariIni.textContent = String(jmlHariIni);
  dashBesok.textContent = String(jmlBesok);
  dashTerlambat.textContent = String(jmlTerlambat);
  dashTotalHistory.textContent = String(dataHistory.length);

  const persenSiap = dataJadwal.length ? Math.round((siapUpload / dataJadwal.length) * 100) : 0;
  dashPersenSiap.textContent = persenSiap + "%";
  dashBarSiap.style.width = persenSiap + "%";
  dashProgress.setAttribute("aria-valuenow", String(persenSiap));
}

function renderJadwal() {
  perbaruiDashboard();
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
  perbaruiDashboard();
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

function simpanChecklist() {
  const tercentang = itemChecklist
    .filter(function (kotak) {
      return kotak.checked;
    })
    .map(function (kotak) {
      return kotak.value;
    });
  const berhasil = simpanData(KUNCI_CHECKLIST, tercentang);
  if (!berhasil) tampilkanToast(PESAN_GAGAL_SIMPAN);
  return berhasil;
}

function perbaruiChecklist() {
  if (!checklistFyp || !checklistTeks) return;
  let selesai = 0;
  for (const kotak of itemChecklist) {
    if (kotak.checked) selesai++;
    const label = kotak.closest(".checklist-item");
    if (label) label.classList.toggle("selesai", kotak.checked);
  }
  checklistTeks.textContent = selesai + " dari " + itemChecklist.length + " selesai";
  if (checklistProgress) {
    checklistProgress.setAttribute("aria-valuenow", String(selesai));
    checklistProgress.setAttribute("aria-valuemax", String(itemChecklist.length));
  }
  if (checklistBar) {
    checklistBar.style.width = itemChecklist.length
      ? (selesai / itemChecklist.length) * 100 + "%"
      : "0%";
  }
}

function muatChecklist() {
  const tersimpan = bacaData(KUNCI_CHECKLIST);
  for (const kotak of itemChecklist) {
    kotak.checked = tersimpan.includes(kotak.value);
  }
  perbaruiChecklist();
}

if (checklistFyp) {
  checklistFyp.addEventListener("change", function (e) {
    const kotak = e.target;
    if (!kotak || kotak.type !== "checkbox") return;
    if (!simpanChecklist()) {
      kotak.checked = !kotak.checked;
      return;
    }
    perbaruiChecklist();
    if (kotak.checked && itemChecklist.every(function (item) { return item.checked; })) {
      tampilkanToast("Checklist selesai. Konten siap diupload.");
    }
  });
}

if (btnResetChecklist) {
  btnResetChecklist.addEventListener("click", function () {
    if (!window.confirm("Reset semua centang checklist?")) return;
    for (const kotak of itemChecklist) kotak.checked = false;
    simpanChecklist();
    perbaruiChecklist();
    tampilkanToast("Checklist direset.");
  });
}

function formatTeksSkill(induk, teks) {
  let sisa = teks;
  while (sisa.length > 0) {
    const posKode = sisa.indexOf("`");
    const posTebal = sisa.indexOf("**");
    let posisi = -1;
    let jenis = "";
    if (posKode !== -1 && (posTebal === -1 || posKode < posTebal)) {
      posisi = posKode;
      jenis = "kode";
    } else if (posTebal !== -1) {
      posisi = posTebal;
      jenis = "tebal";
    }
    if (posisi === -1) {
      induk.append(document.createTextNode(sisa));
      return;
    }
    if (posisi > 0) induk.append(document.createTextNode(sisa.slice(0, posisi)));
    if (jenis === "kode") {
      const tutup = sisa.indexOf("`", posisi + 1);
      if (tutup === -1) {
        induk.append(document.createTextNode(sisa.slice(posisi)));
        return;
      }
      induk.append(buatElemen("code", "", sisa.slice(posisi + 1, tutup)));
      sisa = sisa.slice(tutup + 1);
    } else {
      const tutup = sisa.indexOf("**", posisi + 2);
      if (tutup === -1) {
        induk.append(document.createTextNode(sisa.slice(posisi)));
        return;
      }
      const tebal = document.createElement("strong");
      formatTeksSkill(tebal, sisa.slice(posisi + 2, tutup));
      induk.append(tebal);
      sisa = sisa.slice(tutup + 2);
    }
  }
}

function salinCadanganSkill(teks, berhasil, gagal) {
  const area = document.createElement("textarea");
  area.value = teks;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.top = "-9999px";
  area.style.opacity = "0";
  document.body.append(area);
  area.select();
  let ok = false;
  try {
    ok = document.execCommand("copy");
  } catch (galat) {
    ok = false;
  }
  area.remove();
  if (ok) berhasil();
  else gagal();
}

function salinTeksSkill(teks, tombol) {
  const berhasil = function () {
    tombol.textContent = "Tersalin";
    setTimeout(function () {
      if (tombol.isConnected) tombol.textContent = "Salin";
    }, 1600);
  };
  const gagal = function () {
    tampilkanToast("Gagal menyalin kode.");
  };
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(teks).then(berhasil).catch(function () {
      salinCadanganSkill(teks, berhasil, gagal);
    });
  } else {
    salinCadanganSkill(teks, berhasil, gagal);
  }
}

function buatBlokKodeSkill(teksKode, bahasa, label) {
  const barisKode = teksKode.split("\n");
  const namaLabel = label || (bahasa === "bash" ? "Perintah bash" : bahasa) || "kode";
  const lipat = barisKode.length > 12;
  const wadah = document.createElement(lipat ? "details" : "div");
  wadah.className = "skill-kode" + (lipat ? " skill-kode-lipat" : "");
  const tombol = buatElemen("button", "skill-salin", "Salin");
  tombol.type = "button";
  tombol.setAttribute("aria-label", "Salin kode " + namaLabel);
  tombol.addEventListener("click", function () {
    salinTeksSkill(teksKode, tombol);
  });
  const pra = document.createElement("pre");
  const kode = document.createElement("code");
  kode.textContent = teksKode;
  pra.append(kode);
  if (lipat) {
    const kepala = document.createElement("summary");
    kepala.append(
      buatElemen("span", "skill-kode-nama", namaLabel),
      buatElemen("span", "skill-kode-info", (bahasa ? bahasa + " · " : "") + barisKode.length + " baris")
    );
    const isi = buatElemen("div", "skill-kode-isi");
    const alat = buatElemen("div", "skill-kode-alat");
    alat.append(tombol);
    isi.append(alat, pra);
    wadah.append(kepala, isi);
  } else {
    const kepala = buatElemen("div", "skill-kode-kepala");
    kepala.append(buatElemen("span", "skill-kode-nama", namaLabel), tombol);
    wadah.append(kepala, pra);
  }
  return wadah;
}

function ambilMateriSkill() {
  const mentah = localStorage.getItem(KUNCI_SKILL_MD);
  if (mentah) {
    try {
      return JSON.parse(mentah);
    } catch (e) {
      return mentah;
    }
  }
  return typeof window.MATERI_SKILL_MD === "string" ? window.MATERI_SKILL_MD : "";
}

function perbaruiLinkUnduhSkill(teks) {
  if (!btnUnduhSkill) return;
  if (btnUnduhSkill.href.startsWith("blob:")) {
    URL.revokeObjectURL(btnUnduhSkill.href);
  }
  const blob = new Blob([teks], { type: "text/markdown" });
  btnUnduhSkill.href = URL.createObjectURL(blob);
}

function renderMateriSkill() {
  if (sudahRenderSkill) return;
  sudahRenderSkill = true;
  skillDokumen.textContent = "";
  const sumber = ambilMateriSkill();
  perbaruiLinkUnduhSkill(sumber);
  if (!sumber.trim()) {
    skillDokumen.append(buatElemen("p", "skill-kosong", "Materi skill.md belum tersedia."));
    return;
  }
  const baris = sumber.replace(/\r\n/g, "\n").split("\n");
  let mulai = 0;
  if (baris[0] && baris[0].trim() === "---") {
    let tutup = -1;
    for (let i = 1; i < baris.length; i++) {
      if (baris[i].trim() === "---") {
        tutup = i;
        break;
      }
    }
    if (tutup !== -1) {
      const info = buatElemen("div", "skill-frontmatter");
      for (let i = 1; i < tutup; i++) {
        const posTitik = baris[i].indexOf(":");
        if (posTitik === -1) continue;
        const kunci = baris[i].slice(0, posTitik).trim();
        const nilai = baris[i].slice(posTitik + 1).trim();
        if (!kunci) continue;
        const barisInfo = buatElemen("div", "skill-fm-baris");
        const nilaiEl = buatElemen(kunci === "name" ? "code" : "p", "skill-fm-nilai");
        formatTeksSkill(nilaiEl, nilai);
        barisInfo.append(buatElemen("span", "skill-fm-kunci", kunci), nilaiEl);
        info.append(barisInfo);
      }
      skillDokumen.append(info);
      mulai = tutup + 1;
    }
  }
  let paragraf = [];
  let daftar = null;
  let namaFileKode = "";
  const tutupParagraf = function () {
    if (!paragraf.length) return;
    const p = document.createElement("p");
    formatTeksSkill(p, paragraf.join(" "));
    skillDokumen.append(p);
    paragraf = [];
  };
  for (let i = mulai; i < baris.length; i++) {
    const isi = baris[i];
    const rapi = isi.trim();
    if (!rapi) {
      tutupParagraf();
      daftar = null;
      continue;
    }
    const pagar = rapi.match(/^(`{3,}|~{3,})\s*([A-Za-z0-9_+-]*)\s*$/);
    if (pagar) {
      tutupParagraf();
      daftar = null;
      const penanda = pagar[1][0];
      const bahasa = pagar[2] || "";
      const kodeBaris = [];
      let j = i + 1;
      while (j < baris.length) {
        const calon = baris[j].trim();
        if (calon.length >= 3 && calon === calon[0].repeat(calon.length) && calon[0] === penanda) break;
        kodeBaris.push(baris[j]);
        j++;
      }
      skillDokumen.append(buatBlokKodeSkill(kodeBaris.join("\n"), bahasa, namaFileKode));
      namaFileKode = "";
      i = j;
      continue;
    }
    const judul = isi.match(/^(#{1,6})\s+(.*)$/);
    if (judul) {
      tutupParagraf();
      daftar = null;
      const tingkat = Math.min(judul[1].length + 3, 6);
      const node = document.createElement("h" + tingkat);
      formatTeksSkill(node, judul[2]);
      const fileCocok = judul[2].trim().match(/^FILE:\s*(.+)$/i);
      namaFileKode = fileCocok ? fileCocok[1].trim() : "";
      skillDokumen.append(node);
      continue;
    }
    if (rapi === "---" || rapi === "***") {
      tutupParagraf();
      daftar = null;
      namaFileKode = "";
      skillDokumen.append(document.createElement("hr"));
      continue;
    }
    const kutip = isi.match(/^>\s?(.*)$/);
    if (kutip) {
      tutupParagraf();
      daftar = null;
      const blok = document.createElement("blockquote");
      formatTeksSkill(blok, kutip[1]);
      skillDokumen.append(blok);
      continue;
    }
    const poin = isi.match(/^\s*[-*]\s+(.*)$/);
    if (poin) {
      tutupParagraf();
      if (!daftar || daftar.tagName !== "UL") {
        daftar = document.createElement("ul");
        skillDokumen.append(daftar);
      }
      const li = document.createElement("li");
      formatTeksSkill(li, poin[1]);
      daftar.append(li);
      continue;
    }
    const nomor = isi.match(/^\s*\d+\.\s+(.*)$/);
    if (nomor) {
      tutupParagraf();
      if (!daftar || daftar.tagName !== "OL") {
        daftar = document.createElement("ol");
        skillDokumen.append(daftar);
      }
      const li = document.createElement("li");
      formatTeksSkill(li, nomor[1]);
      daftar.append(li);
      continue;
    }
    if (daftar) daftar = null;
    paragraf.push(rapi);
  }
  tutupParagraf();
}

btnMateriSkill.addEventListener("click", function () {
  const akanBuka = skillDokumen.hidden;
  if (akanBuka) renderMateriSkill();
  skillDokumen.hidden = !akanBuka;
  btnMateriSkill.setAttribute("aria-expanded", String(akanBuka));
  btnMateriSkill.textContent = akanBuka ? "Tutup Materi Skill" : "Baca Materi Skill";
});

if (inputUploadSkill) {
  inputUploadSkill.addEventListener("change", function (e) {
    const file = e.target.files[0];
    if (!file) {
      if (inputNamaFileSkill) inputNamaFileSkill.value = "";
      if (fileTerpilih) fileTerpilih.hidden = true;
      return;
    }

    if (inputNamaFileSkill) inputNamaFileSkill.value = file.name;
    if (fileTerpilihNama) fileTerpilihNama.textContent = file.name;
    if (fileTerpilihMeta) {
      fileTerpilihMeta.textContent = formatUkuran(file.size) + " · " + (file.type || "tanpa tipe");
    }
    if (fileTerpilihStatus) fileTerpilihStatus.textContent = "Siap diunggah";
    if (fileTerpilih) fileTerpilih.hidden = false;

    const reader = new FileReader();
    reader.onload = function (event) {
      const teks = event.target.result;
      if (simpanData(KUNCI_SKILL_MD, teks)) {
        sudahRenderSkill = false;
        if (skillDokumen && !skillDokumen.hidden) {
          renderMateriSkill();
        } else {
          perbaruiLinkUnduhSkill(teks);
        }
        if (fileTerpilihStatus) fileTerpilihStatus.textContent = "Tersimpan";
        tampilkanToast("skill.md diperbarui.");
      } else {
        if (fileTerpilihStatus) fileTerpilihStatus.textContent = "Gagal menyimpan";
        tampilkanToast(PESAN_GAGAL_SIMPAN);
      }
    };
    reader.onerror = function () {
      if (fileTerpilihStatus) fileTerpilihStatus.textContent = "Gagal dibaca";
      tampilkanToast("Gagal membaca file.");
    };
    reader.readAsText(file);
  });
}

function formatUkuran(bytes) {
  if (!bytes && bytes !== 0) return "-";
  const ukuran = ["B", "KB", "MB", "GB"];
  let i = 0;
  let n = bytes;
  while (n >= 1024 && i < ukuran.length - 1) {
    n /= 1024;
    i++;
  }
  return n.toFixed(i === 0 ? 0 : 2) + " " + ukuran[i];
}

inputTanggal.value = tanggalHariIni();
muatChecklist();
renderJadwal();
renderHistory();
perbaruiLinkUnduhSkill(ambilMateriSkill());
