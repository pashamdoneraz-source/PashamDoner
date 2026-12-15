# Paşam Dönər

Masazır branch menu and WhatsApp orders. Deploy the repository on Vercel with Node functions and a private Blob store. Keep the store credentials and the initial login verifier in server environment variables only.

## Run locally

Preview the original catalog on localhost without writing to production:

```sh
node serve.cjs
```

Run the isolated API tests with `npm ci` and `npm test`.

## Operations

After the first edit, the private catalog in Blob is authoritative. Changes to the seed list in menu.js do not overwrite it. Retain the same store when redeploying. Do not commit credentials or copy private feedback into the public repository.

Orders recheck the catalog before opening WhatsApp. The manager can change the password to invalidate other sessions. Feedback is private and can be removed by the manager.
