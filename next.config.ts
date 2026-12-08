import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // Turbopack menandai @libsql/client (ada di daftar serverExternalPackages
  // bawaan) sebagai external dan memberi nama ber-hash, misalnya
  // "@libsql/client-6da938047d5fc1cd", yang di-resolve lewat symlink di
  // .next/dev/node_modules. Node bisa me-resolve nama itu, Bun belum bisa
  // ("Cannot find package"). transpilePackages memaksa paket ini di-bundle.
  transpilePackages: ["@libsql/client"],
}

export default nextConfig
