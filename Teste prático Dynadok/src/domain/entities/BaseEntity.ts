export abstract class BaseEntity {
  public id?: string;
  public createdAt: Date;
  public updatedAt: Date;

  constructor() {
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }

  public updateTimestamp(): void {
    this.updatedAt = new Date();
  }
}
