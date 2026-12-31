const { generateKeyPairSync } = require('node:crypto');
const pair = generateKeyPairSync('ed25519');
module.exports = {
  privateKey: pair.privateKey.export({ type: 'pkcs8', format: 'pem' }).toString(),
  publicKey: pair.publicKey.export({ type: 'spki', format: 'pem' }).toString(),
};
