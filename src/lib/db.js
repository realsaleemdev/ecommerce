import mongoose from "mongoose";
import dns from "node:dns";
import tls from "node:tls";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

// Some ISPs (notably in PK) block/refuse SRV lookups, which breaks `mongodb+srv://` URIs.
// Force Node to use public resolvers (Google + Cloudflare) for ALL DNS in this process.
dns.setServers(["8.8.8.8", "1.1.1.1", "8.8.4.4"]);

// On Windows machines with antivirus/proxy doing SSL inspection, Node's bundled CA store
// often misses the intermediate cert. Build a combined CA bundle (Node bundled + Windows system
// + Mongo Atlas roots) and write it to a temp file so the mongo driver can pick it up via
// the `tlsCAFile` option. This is a runtime fallback in case --use-system-ca isn't applied.
let cachedCAFile;
const buildCAFile = () => {
  if (cachedCAFile) return cachedCAFile;
  try {
    const certs = new Set(tls.rootCertificates ?? []);
    if (typeof tls.getCACertificates === "function") {
      try {
        for (const c of tls.getCACertificates("system") ?? []) certs.add(c);
      } catch {}
      try {
        for (const c of tls.getCACertificates("extra") ?? []) certs.add(c);
      } catch {}
    }
    const file = path.join(os.tmpdir(), `commerce-ca-${process.pid}.pem`);
    fs.writeFileSync(file, [...certs].join("\n"));
    cachedCAFile = file;
    return file;
  } catch {
    return undefined;
  }
};

export const connectDB = async () => {
  try {
    const options = {};
    const caFile = buildCAFile();
    if (caFile) options.tlsCAFile = caFile;

    const conn = await mongoose.connect(process.env.MONGO_URI, options);
    console.log(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    console.error("Mongo connection error:", error.message);
    process.exit(1);
  }
};
