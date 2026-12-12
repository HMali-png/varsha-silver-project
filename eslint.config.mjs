import parser from '@babel/eslint-parser';

export default [
  {
    files:['app/**/*.{ts,tsx}','lib/**/*.{ts,tsx,mjs}','scripts/**/*.mjs','*.mjs'],
    rules:{
      'no-unreachable':'error','no-dupe-keys':'error','no-duplicate-case':'error',
      'no-fallthrough':'error','no-unsafe-finally':'error','no-constant-binary-expression':'error',
      'no-self-assign':'error','no-async-promise-executor':'error','no-invalid-regexp':'error',
      'no-sparse-arrays':'error','use-isnan':'error','valid-typeof':'error','no-debugger':'error'
    }
  },
  ...['ts','tsx'].map(ext=>({
    files:['app/**/*.'+ext,'lib/**/*.'+ext],
    languageOptions:{parser,parserOptions:{requireConfigFile:false,babelOptions:{
      babelrc:false,configFile:false,parserOpts:{plugins:ext==='tsx'?['typescript','jsx']:['typescript']}
    }}}
  }))
];

