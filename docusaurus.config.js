// @ts-check
// Note: type annotations allow type checking and IDEs autocompletion

const lightCodeTheme = require('prism-react-renderer').themes.github
const darkCodeTheme = require('prism-react-renderer').themes.dracula

/** @type {import('@docusaurus/types').Config} */
const config = {
  title: 'EMS-ESP',
  tagline:
    'Open-source firmware for ESP32 to communicate with EMS heating appliances',
  favicon: 'img/favicon.ico',
  url: 'https://emsesp.org',
  baseUrl: '/',
  onBrokenLinks: 'warn',
  trailingSlash: false,

  // GitHub pages deployment config.
  organizationName: 'emsesp',
  projectName: 'docs',

  // SEO headTags for meta tags
  headTags: [
    {
      tagName: 'meta',
      attributes: {
        name: 'keywords',
        content:
          'EMS-ESP, ESP32, EMS bus, Bosch, Buderus, Nefit, Junkers, Worcester, heating control, home automation, MQTT, Home Assistant, IoT, thermostat, boiler',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'author',
        content: 'EMS-ESP',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'robots',
        content: 'index, follow',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        property: 'og:type',
        content: 'website',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        property: 'og:site_name',
        content: 'EMS-ESP Documentation',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'twitter:card',
        content: 'summary_large_image',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'twitter:site',
        content: '@emsesp',
      },
    },
    {
      tagName: 'meta',
      attributes: {
        name: 'google-site-verification',
        content: 'l1IJyN1vRvB3giymp3ftu6JjyYFxP-A92WZE7BeBr5Y',
      },
    },
  ],

  // Enable faster builds and v4 future flags
  future: {
    faster: true,
    v4: true,
  },

  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'de', 'nl'],
    localeConfigs: {
      en: {
        label: 'EN',
        direction: 'ltr',
        htmlLang: 'en-US',
        calendar: 'gregory',
      },
      de: {
        label: 'DE',
        direction: 'ltr',
        htmlLang: 'de-DE',
        calendar: 'gregory',
      },
      nl: {
        label: 'NL',
        direction: 'ltr',
        htmlLang: 'nl-NL',
        calendar: 'gregory',
      },
    },
  },

  presets: [
    [
      'classic',
      /** @type {import('@docusaurus/preset-classic').Options} */
      ({
        docs: {
          sidebarPath: require.resolve('./sidebars.js'),
          routeBasePath: '/',
          // SEO: Breadcrumbs for better navigation
          breadcrumbs: true,
          // Always the English source: the other locales are generated from it
          editUrl: 'https://github.com/emsesp/docs/edit/main/',
        },
        blog: false,
        theme: {
          customCss: require.resolve('./src/css/custom.css'),
        },
        sitemap: {
          lastmod: 'date',
          changefreq: 'weekly',
          priority: 0.5,
          ignorePatterns: ['/tags/**'],
          filename: 'sitemap.xml',
        },
      }),
    ],
  ],

  themeConfig:
    /** @type {import('@docusaurus/preset-classic').ThemeConfig} */
    ({
      // Replace with your project's social card
      image: 'img/boiler.svg',
      algolia: {
        // The application ID provided by Algolia
        appId: '2T19VXVM2E',

        // Public API key: it is safe to commit it
        apiKey: '1beedae258b6f86b6d0905e319cb41ab',

        indexName: 'ems-esp doc',

        // Optional: see doc section below
        contextualSearch: true,

        // Optional: Specify domains where the navigation should occur through window.location instead on history.push. Useful when our Algolia config crawls multiple documentation sites and we want to navigate with window.location.href to them.
        // externalUrlRegex: 'external\\.com|domain\\.com',

        // Optional: Replace parts of the item URLs from Algolia. Useful when using the same search index for multiple deployments using a different baseUrl. You can use regexp or string in the `from` param. For example: localhost:3000 vs myCompany.com/docs
        // replaceSearchResultPathname: {
        //   from: '/docs/', // or as RegExp: /\/docs\//
        //   to: '/',
        // },

        // Optional: Algolia search parameters
        searchParameters: {},

        // Optional: path for search page that enabled by default (`false` to disable it)
        searchPagePath: 'search',

        // Optional: whether the insights feature is enabled or not on Docsearch (`false` by default)
        insights: false,

        //... other Algolia params
      },
      navbar: {
        title: 'EMS-ESP',
        logo: {
          alt: 'EMS-ESP Logo',
          src: 'img/boiler.svg',
          srcDark: 'img/boiler.svg',
        },
        hideOnScroll: false,
        items: [
          {
            type: 'docSidebar',
            sidebarId: 'docsSidebar',
            label: 'Guide',
            position: 'left',
          },
          {
            type: 'docSidebar',
            sidebarId: 'devicesSidebar',
            label: 'Devices',
            position: 'left',
          },
          {
            type: 'docSidebar',
            sidebarId: 'integrationsSidebar',
            label: 'Integrations',
            position: 'left',
          },
          {
            type: 'docSidebar',
            sidebarId: 'helpSidebar',
            label: 'Support',
            position: 'left',
          },
          {
            type: 'docSidebar',
            sidebarId: 'developersSidebar',
            label: 'Developers',
            position: 'left',
          },
          {
            type: 'localeDropdown',
            position: 'right',
          },
          {
            href: 'https://github.com/emsesp/EMS-ESP32',
            position: 'right',
            className: 'header-github-link',
            'aria-label': 'GitHub repository',
          },
          {
            href: 'https://discord.gg/GP9DPSgeJq',
            position: 'right',
            className: 'header-discord-link',
            'aria-label': 'Discord server',
          },
        ],
      },
      announcementBar: {
        id: 'support_us',
        content: `<span class="announcement">If you like EMS-ESP, please give it a <a href="https://github.com/emsesp/EMS-ESP32" target="_blank" rel="noopener noreferrer">star on GitHub</a>.</span>`,
        backgroundColor: '#12161a',
        textColor: '#e7eef0',
      },
      footer: {
        style: 'dark',
        links: [
          {
            title: 'Start',
            items: [
              { label: 'Getting Started', to: '/Getting-Started' },
              { label: 'Installing', to: '/Installing' },
              { label: 'Live demo', href: 'https://demo.emsesp.org' },
              { label: 'Release History', to: '/Version-Release-History' },
            ],
          },
          {
            title: 'Look up',
            items: [
              { label: 'All Devices and Entities', to: '/All-Entities' },
              { label: 'Fault code lookup', to: '/faultcode-lookup' },
              { label: 'Commands and API', to: '/Commands' },
              { label: 'Troubleshooting', to: '/Troubleshooting' },
            ],
          },
          {
            title: 'Community',
            items: [
              { label: 'Discord', href: 'https://discord.gg/GP9DPSgeJq' },
              { label: 'Discussions', href: 'https://github.com/emsesp/EMS-ESP32/discussions' },
              { label: 'Issues', href: 'https://github.com/emsesp/EMS-ESP32/issues' },
              { label: 'Contributing', to: '/Contributing' },
            ],
          },
        ],
        // not in i18n/*/footer.json: a translation would fix the year (write-translations adds it, remove it again)
        copyright: `Copyright © 2020–${new Date().getFullYear()} proddy and the EMS-ESP contributors`,
      },
      prism: {
        theme: lightCodeTheme,
        darkTheme: darkCodeTheme,
      },
      colorMode: {
        defaultMode: 'light',
        disableSwitch: false,
        respectPrefersColorScheme: true,
      },
    }),

  plugins: [
    [
      '@docusaurus/theme-mermaid',
      {
        mermaid: {
          theme: { light: 'default', dark: 'dark' },
        },
      },
    ],
    // Only enable Google Analytics in production
    ...(process.env.NODE_ENV === 'production'
      ? [
          [
            '@docusaurus/plugin-google-gtag',
            {
              trackingID: 'G-SVDSJ3QTVC',
              anonymizeIP: true,
            },
          ],
        ]
      : []),
  ],

  markdown: {
    mermaid: true,
    hooks: {
      onBrokenMarkdownLinks: 'warn',
    },
  },
}

module.exports = config
