# Casa Dashboard

A dark, atmospheric Home Assistant Lovelace dashboard card with responsive navigation. It is an independent custom card and does not replace existing dashboards, integrations or automations.

- Reads state only from the Home Assistant frontend session.
- Entity IDs are configured locally in Lovelace, not stored in the repository.
- No external API, analytics, credentials, or remote requests.
- Unavailable values are shown as unavailable, not invented.
- Supports lights, shutters, climate, energy sensors, security status, robots and selected automations.
- Remote actions are limited to explicitly configured entities. Irrigation and security controls are intentionally read-only or open the Home Assistant more-info dialog in the initial version.

## Install with HACS

1. Open HACS → Custom repositories.
2. Enter this repository URL and select **Dashboard**.
3. Download Casa Dashboard and reload Home Assistant.
4. Create a separate dashboard from Settings → Dashboards.
5. In its raw configuration editor paste the YAML shown below and replace the example entity IDs with your own. The view is a panel so the card can use the available width.

```yaml
title: Casa
views:
  - title: Casa
    path: casa
    type: panel
    cards:
      - type: custom:casa-dashboard
        title: Casa
        weather: weather.home
        energy:
          solar_power: sensor.solar_power
          daily_yield: sensor.solar_daily_energy
          consumption: sensor.house_power
          grid_power: sensor.grid_power
          battery_power: sensor.battery_power
          battery_level: sensor.battery_level
        rooms:
          - name: Living room
            floor: Ground floor
            icon: sofa-outline
            temperature: sensor.living_temperature
            humidity: sensor.living_humidity
            lights:
              - entity: light.living_room
                name: Main light
            cover: cover.living_room
        climate:
          - entity: climate.living_room
            name: Living room
        robots:
          - entity: vacuum.robot
            name: Robot
            battery: sensor.robot_battery
        security:
          alarm: alarm_control_panel.home
          sensors:
            - entity: binary_sensor.front_door
              name: Front door
        irrigation: []
        appliances: []
        automations: []
```

All configuration fields apart from `type` are optional. Omit entity IDs that do not exist. See `examples/dashboard.yaml` for the supported fields.

The original dashboard is unaffected. Uninstall Casa Dashboard by deleting only its new dashboard and removing this repository through HACS.

## Development

The HTML/CSS and JavaScript are original and require no runtime dependencies. The background is an illustrative, generated architectural photograph. The card uses Home Assistant's built-in Material Design icons and service methods.

```sh
python3 build.py
node --check dist/casa-dashboard.js
```
