// Signature « ad hoc » sur Mac : sans elle, un Mac à puce Apple refuse d'ouvrir l'appli (« endommagée »).
// Ce n'est pas une signature Apple payante : au premier lancement, clic droit › Ouvrir.
const { execFileSync } = require('child_process');
const path = require('path');
exports.default = async function (ctx) {
  if (ctx.electronPlatformName !== 'darwin') return;
  const appli = path.join(ctx.appOutDir, ctx.packager.appInfo.productFilename + '.app');
  execFileSync('codesign', ['--force', '--deep', '--sign', '-', appli], { stdio: 'inherit' });
};
