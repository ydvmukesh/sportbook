/**
 * Shared UI resource and action state.
 * Independent of HTTP clients, backend providers, and retry libraries.
 */

export type ResourcePhase = "loading" | "success" | "empty" | "error";

export type ActionPhase = "idle" | "pending" | "success" | "error";

export type FailureKind =
  | "network"
  | "request"
  | "invalid"
  | "unavailable"
  | "partial"
  | "refresh"
  | "unexpected";

export type UiFailure = {
  kind: FailureKind;
  messageKey: string;
};

export type ResourceState<T> = {
  phase: ResourcePhase;
  data: T | null;
  failure: UiFailure | null;
  /** Last successful payload is present after a later refresh failure. */
  stale: boolean;
};

export type ActionState = {
  phase: ActionPhase;
  failure: UiFailure | null;
};

export const IDLE_ACTION_STATE: ActionState = {
  phase: "idle",
  failure: null,
};

export function loadingResource<T>(): ResourceState<T> {
  return { phase: "loading", data: null, failure: null, stale: false };
}

export function successResource<T>(
  data: T,
  isEmpty: (value: T) => boolean,
): ResourceState<T> {
  return {
    phase: isEmpty(data) ? "empty" : "success",
    data,
    failure: null,
    stale: false,
  };
}

export function failedResource<T>(
  failure: UiFailure,
  previous?: ResourceState<T> | null,
): ResourceState<T> {
  const previousData = previous?.data ?? null;
  if (previousData !== null && previous && previous.phase !== "error") {
    return {
      phase: previous.phase === "empty" ? "empty" : "success",
      data: previousData,
      failure: { kind: "refresh", messageKey: "common.error.refreshFailed" },
      stale: true,
    };
  }

  return {
    phase: "error",
    data: null,
    failure,
    stale: false,
  };
}

export function classifyUnknownError(error: unknown): UiFailure {
  if (error instanceof TypeError) {
    return { kind: "network", messageKey: "common.error.networkFailed" };
  }
  if (error instanceof Error && /unsupported locale/i.test(error.message)) {
    return { kind: "unavailable", messageKey: "common.error.unavailable" };
  }
  if (error instanceof Error) {
    return { kind: "request", messageKey: "common.error.loadFailed" };
  }
  return { kind: "unexpected", messageKey: "common.error.loadFailed" };
}

export async function settleResource<T>(
  loader: () => Promise<T>,
  isEmpty: (value: T) => boolean,
  validate: (value: T) => boolean = () => true,
  previous?: ResourceState<T> | null,
): Promise<ResourceState<T>> {
  try {
    const data = await loader();
    if (!validate(data)) {
      return failedResource(
        { kind: "invalid", messageKey: "common.error.invalidData" },
        previous,
      );
    }
    return successResource(data, isEmpty);
  } catch (error) {
    return failedResource(classifyUnknownError(error), previous);
  }
}

export function isActionPending(state: ActionState): boolean {
  return state.phase === "pending";
}

export function createActionGate() {
  let pending = false;

  return {
    isPending(): boolean {
      return pending;
    },
    async run<T>(
      task: () => Promise<T>,
    ): Promise<
      | { started: false }
      | { started: true; ok: true; value: T }
      | { started: true; ok: false; error: unknown }
    > {
      if (pending) {
        return { started: false };
      }
      pending = true;
      try {
        const value = await task();
        return { started: true, ok: true, value };
      } catch (error) {
        return { started: true, ok: false, error };
      } finally {
        pending = false;
      }
    },
  };
}

export function isFavoriteMatchesFeed(
  value: unknown,
): value is { items: unknown[] } {
  if (!value || typeof value !== "object") return false;
  return Array.isArray((value as { items?: unknown }).items);
}

export function isRecommendedFeed(
  value: unknown,
): value is { items: unknown[] } {
  return isFavoriteMatchesFeed(value);
}
