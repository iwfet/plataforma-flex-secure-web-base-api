export class BaseError extends Error {
  constructor(
    readonly message: string,
    name?: string,
    readonly failedReason?: string,
    stack?: string,
  ) {
    super(message);

    this.name = name || BaseError.name;

    if (stack) {
      this.stack = stack;
    }
  }
}
