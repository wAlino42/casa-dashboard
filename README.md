# Casa Dashboard

An independent, responsive Home Assistant Lovelace dashboard card with automatic discovery and optional explicit overrides. It does not replace existing dashboards, integrations or automations.

## Install with HACS

1. Open HACS → Custom repositories; add this repository as a **Dashboard**.
2. Download Casa Dashboard and reload Home Assistant.
3. Create a separate dashboard from Settings → Dashboards, from scratch.
4. Open its raw configuration editor and paste:

```yaml
title: Casa
views:
  - title: Casa
    path: casa
    type: panel
    cards:
      - type: custom:casa-dashboard
        auto_discover: true
```

The original dashboards remain unaffected. Use Settings → Areas, labels & zones to create areas and floors, and Settings → Devices & services to assign devices to areas. Entity-specific area assignments take precedence over the associated device's area. The new card reads those registries from the authenticated frontend session and updates itself as the registries or entity membership change. No custom API key, external server, or extra integration is necessary.

## v0.3.0 — direct lighting controls and energy workspace

- The overview now includes room-selectable light tiles, direct on/off toggles and dimming for supported light entities. Switches strongly identified as lighting by entity ID, friendly name or light icon receive individual light controls, but inferred relays and outlets are excluded from bulk actions.
- The energy page compares consumption and photovoltaic production using Home Assistant statistics (24 hours, 7 days, 30 days), with recorded history as a fallback for shorter ranges. The chart displays measured mean power in kW, not an estimated energy total. Device-level power is shown only when an appropriate power sensor is associated. The energy mappings below are still required.
- The glass-style palette and layout are original; the actual background is an illustrative, generated image.

## Automatic discovery

- Rooms and floors come directly from Home Assistant's area and floor registries. Devices follow their entity or device area. Unassigned devices appear under **Senza area**; areas not assigned to a floor appear under **Senza piano**.
- Enabled, visible, non-diagnostic entities are discovered. Lights, climate, blinds/shutters, robots, security sensors and automations receive tailored views; other supported devices and sensors have their state and native Home Assistant more-info controls in their room.
- Multiple lights, shades and thermostats in the same room are supported. Hidden, disabled, diagnostic and configuration entries are excluded from auto discovery. Explicit local overrides can include entities intentionally.
- The automatic bulk light controls only use `light` entities. Inferred lighting switches get individual toggles; unclassified switches, locks, gates and garage covers use native details. No inferred relay is added to bulk light or shutter commands. If a switch actually controls a light, use Home Assistant's Change device type of a switch helper to expose it as a light. Avoid duplicating the original switch by hiding it after creating the helper, if appropriate.
- Discovered automations are read-only by default. Explicit `allow_toggle: true` allows toggling with confirmation. Scripts/scenes are not auto-run. Alarms and unfamiliar devices use native dialogs. Safe recognized shades (`blind`, `shutter`, `shade`, `curtain`) receive dedicated controls; unknown covers use native details.
- A single weather entity or alarm is selected only when unambiguous. Multiple alarms have separate native-detail buttons. Energy flows, irrigation grouping and quick actions still need optional explicit mappings because device classes alone cannot reliably distinguish solar generation, grid import/export and storage from unrelated sensors.

## Optional configuration

`auto_discover: true` is the default. Set it to `false` for a completely manually configured card. Explicit `rooms`, `climate`, `robots`, `security`, `appliances` and `automations` can be merged with discovered entities. For the most automatic results, omit fixed room/device lists and manage their placement in Home Assistant instead. See `examples/dashboard.yaml` for the minimal configuration and `examples/manual-overrides.yaml` for optional energy and other mappings.

You can optionally add only the energy sensor mappings:

```yaml
        energy:
          solar_power: sensor.solar_power
          daily_yield: sensor.solar_daily_energy
          consumption: sensor.house_power
          grid_power: sensor.grid_power
          battery_power: sensor.battery_power
          battery_level: sensor.battery_level
```

These IDs are examples, not required. Historical energy display uses actual Home Assistant history; unavailable data is not invented.

## Development

The HTML/CSS and JavaScript are original and have no runtime dependencies. The background is an illustrative, generated architectural photograph. The card uses Home Assistant's built-in Material Design icons and service methods. Its source contains only generic example entities, no user configuration, credentials, analytics, or external network requests.

```sh
python3 build.py
node --check dist/casa-dashboard.js
node test-card.cjs
```

The tests simulate Home Assistant state/registry snapshots, including adding, moving and hiding devices and rejecting inappropriate bulk controls. They do not replace testing inside a real Home Assistant installation.
