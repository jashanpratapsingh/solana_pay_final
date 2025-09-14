/** @type {import('next').NextConfig} */
const nextConfig = {
  // External packages for server components
  serverExternalPackages: [
    '@solana/web3.js',
    '@solana/spl-token',
    'twilio',
    '@coinbase/coinbase-sdk'
  ],
  
  // Exclude heavy dependencies from serverless functions
  outputFileTracingExcludes: {
    '*': [
      // Next.js SWC binaries (saves ~272 MB)
      'node_modules/@next/swc-linux-x64-gnu/**',
      'node_modules/@next/swc-linux-x64-musl/**',
      'node_modules/@next/swc-*/**',
      
      // React Native (saves ~67 MB)
      'node_modules/react-native/**',
      'node_modules/@react-native/**',
      
      // Sharp image processing (saves ~32 MB)
      'node_modules/@img/sharp-libvips-linux*/**',
      'node_modules/@img/sharp-*/**',
      
      // Development tools (saves ~20+ MB)
      'node_modules/react-devtools-core/**',
      'node_modules/@react-native/debugger-frontend/**',
      'node_modules/@phosphor-icons/webcomponents/**',
      
      // TypeScript compiler (saves ~19 MB)
      'node_modules/typescript/lib/**',
      
      // CSS processing binaries (saves ~18 MB)
      'node_modules/lightningcss-linux*/**',
      'node_modules/@tailwindcss/oxide-linux*/**',
      
      // WASM runtime (saves ~8 MB)
      'node_modules/@napi-rs/wasm-runtime/**',
      
      // Documentation and examples
      'node_modules/**/docs/**',
      'node_modules/**/examples/**',
      'node_modules/**/*.md',
      'node_modules/**/*.map'
    ]
  },
  
  webpack: (config: any, { isServer }: { isServer: boolean }) => {
    // Client-side optimizations
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        fs: false,
        net: false,
        tls: false,
        crypto: false,
        stream: false,
        url: false,
        zlib: false,
        http: false,
        https: false,
        assert: false,
        os: false,
        path: false
      };
    }

    return config;
  },

  // Use Webpack for minification instead
  compiler: {
    removeConsole: process.env.NODE_ENV === 'production'
  }
};

module.exports = nextConfig;