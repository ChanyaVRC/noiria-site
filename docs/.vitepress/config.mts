import { defineConfig } from 'vitepress'

export default defineConfig({
  base: '/noiria-site/',
  lang: 'ja-JP',
  title: 'Noiria',
  description:
    'TypeScript と .ks で創る、高速・省メモリなノベルゲームエンジン。Rust 製ネイティブコア・モダン UI・暗号化 .pak 配布までこれひとつで。',
  cleanUrls: true,
  lastUpdated: true,

  markdown: {
    languages: [
      {
        name: 'kag',
        scopeName: 'source.kag',
        aliases: ['ks'],
        patterns: [
          { match: '^;.*$', name: 'comment.line.semicolon.kag' },
          {
            match: '^(\\*[^|\\s]+)(\\|.*)?$',
            captures: {
              1: { name: 'entity.name.function.label.kag' },
              2: { name: 'string.unquoted.title.kag' },
            },
          },
          {
            begin: '\\[',
            end: '\\]',
            beginCaptures: { 0: { name: 'punctuation.definition.tag.begin.kag' } },
            endCaptures: { 0: { name: 'punctuation.definition.tag.end.kag' } },
            patterns: [
              { match: '(?<=\\[)[A-Za-z0-9_]+', name: 'keyword.control.tag.kag' },
              {
                match: '([A-Za-z0-9_]+)(=)("[^"]*"|[^\\s\\]]+)',
                captures: {
                  1: { name: 'entity.other.attribute-name.kag' },
                  2: { name: 'punctuation.separator.key-value.kag' },
                  3: { name: 'string.quoted.kag' },
                },
              },
            ],
          },
        ],
      },
    ],
  },

  head: [
    ['link', { rel: 'icon', type: 'image/svg+xml', href: '/noiria-site/favicon.svg' }],
    ['meta', { name: 'theme-color', content: '#1a2048' }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:title', content: 'Noiria — ノベルゲームエンジン' }],
    [
      'meta',
      {
        property: 'og:description',
        content:
          'TypeScript と .ks で創る、高速・省メモリなノベルゲームエンジン。Rust 製ネイティブコア・外部ランタイム不要。',
      },
    ],
  ],

  themeConfig: {
    logo: '/logo.svg',
    siteTitle: 'Noiria',

    nav: [
      { text: 'ホーム', link: '/' },
      { text: 'ガイド', link: '/wiki/getting-started' },
      { text: 'Wiki', link: '/wiki/' },
      { text: 'タグ一覧', link: '/wiki/tag-reference' },
      {
        text: 'ダウンロード',
        link: 'https://github.com/ChanyaVRC/noiria/releases',
      },
      {
        text: 'エコシステム',
        items: [
          {
            text: 'Noiria',
            items: [
              { text: 'GitHub リポジトリ', link: 'https://github.com/ChanyaVRC/noiria' },
              { text: 'Releases', link: 'https://github.com/ChanyaVRC/noiria/releases' },
            ],
          },
          {
            text: 'tsint（TS インタプリタ）',
            items: [
              { text: 'GitHub', link: 'https://github.com/ChanyaVRC/tsint' },
              { text: 'crates.io', link: 'https://crates.io/crates/tsint' },
              { text: 'ドキュメント (rustdoc)', link: 'https://chanyavrc.github.io/tsint/' },
            ],
          },
          {
            text: 'vp9dec（VP9 デコーダ）',
            items: [
              { text: 'GitHub', link: 'https://github.com/ChanyaVRC/vp9dec' },
              { text: 'crates.io', link: 'https://crates.io/crates/vp9dec' },
              { text: 'ドキュメント (rustdoc)', link: 'https://chanyavrc.github.io/vp9dec/' },
            ],
          },
        ],
      },
    ],

    sidebar: {
      '/wiki/': [
        {
          text: 'はじめに',
          items: [
            { text: 'Wiki ホーム', link: '/wiki/' },
            { text: 'クイックスタート', link: '/wiki/getting-started' },
          ],
        },
        {
          text: 'ゲーム制作ガイド',
          items: [
            { text: 'シナリオ作成ガイド (.ks)', link: '/wiki/scenario-basics' },
            { text: 'モダン UI・タイトル・ギャラリー', link: '/wiki/modern-ui' },
            { text: '音声・動画ガイド', link: '/wiki/audio-video' },
            { text: 'パッケージングと配布', link: '/wiki/distribution' },
          ],
        },
        {
          text: 'リファレンス',
          items: [
            { text: 'KAG 互換タグ一覧 (151 タグ)', link: '/wiki/tag-reference' },
            { text: 'TypeScript API & エンジン選択', link: '/wiki/typescript-api' },
          ],
        },
        {
          text: '技術・開発者向け',
          items: [
            { text: 'アーキテクチャ & パフォーマンス', link: '/wiki/architecture' },
            { text: 'エンジン開発・テストガイド', link: '/wiki/development' },
          ],
        },
      ],
    },

    socialLinks: [
      { icon: 'github', link: 'https://github.com/ChanyaVRC/noiria' },
    ],

    editLink: {
      pattern: 'https://github.com/ChanyaVRC/noiria-site/edit/main/docs/:path',
      text: 'GitHub でこのページを編集',
    },

    outline: {
      level: [2, 3],
      label: '目次',
    },

    docFooter: {
      prev: '前のページ',
      next: '次のページ',
    },

    lastUpdated: {
      text: '最終更新',
      formatOptions: {
        dateStyle: 'medium',
      },
    },

    returnToTopLabel: 'トップに戻る',
    sidebarMenuLabel: 'メニュー',
    darkModeSwitchLabel: '外観',
    lightModeSwitchTitle: 'ライトモードに切替',
    darkModeSwitchTitle: 'ダークモードに切替',

    footer: {
      message: 'MIT License のもとで公開されています。',
      copyright: 'Copyright © 2026 noiria contributors',
    },

    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: {
                buttonText: '検索',
                buttonAriaLabel: 'Wiki 内を検索',
              },
              modal: {
                displayDetails: '詳細リストを表示',
                resetButtonTitle: '検索条件をクリア',
                backButtonTitle: '検索を閉じる',
                noResultsText: '検索結果がありません',
                footer: {
                  selectText: '選択',
                  selectKeyAriaLabel: 'Enter キー',
                  navigateText: '移動',
                  navigateUpKeyAriaLabel: '上矢印キー',
                  navigateDownKeyAriaLabel: '下矢印キー',
                  closeText: '閉じる',
                  closeKeyAriaLabel: 'Escape キー',
                },
              },
            },
          },
        },
      },
    },
  },
})
