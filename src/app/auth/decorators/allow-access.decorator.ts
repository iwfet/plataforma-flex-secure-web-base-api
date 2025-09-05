import { SetMetadata } from '@nestjs/common';

export const IS_ALLOW_ACCESS = 'allowAccess';
export const AllowAccess = () => SetMetadata(IS_ALLOW_ACCESS, true);
