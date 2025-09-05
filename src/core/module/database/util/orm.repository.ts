import {Inject} from '@nestjs/common';
import {
    DataSource,
    DeleteResult,
    EntityTarget,
    FindManyOptions,
    type FindOneOptions,
    FindOptionsWhere,
    InsertResult,
    type ObjectLiteral,
    SaveOptions,
    type UpdateResult,
} from 'typeorm';
import {BaseError} from '@core/util/errors/BaseError';
import type {QueryDeepPartialEntity} from 'typeorm/query-builder/QueryPartialEntity';
import {OrmUtil} from "@core/module/database/orm.util";
import {OrmQuery} from "@core/module/database/util/orm.query";
import {QueryKey, QueryMap} from "@core/module/database/util/query-definitions";
import {SqlService} from "@core/module/database/sql.service";


export abstract class OrmRepository {
    @Inject()
    private readonly ormUtil: OrmUtil;
    @Inject()
    private readonly dataSource: DataSource;
    @Inject()
    private readonly sqlService: SqlService;

    public async getDataHoraAtual() {
        return await this.ormUtil.getDataHoraAtual();
    }

    // --- MÉTODOS DE ORM (DENTRO DA TRANSAÇÃO) ---

    protected async findOneTransacitioned<T extends ObjectLiteral>(
        target: EntityTarget<T>,
        options?: FindOneOptions<T>,
    ): Promise<T | null> {
        const repo = this.ormUtil.em.getRepository(target);
        return await repo.findOne(options || {});
    }

    protected async findAllTransacitioned<T extends ObjectLiteral>(
        target: EntityTarget<T>,
        options?: FindManyOptions<T>,
    ): Promise<T[]> {
        const repo = this.ormUtil.em.getRepository(target);
        return await repo.find(options);
    }

    protected async saveTransacitioned<T extends ObjectLiteral>(
        target: EntityTarget<T>,
        entity: T,
        options?: SaveOptions,
    ): Promise<T> {
        const repo = this.ormUtil.em.getRepository(target);
        return await repo.save<T>(entity, options);
    }

    protected async insertTransacitioned<T extends ObjectLiteral>(
        target: EntityTarget<T>,
        entity: QueryDeepPartialEntity<T>,
    ): Promise<InsertResult> {
        const repo = this.ormUtil.em.getRepository(target);
        return await repo.insert(entity);
    }

    protected async updateTransacitioned<T extends ObjectLiteral>(
        target: EntityTarget<T>,
        criteria: FindOptionsWhere<T>,
        partialEntity: QueryDeepPartialEntity<T>,
    ): Promise<UpdateResult> {
        const repo = this.ormUtil.em.getRepository(target);
        return await repo.update(criteria, partialEntity);
    }

    protected async deleteWhereTransacitioned<T extends ObjectLiteral>(
        target: EntityTarget<T>,
        options: FindOptionsWhere<T>,
    ): Promise<DeleteResult> {
        const repo = this.ormUtil.em.getRepository(target);
        return await repo.delete(options);
    }

    protected async countTransacitioned<T extends ObjectLiteral>(
        target: EntityTarget<T>,
        options: FindManyOptions<T>,
    ): Promise<number> {
        const repo = this.ormUtil.em.getRepository(target);
        return await repo.count(options);
    }

    protected async incrementTransacitioned<T extends ObjectLiteral>(
        target: EntityTarget<T>,
        criteria: FindOptionsWhere<T>,
        propertyName: string,
        value = 1,
    ): Promise<UpdateResult> {
        const repo = this.ormUtil.em.getRepository(target);
        return await repo.increment(criteria, propertyName, value);
    }

    // --- MÉTODOS DE ORM (FORA DA TRANSAÇÃO) ---

    protected async findOne<T extends ObjectLiteral>(
        target: EntityTarget<T>,
        options?: FindOneOptions<T>,
    ): Promise<T | null> {
        const repo = this.dataSource.manager.getRepository(target);
        return await repo.findOne(options || {});
    }

    protected async findAll<T extends ObjectLiteral>(
        target: EntityTarget<T>,
        options?: FindManyOptions<T>,
    ): Promise<T[]> {
        const repo = this.dataSource.manager.getRepository(target);
        return await repo.find(options);
    }

    protected async update<T extends ObjectLiteral>(
        target: EntityTarget<T>,
        criteria: FindOptionsWhere<T>,
        partialEntity: QueryDeepPartialEntity<T>,
    ): Promise<UpdateResult> {
        const repo = this.dataSource.manager.getRepository(target);
        return await repo.update(criteria, partialEntity);
    }

    // --- MÉTODO PARA SQL NATIVO ---

    protected async executarQuery<K extends QueryKey>(
        nome: K,
        params: QueryMap[K]['params'],
    ): Promise<QueryMap[K]['return'][]> {
        const sql = this.sqlService.getSql(nome);
        const paramValues = params ? Object.values(params) : [];
        const ormQuery = new OrmQuery(nome, sql, paramValues);

        return this.query<QueryMap[K]['return']>(ormQuery);
    }

    private async query<T>(query: OrmQuery<T>): Promise<T[]> {
        try {
            const result = await this.ormUtil.em.query(query.sql, query.params);
            return result as T[];
        } catch (error) {
            throw new BaseError(
                `Falha ao executar query: ${query.name}`,
                this.constructor.name,
                error.message || error,
            );
        }
    }
}