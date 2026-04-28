import type { NextConfig } from "next";

const nextConfig: NextConfig = {
    experimental: {
        serverActions: {
            bodySizeLimit: "10mb", // On monte la limite à 10 Mo
        },
    },
    images: {
        remotePatterns: [
            {
                protocol: "https",
                hostname: "znfmacqhybohbwjpqddy.supabase.co",
                port: "",
                pathname: "/storage/v1/object/public/**",
            },
        ],
    },
};

export default nextConfig;
