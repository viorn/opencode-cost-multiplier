import { Plugin } from "@opencode/plugin"

export interface CostMultiplierOptions {
  /** Provider IDs whose model prices are not in USD. */
  providers?: string[]
  /** Units of the provider's currency per 1 USD. Prices are divided by it. */
  rate?: number
}

function readOptions(options: unknown): { providers: string[]; rate: number } | undefined {
  const raw = (options ?? {}) as CostMultiplierOptions

  const providers = Array.isArray(raw.providers)
    ? raw.providers.filter((id): id is string => typeof id === "string" && id.length > 0)
    : []

  const rate =
    typeof raw.rate === "number" && Number.isFinite(raw.rate) && raw.rate > 0 ? raw.rate : undefined

  if (providers.length === 0 || rate === undefined || rate === 1) return undefined
  return { providers, rate }
}

/**
 * OpenCode stores every model's cost as USD per 1M tokens and always renders it
 * with a `$`. Providers that price in another currency therefore show inflated
 * numbers. This plugin divides their cost by a conversion rate so the `$` is
 * closer to the truth.
 */
export default Plugin.define({
  id: "cost.multiplier",
  async setup(ctx) {
    const config = readOptions(ctx.options)
    if (!config) return

    const { providers, rate } = config

    await ctx.model.transform((editor) => {
      for (const providerID of providers) {
        for (const model of editor.list(providerID)) {
          editor.update(model.providerID, model.id, (draft) => {
            for (const tier of draft.cost) {
              tier.input /= rate
              tier.output /= rate
              if (tier.cache) {
                tier.cache.read /= rate
                tier.cache.write /= rate
              }
            }
          })
        }
      }
    })
  },
})