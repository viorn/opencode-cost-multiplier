# opencode-cost-multiplier

OpenCode plugin that fixes cost display for providers whose prices are not in USD.

OpenCode stores model cost as **USD per 1M tokens** and always renders it with a `$`.
If a provider prices in another currency (for example RUB), the UI shows a number
that looks like dollars but is really rubles — so `$1.00` can actually be `1 ₽`.

This plugin divides the configured providers' cost by a conversion rate, so the `$`
is close to reality.

## Install

Copy the plugin directory anywhere OpenCode can read, or install it from npm, then
load it in `opencode.json(c)`.

```jsonc
{
  "plugins": [
    {
      "package": "opencode-cost-multiplier",
      "options": {
        "providers": ["routerai"],
        "rate": 82.27
      }
    }
  ]
}
```

A local directory works the same way:

```jsonc
{
  "plugins": [
    {
      "package": "./plugins/cost-multiplier",
      "options": {
        "providers": ["routerai"],
        "rate": 82.27
      }
    }
  ]
}
```

## Options

| Option      | Type       | Meaning                                                                 |
| ----------- | ---------- | ----------------------------------------------------------------------- |
| `providers` | `string[]` | Provider IDs whose model prices are not in USD.                          |
| `rate`      | `number`   | Units of that currency per 1 USD. Model prices are divided by this value. |

Notes:

- `rate: 1` disables the conversion.
- With no `options`, an empty `providers` list, or no valid `rate`, the plugin
  does nothing.
- Only `input`, `output`, `cache.read`, and `cache.write` prices are scaled.
- Display only: billing at the provider is unchanged.

## Rate

For rubles, the CBR daily rate works well:

```bash
curl -s https://www.cbr-xml-daily.ru/daily_json.js \
  | python3 -c "import json,sys; print(json.load(sys.stdin)['Valute']['USD']['Value'])"
```

Put that number into `rate`. Config changes reload automatically; no restart needed.

## Example

`routerai` prices `deepseek/deepseek-v4.1-flash` at 16.47 ₽ / 49.41 ₽ per 1M tokens.
Without the plugin OpenCode shows `$16.47 / $49.41`. With `rate: 82.27` it shows
`$0.20 / $0.60`.

## License

MIT
