import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { AwsConfig } from '../../../config/aws.config';

export interface PresignedUpload {
  uploadUrl: string;
  key: string;
  expiresInSeconds: number;
}

/**
 * S3 access is entirely presigned-URL based (Section 11 of the architecture plan) —
 * the backend never proxies a file body. Only the Media module and the
 * media-worker are expected to depend on this service.
 */
@Injectable()
export class S3Service {
  private readonly client: S3Client;
  private readonly bucket: string;
  private readonly cloudFrontDomain?: string;

  constructor(private readonly configService: ConfigService) {
    const aws = this.configService.get<AwsConfig>('aws')!;
    this.bucket = aws.s3.bucketMedia;
    this.cloudFrontDomain = aws.cloudFrontDomain;
    this.client = new S3Client({
      region: aws.region,
      endpoint: aws.s3.endpoint,
      forcePathStyle: aws.s3.forcePathStyle,
      credentials:
        aws.accessKeyId && aws.secretAccessKey
          ? {
              accessKeyId: aws.accessKeyId,
              secretAccessKey: aws.secretAccessKey,
            }
          : undefined,
    });
  }

  async createPresignedPutUrl(
    key: string,
    contentType: string,
    expiresInSeconds = 300,
  ): Promise<PresignedUpload> {
    const command = new PutObjectCommand({
      Bucket: this.bucket,
      Key: key,
      ContentType: contentType,
    });
    const uploadUrl = await getSignedUrl(this.client, command, {
      expiresIn: expiresInSeconds,
    });
    return { uploadUrl, key, expiresInSeconds };
  }

  async createPresignedGetUrl(
    key: string,
    expiresInSeconds = 300,
  ): Promise<string> {
    const command = new GetObjectCommand({ Bucket: this.bucket, Key: key });
    return getSignedUrl(this.client, command, { expiresIn: expiresInSeconds });
  }

  async deleteObject(key: string): Promise<void> {
    await this.client.send(
      new DeleteObjectCommand({ Bucket: this.bucket, Key: key }),
    );
  }

  /** Public CDN URL for an object — used once a MediaAsset is READY and CloudFront is fronting the bucket. */
  toPublicUrl(key: string): string {
    if (!this.cloudFrontDomain) {
      throw new Error('CLOUDFRONT_DOMAIN is not configured');
    }
    return `https://${this.cloudFrontDomain}/${key}`;
  }
}
