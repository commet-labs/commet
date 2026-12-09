import type { LanguageModelV3 } from "@ai-sdk/provider";
import { type LanguageModelMiddleware, wrapLanguageModel } from "ai";
import type { CommetAIOptions, CommetTrackingContext } from "./types";

interface TokenUsage {
  inputTokens: {
    total: number | undefined;
    cacheRead: number | undefined;
    cacheWrite: number | undefined;
  };
  outputTokens: {
    total: number | undefined;
  };
}

export function resolveIdempotencyKey(
  idempotencyKey: CommetAIOptions["idempotencyKey"],
  callIndex: number,
): string | undefined {
  if (typeof idempotencyKey === "function") {
    return idempotencyKey({ callIndex }) || undefined;
  }
  if (!idempotencyKey) return undefined;
  return callIndex === 0 ? idempotencyKey : `${idempotencyKey}:${callIndex}`;
}

async function reportTokenUsage(
  options: CommetAIOptions,
  modelId: string,
  callIndex: number,
  usage: TokenUsage,
): Promise<void> {
  const inputTokens = usage.inputTokens?.total ?? 0;
  const outputTokens = usage.outputTokens?.total ?? 0;

  if (inputTokens === 0 && outputTokens === 0) return;

  const cacheReadTokens = usage.inputTokens?.cacheRead ?? 0;
  const cacheWriteTokens = usage.inputTokens?.cacheWrite ?? 0;
  const idempotencyKey = resolveIdempotencyKey(
    options.idempotencyKey,
    callIndex,
  );

  try {
    await options.commet.usage.track(
      {
        featureCode: options.feature,
        customerId: options.customerId,
        model: modelId,
        inputTokens,
        outputTokens,
        ...(cacheReadTokens > 0 && { cacheReadTokens }),
        ...(cacheWriteTokens > 0 && { cacheWriteTokens }),
      },
      idempotencyKey ? { idempotencyKey } : undefined,
    );
  } catch (error) {
    const trackingError =
      error instanceof Error ? error : new Error("Unknown tracking error");

    const context: CommetTrackingContext = {
      callIndex,
      modelId,
      ...(idempotencyKey && { idempotencyKey }),
    };

    if (options.onTrackingError) {
      options.onTrackingError(trackingError, context);
    } else {
      console.warn(
        "[commet/ai-sdk] Failed to report token usage:",
        trackingError.message,
      );
    }
  }
}

export function tracked(
  model: LanguageModelV3,
  options: CommetAIOptions,
): LanguageModelV3 {
  if (!options.commet) {
    throw new Error("@commet/ai-sdk: commet instance is required");
  }
  if (!options.feature) {
    throw new Error("@commet/ai-sdk: feature is required");
  }
  if (!options.customerId) {
    throw new Error("@commet/ai-sdk: customerId is required");
  }

  let nextCallIndex = 0;

  const middleware: LanguageModelMiddleware = {
    specificationVersion: "v3",
    wrapGenerate: async ({ doGenerate, model: wrappedModel }) => {
      const callIndex = nextCallIndex++;
      const result = await doGenerate();

      await reportTokenUsage(
        options,
        wrappedModel.modelId,
        callIndex,
        result.usage,
      );

      return result;
    },

    wrapStream: async ({ doStream, model: wrappedModel }) => {
      const callIndex = nextCallIndex++;
      const { stream, ...rest } = await doStream();

      let pendingUsage: TokenUsage | null = null;

      const trackingStream = stream.pipeThrough(
        new TransformStream({
          transform(chunk, controller) {
            controller.enqueue(chunk);

            if (chunk.type === "finish") {
              pendingUsage = chunk.usage;
            }
          },
          async flush() {
            if (pendingUsage) {
              await reportTokenUsage(
                options,
                wrappedModel.modelId,
                callIndex,
                pendingUsage,
              );
            }
          },
        }),
      );

      return { stream: trackingStream, ...rest };
    },
  };

  return wrapLanguageModel({ model, middleware });
}
