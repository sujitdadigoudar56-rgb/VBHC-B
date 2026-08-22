import { registerAs } from '@nestjs/config';

export interface AwsConfig {
  region: string;
  accessKeyId?: string;
  secretAccessKey?: string;
  s3: {
    endpoint?: string;
    bucketMedia: string;
    forcePathStyle: boolean;
  };
  sqs: {
    endpoint?: string;
    mediaQueueUrl?: string;
  };
  cloudFrontDomain?: string;
}

export default registerAs('aws', (): AwsConfig => ({
  region: process.env.AWS_REGION ?? 'ap-south-1',
  accessKeyId: process.env.AWS_ACCESS_KEY_ID || undefined,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || undefined,
  s3: {
    endpoint: process.env.AWS_S3_ENDPOINT || undefined,
    bucketMedia: process.env.AWS_S3_BUCKET_MEDIA ?? 'vbhc-media',
    forcePathStyle: Boolean(process.env.AWS_S3_ENDPOINT),
  },
  sqs: {
    endpoint: process.env.AWS_SQS_ENDPOINT || undefined,
    mediaQueueUrl: process.env.AWS_SQS_MEDIA_QUEUE_URL || undefined,
  },
  cloudFrontDomain: process.env.CLOUDFRONT_DOMAIN || undefined,
}));
