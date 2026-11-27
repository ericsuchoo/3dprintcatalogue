// Per-query telemetry, without SQL text, parameters or user identifiers.
export function measuredD1<T>(db: T, route: string): T {
  if (!db) return db;
  let sequence = 0;
  function wrap(stmt: any, query: number): any {
    return new Proxy(stmt, { get(target, key) {
      if (key === 'bind') return (...args: any[]) => wrap(target.bind(...args), query);
      if (key === 'all' || key === 'run' || key === 'first' || key === 'raw') return async (...args: any[]) => {
        const result = await target[key](...args);
        const meta = (key === 'all' || key === 'run') ? result?.meta : undefined;
        console.log(JSON.stringify({event:'store_d1_metrics', route, query, operation:key,
          rows_read: Number.isFinite(meta?.rows_read) ? meta.rows_read : null,
          rows_written: Number.isFinite(meta?.rows_written) ? meta.rows_written : null}));
        return result;
      };
      const value = Reflect.get(target,key,target);
      return typeof value === 'function' ? value.bind(target) : value;
    }});
  }
  return new Proxy(db as object, {get(target: any,key) {
    if (key === 'prepare') return (sql: string) => wrap(target.prepare(sql), ++sequence);
    const value = Reflect.get(target,key,target);
    return typeof value === 'function' ? value.bind(target) : value;
  }}) as T;
}
