/**
 * Classe para uso de consultas SQL
 */
// eslint-disable-next-line @typescript-eslint/no-unused-vars
export  class OrmQuery<T> {
  constructor(
    public readonly name: string,
    public readonly sql: string,
    public readonly params: any[] = [],
  ) {}
}
