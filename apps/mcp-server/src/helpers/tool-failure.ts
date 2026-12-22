/**
 * Thrown by tools to record a non-ok status while still answering the client
 * with a normal response that explains how to recover.
 *
 * - "rejected": the caller asked for something invalid or non-existent.
 * - "error": the lookup failed on our side.
 */
class ToolFailure extends Error {
  readonly status: "rejected" | "error";
  readonly response: string;

  constructor(status: "rejected" | "error", response: Record<string, unknown>) {
    super(`Tool call failed with status: ${status}`);
    this.name = "ToolFailure";
    this.status = status;
    this.response = JSON.stringify(response);
  }
}

export { ToolFailure };
