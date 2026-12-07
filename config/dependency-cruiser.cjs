/**
 * Package boundaries.
 * tokens imports nothing internal. react imports only tokens. catalog reads react sources only from
 * pipeline scripts (src/pipeline/**), never from the runtime entry. gateway and cli may read
 * everything below them; nothing imports gateway, cli or the docs app.
 */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
    {
      name: 'ir-imports-nothing-internal',
      severity: 'error',
      from: { path: '^packages/ir/' },
      to: { path: '^(packages/(?!ir/)|apps/)', pathNot: '^packages/tokens/package\\.json$' },
    },
    {
      name: 'tokens-imports-nothing-internal',
      severity: 'error',
      from: { path: '^packages/tokens/', pathNot: '^packages/tokens/src/build\\.mjs$' },
      to: { path: '^(packages/(?!tokens/)|apps/)' },
    },
    {
      name: 'icons-imports-nothing-internal',
      severity: 'error',
      from: { path: '^packages/icons/' },
      to: { path: '^(packages/(?!icons/)|apps/)' },
    },
    {
      name: 'react-not-upward',
      comment: 'react must not import catalog, gateway, cli or blocks.',
      severity: 'error',
      from: { path: '^packages/react/', pathNot: '^packages/react/tests/' },
      to: { path: '^packages/(catalog|gateway|cli|blocks)/' },
    },
    {
      name: 'catalog-no-react-import',
      severity: 'error',
      from: { path: '^packages/catalog/' },
      to: { path: '^packages/react/' },
    },
    {
      name: 'catalog-not-upward',
      severity: 'error',
      from: { path: '^packages/catalog/' },
      to: { path: '^packages/(gateway|cli)/' },
    },
    {
      name: 'no-package-imports-docs',
      severity: 'error',
      from: { path: '^packages/' },
      to: { path: '^apps/docs/' },
    },
    {
      name: 'nothing-imports-gateway-cli-docs',
      severity: 'error',
      from: {
        path: '^(packages/(?!(gateway|cli)/)|apps/docs/src/)',
        pathNot: '^packages/react/tests/',
      },
      to: { path: '^packages/(gateway|cli)/' },
    },
    {
      name: 'no-package-src-reach',
      comment:
        'Use the package exports, not a relative path into another package (tokens/src/build.mjs and ir/tokens.mjs build-time bridges excluded).',
      severity: 'error',
      from: { path: '^packages/([^/]+)/', pathNot: '^packages/(?:tokens/src/build\\.mjs|ir/)' },
      to: { path: '^packages/[^/]+/', pathNot: '^packages/$1/', dependencyTypesNot: ['aliased'] },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    exclude: { path: '(dist|dist-docs|reports|packages/catalog/generated)/' },
  },
};
