import { generateKeyPairSync } from 'node:crypto';
const { publicKey, privateKey } = generateKeyPairSync('ec', { namedCurve: 'prime256v1' });
const pub = publicKey.export({ format: 'jwk' });
const priv = privateKey.export({ format: 'jwk' });
const encode = value => Buffer.from(value).toString('base64url');
console.log(JSON.stringify({
  VAPID_PUBLIC_KEY: encode(Buffer.concat([Buffer.from([4]), Buffer.from(pub.x, 'base64url'), Buffer.from(pub.y, 'base64url')])),
  VAPID_PRIVATE_KEY: priv.d
}, null, 2));
