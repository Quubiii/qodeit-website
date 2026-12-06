/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard'],

  rules: {
    // Design tokens
    'color-no-hex': true,
    'color-named': 'never',
    'function-disallowed-list': [
      'rgb',
      'rgba',
      'hsl',
      'hsla',
      'hwb',
      'lab',
      'lch',
      'oklab',
      'oklch',
      'color',
      'device-cmyk',
    ],

    // Naming conventions
    'custom-property-pattern': '^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$',
    'selector-class-pattern': '^[a-z][a-zA-Z0-9]*$',
    'keyframes-name-pattern': '^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$',

    // Maintainability
    'declaration-no-important': true,
    'declaration-block-no-duplicate-properties': true,
    'max-nesting-depth': 2,

    // Formatting conventions
    'import-notation': 'string',
    'declaration-empty-line-before': null,
    'custom-property-empty-line-before': null,
  },

  overrides: [
    {
      files: ['src/styles/tokens.css'],
      rules: {
        'color-no-hex': null,
        'color-hex-length': 'long',
        'function-disallowed-list': null,
      },
    },
  ],
};
