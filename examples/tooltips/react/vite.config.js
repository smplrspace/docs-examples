// Ant Design 3 expects Node's `global`, and its icons only survive a production build from their ES module
export default {
  define: { global: 'globalThis' },
  resolve: {
    alias: {
      '@ant-design/icons/lib/dist': '@ant-design/icons/lib/index.es.js',
    },
  },
};
