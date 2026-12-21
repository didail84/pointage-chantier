// Pointage Chantier — application de bureau (Windows, Mac, Linux).
// Ouvre la page du pointage (app/index.html, copiée depuis index.html à la fabrication) dans sa propre fenêtre.
// © DIDIER BELTRAN — Toute reproduction et modification du logiciel est interdite.
const { app, BrowserWindow, Menu, shell } = require('electron');
const path = require('path');

if (!app.requestSingleInstanceLock()) { app.quit(); }

let fenetre = null;
const EXTERNE = /^(https?|mailto|tel|sms|whatsapp):/i;

function ouvrirDehors(url) { if (EXTERNE.test(url)) shell.openExternal(url); }

function creerFenetre() {
  fenetre = new BrowserWindow({
    width: 1280, height: 860, minWidth: 380, minHeight: 560,
    title: 'Pointage Chantier', backgroundColor: '#f4f1e8', show: false,
    icon: path.join(__dirname, 'app', 'icon.png'),
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true, spellcheck: true }
  });
  fenetre.loadFile(path.join(__dirname, 'app', 'index.html'));
  fenetre.once('ready-to-show', () => fenetre.show());
  // Liens WhatsApp, Google Maps, e-mail… : dans le navigateur ou l'appli habituelle, pas dans la fenêtre du pointage
  fenetre.webContents.setWindowOpenHandler(({ url }) => { ouvrirDehors(url); return { action: 'deny' }; });
  fenetre.webContents.on('will-navigate', (e, url) => { if (!url.startsWith('file:')) { e.preventDefault(); ouvrirDehors(url); } });
  fenetre.on('closed', () => { fenetre = null; });
}

function menuFrancais() {
  const mac = process.platform === 'darwin';
  const modele = [
    ...(mac ? [{ label: 'Pointage Chantier', submenu: [
      { role: 'about', label: 'À propos de Pointage Chantier' }, { type: 'separator' },
      { role: 'hide', label: 'Masquer' }, { role: 'hideOthers', label: 'Masquer les autres' }, { role: 'unhide', label: 'Tout afficher' },
      { type: 'separator' }, { role: 'quit', label: 'Quitter' }] }] : [
      { label: 'Fichier', submenu: [{ role: 'quit', label: 'Quitter' }] }]),
    { label: 'Édition', submenu: [
      { role: 'undo', label: 'Annuler' }, { role: 'redo', label: 'Rétablir' }, { type: 'separator' },
      { role: 'cut', label: 'Couper' }, { role: 'copy', label: 'Copier' }, { role: 'paste', label: 'Coller' },
      { role: 'selectAll', label: 'Tout sélectionner' }] },
    { label: 'Affichage', submenu: [
      { role: 'reload', label: 'Recharger' }, { type: 'separator' },
      { role: 'resetZoom', label: 'Taille normale' }, { role: 'zoomIn', label: 'Agrandir' }, { role: 'zoomOut', label: 'Réduire' },
      { type: 'separator' }, { role: 'togglefullscreen', label: 'Plein écran' }] },
    { label: 'Fenêtre', submenu: [{ role: 'minimize', label: 'Réduire dans le Dock' }, { role: 'close', label: 'Fermer' }] }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(modele));
}

app.on('second-instance', () => { if (fenetre) { if (fenetre.isMinimized()) fenetre.restore(); fenetre.focus(); } });
app.whenReady().then(() => {
  app.setAboutPanelOptions({ applicationName: 'Pointage Chantier', applicationVersion: app.getVersion(),
    copyright: '© DIDIER BELTRAN — Toute reproduction et modification du logiciel est interdite' });
  menuFrancais();
  creerFenetre();
});
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (!fenetre) creerFenetre(); });
