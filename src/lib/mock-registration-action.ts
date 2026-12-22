import { classifyUnknownError, type UiFailure } from "@/lib/ui-state";

export type MockRegistrationResult = { ok: true };

export type MockRegistrationRunner = () => Promise<MockRegistrationResult>;

const defaultRunner: MockRegistrationRunner = async () => ({ ok: true });

/** Immediate mock registration. Tests inject failing or deferred runners. */
export async function submitMockRegistration(
  runner: MockRegistrationRunner = defaultRunner,
): Promise<MockRegistrationResult> {
  return runner();
}

export function registrationFailure(error: unknown): UiFailure {
  const classified = classifyUnknownError(error);
  if (classified.kind === "network") {
    return classified;
  }
  return { kind: "request", messageKey: "signup.error.generic" };
}
