/**
 * The sidebars are the only place where pages are listed. The navbar tabs open
 * the first page of a sidebar, so a new page only has to be added here.
 *
 * After adding or renaming a label, run `pnpm write-translations --locale de`
 * (and nl) and translate the new key in i18n/<locale>/.../current.json.
 */

const doc = (id, label) => ({ type: 'doc', id, label })
const link = (label, href) => ({ type: 'link', label, href })
const group = (label, items, options = {}) => ({
  type: 'category',
  label,
  collapsed: false,
  items,
  ...options,
})

/** @type {import('@docusaurus/plugin-content-docs').SidebarsConfig} */
const sidebars = {
  docsSidebar: [
    group('Getting Started', [
      doc('Getting-Started', 'Overview'),
      doc('Installing', 'Installing'),
      doc('Configuring', 'Configuring'),
      doc('WebUI', 'Web interface'),
      doc('Securing', 'Securing your gateway'),
      doc('Gateway-Certificate', 'Gateway certificate'),
    ]),
    group('Features', [
      doc('Energy-History', 'Energy History'),
      doc('Weekly-Program', 'Weekly Program'),
      doc('Scheduler', 'Scheduler'),
      doc('Profiles', 'Profiles'),
      doc('Alerts', 'Alerts'),
      doc('Spot-Price', 'Spot Price'),
      doc('Sensors', 'Sensors'),
      doc('Custom-Entities', 'Custom Entities'),
      doc('Special-Functions', 'Special Functions'),
    ]),
    group('Control and API', [
      doc('Commands', 'Commands and API'),
      doc('MQTT', 'MQTT'),
      doc('Console', 'Console'),
    ]),
    group('Updates and recovery', [
      doc('Upgrading', 'Upgrading the firmware'),
      doc('Recovery-App', 'Recovery App'),
      doc('Crashes', 'After a crash'),
      doc('Version-Release-History', 'Release History'),
    ]),
  ],

  devicesSidebar: [
    doc('All-Entities', 'All Devices and Entities'),
    group('Heating', [
      doc('Boilers', 'Boilers'),
      doc('Heat-Pumps', 'Heat Pumps'),
      doc('Thermostats', 'Thermostats'),
    ]),
    group('Modules', [
      doc('Controllers', 'Controllers'),
      doc('Mixer-Modules', 'Mixer Modules'),
      doc('Solar-Modules', 'Solar Modules'),
      doc('Gateways', 'Gateways'),
      doc('Connect', 'Connect Modules'),
      doc('Other-Modules', 'Other Modules'),
    ]),
  ],

  integrationsSidebar: [
    group('Home Automation', [
      doc('Home-Assistant', 'Home Assistant'),
      doc('openHAB', 'openHAB'),
      doc('Domoticz', 'Domoticz'),
      doc('IOBroker', 'ioBroker'),
      doc('Loxone', 'Loxone'),
      doc('openWB', 'openWB'),
    ]),
    group('Monitoring', [
      doc('Grafana', 'Grafana'),
      doc('Prometheus', 'Prometheus'),
    ]),
    group(
      'Modbus',
      [
        doc('Modbus-Settings', 'Settings'),
        doc('Modbus-Entity-Registers', 'Entity Registers'),
        doc('Modbus-Register-Blocks', 'Register Blocks'),
        doc('Modbus-Server-IDs', 'Server IDs'),
        doc('Modbus-System-Server', 'System Server'),
      ],
      { link: { type: 'doc', id: 'Modbus' } },
    ),
  ],

  helpSidebar: [
    doc('Support', 'Getting Support'),
    doc('Troubleshooting', 'Troubleshooting'),
    doc('faultcode-lookup', 'Fault code lookup'),
    doc('FAQ', 'FAQ'),
    doc('tips-and-tricks', 'Tips and Tricks'),
    doc('About', 'About EMS-ESP'),
  ],

  developersSidebar: [
    group('Contribute', [
      doc('Contributing', 'Contributing'),
      doc('Building', 'Building the firmware'),
    ]),
    group('Translations and fault codes', [
      doc('Adding-Languages', 'Adding Languages'),
      link('WebUI Translation Editor', '/webui-translation-editor'),
      link('Entity Translation Editor', '/entity-translation-editor'),
      doc('Adding-Faultcodes', 'Adding Fault Codes'),
      link('Fault Code Editor', '/faultcode-editor'),
    ]),
    group('EMS protocol', [
      doc('EMS-bus', 'The EMS bus explained'),
      doc('EMS-Telegrams', 'EMS Telegrams'),
      doc('ems-library', 'EMS library'),
    ]),
  ],
}

module.exports = sidebars
