import { Collection, Db, ObjectId } from 'mongodb';
import { BaseEntity } from '../../domain/entities/BaseEntity';
import { IBaseRepository } from '../../domain/repositories/IBaseRepository';

export abstract class BaseRepository<T extends BaseEntity> implements IBaseRepository<T> {
  protected collection: Collection;

  constructor(protected db: Db, protected collectionName: string) {
    this.collection = db.collection(collectionName);
  }

  async create(entity: T): Promise<T> {
    const result = await this.collection.insertOne(entity as any);
    entity.id = result.insertedId.toString();
    return entity;
  }

  async findById(id: string): Promise<T | null> {
    const document = await this.collection.findOne({ _id: new ObjectId(id) });
    if (!document) return null;
    return this.mapToEntity(document);
  }

  async findAll(): Promise<T[]> {
    const documents = await this.collection.find({}).toArray();
    return documents.map((doc: any) => this.mapToEntity(doc));
  }

  async update(id: string, entity: Partial<T>): Promise<T | null> {
    const updateData = { ...entity, updatedAt: new Date() };
    delete (updateData as any).id;
    delete (updateData as any)._id;

    const result = await this.collection.findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData },
      { returnDocument: 'after' }
    );

    if (!result) return null;
    return this.mapToEntity(result);
  }

  async delete(id: string): Promise<boolean> {
    const result = await this.collection.deleteOne({ _id: new ObjectId(id) });
    return result.deletedCount > 0;
  }

  protected abstract mapToEntity(document: any): T;
}
