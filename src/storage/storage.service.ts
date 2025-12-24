import { Injectable, InternalServerErrorException } from '@nestjs/common';
import {
  DeleteObjectCommand,
  paginateListObjectsV2,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';
import { IBucketItem } from './storage.interface';

@Injectable()
export class StorageService {
  private readonly s3Client: S3Client;
  private readonly bucketName: string;
  private readonly bucketRegion: string;

  constructor(private configService: ConfigService) {
    this.bucketName = this.configService.get<string>('S3_BUCKET') || '';
    this.bucketRegion = this.configService.get<string>('S3_REGION') || '';

    if (!this.bucketRegion) {
      throw new Error('S3_REGION not found in environment variables');
    }

    this.s3Client = new S3Client({
      region: this.bucketRegion,
      credentials: {
        accessKeyId: this.configService.get<string>('S3_ACCESS_KEY') || '',
        secretAccessKey: this.configService.get<string>('S3_SECRET_KEY') || '',
      },
      forcePathStyle: true,
    });
  }

  async getAllFiles(): Promise<IBucketItem[]> {
    const content: IBucketItem[] = [];
    const paginator = paginateListObjectsV2(
      {
        client: this.s3Client,
        pageSize: 1000,
      },
      {
        Bucket: this.bucketName,
      },
    );

    try {
      for await (const page of paginator) {
        if (page.Contents) {
          page.Contents.map((item) => {
            content.push({
              name: item.Key || '',
              url: item.Key ? this.getFileUrl(item.Key) : '',
            });
          });
        }
      }
    } catch (error) {
      throw new InternalServerErrorException(error);
    }

    return content;
  }

  async uploadFile(file: Express.Multer.File): Promise<string> {
    try {
      const key = this.generateKey(file.originalname);
      const command = new PutObjectCommand({
        Bucket: this.bucketName,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
        ACL: 'public-read',
        Metadata: {
          originalName: file.originalname,
        },
      });
      await this.s3Client.send(command);
      return this.getFileUrl(key);
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  async removeFile(key: string) {
    const command = new DeleteObjectCommand({
      Bucket: this.bucketName,
      Key: key,
    });

    try {
      await this.s3Client.send(command);
      return { message: 'File deleted successfully', key };
    } catch (error) {
      throw new InternalServerErrorException(error);
    }
  }

  private getFileUrl(key: string): string {
    return `https://${this.bucketName}.s3.${this.bucketRegion}.amazonaws.com/${key}`;
  }

  private generateKey(filename: string): string {
    const [name, format] = filename.split('.');
    const sanitizedName = name.replace(/[^a-z0-9]+/g, '-');
    return `${sanitizedName}-${Date.now()}.${format}`;
  }
}
