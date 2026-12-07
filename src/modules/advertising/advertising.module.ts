import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Advertisement } from './advertisement.entity';
import { AdvertisingController } from './advertising.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Advertisement])],
  controllers: [AdvertisingController],
})
export class AdvertisingModule {}
