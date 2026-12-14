import { BadGatewayException, BadRequestException, Body, Controller, FileTypeValidator, Get, NotFoundException, Param, ParseFilePipe, Post, Put, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import cloudinary from '../../config/cloudinary.config';
import { InjectRepository } from '@nestjs/typeorm';
import { ArrayNotEmpty, ArrayUnique, IsArray, IsBoolean, IsDateString, IsIn, IsNotEmpty, IsString, IsUrl, MaxLength } from 'class-validator';
import { LessThanOrEqual, MoreThan, Repository } from 'typeorm';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { AdminRoleGuard } from '../auth/guards/admin-role.guard';
import { Advertisement, AdPlacement, adPlacements } from './advertisement.entity';

class AdvertisementInput {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title: string;

  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, disallow_auth: true })
  @MaxLength(1500)
  image_url: string;

  @IsUrl({ protocols: ['http', 'https'], require_protocol: true, disallow_auth: true })
  @MaxLength(1500)
  target_url: string;

  @IsArray()
  @ArrayNotEmpty()
  @ArrayUnique()
  @IsIn(adPlacements, { each: true })
  placements: AdPlacement[];

  @IsDateString({ strict: true })
  starts_at: string;

  @IsDateString({ strict: true })
  ends_at: string;

  @IsBoolean()
  enabled: boolean;
}

@Controller('advertising')
export class AdvertisingController {
  constructor(@InjectRepository(Advertisement) private readonly ads: Repository<Advertisement>) {}

  @Post('image')
  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  @UseInterceptors(FileInterceptor('file', {
    storage: memoryStorage(),
    limits: { fileSize: 5 * 1024 * 1024, files: 1 },
  }))
  async uploadImage(@UploadedFile(new ParseFilePipe({
    validators: [new FileTypeValidator({ fileType: /^image\/(jpeg|png|webp|gif)$/ })],
  })) file: Express.Multer.File) {
    const image_url = await new Promise<string>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream({
        folder: 'communal-info/advertising',
        resource_type: 'image',
      }, (error, result) => {
        if (error || !result?.secure_url) {
          reject(new BadGatewayException('Impossible de téléverser cette image.'));
          return;
        }
        resolve(result.secure_url);
      });
      stream.end(file.buffer);
    });
    return { image_url };
  }

  @Get('active')
  active() {
    const now = new Date();
    return this.ads.find({
      select: ['id', 'title', 'image_url', 'target_url', 'placements', 'starts_at', 'ends_at'],
      where: { enabled: true, starts_at: LessThanOrEqual(now), ends_at: MoreThan(now) },
      order: { starts_at: 'DESC', id: 'ASC' },
    });
  }

  @Get()
  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  list() {
    return this.ads.find({ order: { created_at: 'DESC', id: 'ASC' } });
  }

  @Post()
  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  create(@Body() input: AdvertisementInput) {
    return this.ads.save(this.ads.create(this.fields(input)));
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard, AdminRoleGuard)
  async update(@Param('id') id: string, @Body() input: AdvertisementInput) {
    const fields = this.fields(input);
    const ad = await this.ads.preload({ id, ...fields });
    if (!ad) throw new NotFoundException('Publicité introuvable.');
    return this.ads.save(ad);
  }

  private fields(input: AdvertisementInput) {
    const title = input.title.trim();
    const starts_at = new Date(input.starts_at);
    const ends_at = new Date(input.ends_at);
    if (!title) throw new BadRequestException('Indiquez un nom pour la campagne.');
    if (ends_at <= starts_at) throw new BadRequestException('La fin doit suivre le début de la campagne.');
    return { ...input, title, starts_at, ends_at };
  }
}
