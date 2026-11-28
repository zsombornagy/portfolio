// Every location uses the same object. Reserve a call before invoking Workers AI.
export class PirateBudget {
  constructor(ctx) {
    this.storage = ctx.storage;
  }

  async fetch(request) {
    const limit = Number(new URL(request.url).searchParams.get('limit'));
    if (!Number.isSafeInteger(limit) || limit < 0) return new Response(null, { status: 500 });
    const admitted = await this.storage.transaction(async tx => {
      const day = new Date().toISOString().slice(0, 10);
      const last = await tx.get('usage');
      const used = last?.day === day ? last.used : 0;
      if (used >= limit) return false;
      await tx.put('usage', { day, used: used + 1 });
      return true;
    });
    return new Response(null, { status: admitted ? 204 : 429 });
  }
}
