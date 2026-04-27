import { IsNotEmpty, IsString, Matches } from 'class-validator';

export class CreateAppDto {
  @IsString()
  @IsNotEmpty()
  @Matches(/^\d+$/, { message: 'appId must be a numeric string' })
  appId: string;

  @IsString()
  @IsNotEmpty()
  name: string;
}
