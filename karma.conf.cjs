module.exports = function (config) {
  config.set({
    frameworks: ['jasmine'],
    files: [{ pattern: 'tests/unit/**/*.spec.js', watched: false }],
    preprocessors: {
      'tests/unit/**/*.spec.js': ['webpack'],
    },
    webpack: {
      mode: 'development',
      module: {
        rules: [
          {
            test: /\.jsx?$/,
            exclude: /node_modules/,
            use: {
              loader: 'babel-loader',
              options: {
                presets: [
                  ['@babel/preset-env', { targets: { node: 'current' } }],
                  ['@babel/preset-react', { runtime: 'automatic' }],
                ],
              },
            },
          },
          {
            test: /\.(avif|png|jpe?g|svg|webp)$/i,
            type: 'asset/resource',
          },
        ],
      },
    },
    browsers: ['jsdom'],
    reporters: ['progress'],
    singleRun: true,
    restartOnFileChange: false,
  })
}
