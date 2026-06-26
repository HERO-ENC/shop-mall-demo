import mongoose from "mongoose";

const DEFAULT_LOCAL_URI = "mongodb://127.0.0.1:27017/shop_mall";

/**
 * Single-host Atlas URLs with directConnection often hit a secondary node ("not primary").
 * Prefer multi-host seed lists so the driver can find the primary.
 */
const normalizeAtlasUri = (uri) => {
  if (!uri.includes("directConnection=true")) {
    return uri;
  }

  const match = uri.match(/@ac-[^/]+-shard-00-00\.([^/]+)\//);
  if (!match) {
    return uri;
  }

  const clusterDomain = match[1];
  const prefix = uri.match(/^(mongodb:\/\/[^@]+@)/)?.[1];
  const suffix = uri.includes("?")
    ? uri.slice(uri.indexOf("?")).replace(/[?&]directConnection=true/, "")
    : "";

  const hosts = [0, 1, 2]
    .map((n) => `ac-x4gljgo-shard-00-0${n}.${clusterDomain}:27017`)
    .join(",");

  const params = new URLSearchParams(suffix.replace(/^\?/, ""));
  params.delete("directConnection");
  if (!params.has("ssl")) params.set("ssl", "true");
  if (!params.has("authSource")) params.set("authSource", "admin");
  if (!params.has("retryWrites")) params.set("retryWrites", "true");
  if (!params.has("w")) params.set("w", "majority");

  const dbPath = uri.match(/\/[^/?]+/)?.[0] || "/shop_mall";
  return `${prefix}${hosts}${dbPath}?${params.toString()}`;
};

export const resolveMongoUri = () => {
  const atlasUri = process.env.MONGODB_ATLAS_URL?.trim();
  const localUri = process.env.MONGO_URI?.trim() || DEFAULT_LOCAL_URI;

  if (atlasUri) {
    return { uri: normalizeAtlasUri(atlasUri), source: "atlas" };
  }

  return { uri: localUri, source: "local" };
};

export const connectDB = async () => {
  const { uri, source } = resolveMongoUri();

  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 20000,
  });

  const label = source === "atlas" ? "MongoDB Atlas" : "MongoDB (local)";
  console.log(`${label} connected: ${conn.connection.host}/${conn.connection.name}`);
  return conn;
};
